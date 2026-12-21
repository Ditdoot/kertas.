import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getLocale } from "@/lib/i18n/server";
import { LetterCard } from "@/components/letter-card";
import { parseDesign } from "@/lib/letters/design";
import { getProfiles } from "@/lib/letters/queries";

export const metadata = { title: "inbox — kertas." };

export default async function InboxPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/inbox");

  const locale = await getLocale();
  const id_ = locale === "id";

  // RLS "read direct addressed to me" membatasi ke surat untuk user ini.
  const { data: letters } = await supabase
    .from("letters")
    .select("id, author_id, slug, title, content, published_at, read_at")
    .eq("visibility", "direct")
    .eq("status", "published")
    .eq("recipient_id", user.id)
    .order("published_at", { ascending: false });

  const list = letters ?? [];
  const profiles = await getProfiles(
    supabase,
    [...new Set(list.map((l) => l.author_id))],
  );
  const unread = list.filter((l) => !l.read_at).length;

  return (
    <main className="paper-grain min-h-screen">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
        <Link href="/" className="font-display text-2xl tracking-tight">
          kertas<span className="text-riso-pink">.</span>
        </Link>
        <Link href="/dashboard" className="font-mono text-xs text-ink-soft hover:text-ink">
          ← {id_ ? "kartuku" : "my cards"}
        </Link>
      </header>

      <section className="mx-auto max-w-5xl px-6 py-10">
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="font-display text-3xl">{id_ ? "Kotak masuk" : "Inbox"}</h1>
          <span className="font-mono text-[11px] text-ink-faint">
            {unread > 0
              ? id_
                ? `${unread} belum dibaca`
                : `${unread} unread`
              : id_
                ? "semua sudah dibaca"
                : "all read"}
          </span>
        </div>
        <p className="mt-2 max-w-md text-sm text-ink-soft">
          {id_
            ? "Surat yang dikirim khusus untukmu."
            : "Letters sent just for you."}
        </p>

        {list.length === 0 ? (
          <div className="mt-8 rounded-panel border border-dashed border-[#D9C4A8] bg-paper-white/60 px-6 py-14 text-center">
            <div className="mb-2 font-script text-3xl text-riso-deep">
              {id_ ? "belum ada surat" : "no letters yet"}
            </div>
            <p className="mx-auto max-w-xs text-sm text-ink-soft">
              {id_
                ? "Kalau seseorang mengirim surat untukmu, suratnya mendarat di sini."
                : "When someone sends you a letter, it lands here."}
            </p>
          </div>
        ) : (
          <ul className="mt-8 grid gap-6 sm:grid-cols-2">
            {list.map((letter) => {
              const author = profiles[letter.author_id];
              const isUnread = !letter.read_at;
              return (
                <li key={letter.id}>
                  <Link
                    href={`/letter/${letter.slug}`}
                    className="relative block transition hover:-translate-y-0.5"
                  >
                    <LetterCard design={parseDesign(letter.content)} title={letter.title} />
                    {isUnread && (
                      <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-riso-red px-2 py-0.5 font-mono text-[10px] text-paper">
                        {id_ ? "baru" : "new"}
                      </span>
                    )}
                  </Link>
                  <div className="mt-2 flex items-center justify-between px-1 font-mono text-[11px] text-ink-faint">
                    <span className="truncate">
                      {id_ ? "dari" : "from"}{" "}
                      {author?.display_name || author?.username || "seseorang"}
                    </span>
                    <span>
                      {isUnread ? (id_ ? "belum dibaca" : "unread") : id_ ? "dibaca" : "read"}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
