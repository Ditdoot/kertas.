import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/lib/auth/actions";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { LetterCard } from "@/components/letter-card";
import { parseDesign } from "@/lib/letters/design";
import { unpublishLetter } from "@/lib/letters/actions";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/dashboard");

  const locale = await getLocale();
  const t = getDictionary(locale);
  const id_ = locale === "id";

  const { data: letters } = await supabase
    .from("letters")
    .select("id, title, content, status, visibility, slug, updated_at")
    .eq("author_id", user.id)
    .order("updated_at", { ascending: false });

  const list = letters ?? [];

  return (
    <main className="paper-grain min-h-screen">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
        <Link href="/" className="font-display text-2xl tracking-tight">
          kertas<span className="text-riso-pink">.</span>
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/inbox" className="font-mono text-xs text-ink-soft hover:text-ink">
            {t("nav.inbox")}
          </Link>
          <Link href="/explore" className="font-mono text-xs text-ink-soft hover:text-ink">
            {t("nav.explore")}
          </Link>
          <Link
            href="/create"
            className="rounded-full bg-ink px-4 py-1.5 font-mono text-xs text-paper transition hover:bg-ink-soft"
          >
            + {t("nav.create")}
          </Link>
          <form action={signOut}>
            <button
              type="submit"
              className="rounded-full border border-ink px-3 py-1 font-mono text-xs text-ink transition hover:bg-ink hover:text-paper"
            >
              {t("nav.logout")}
            </button>
          </form>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-6 py-10">
        <h1 className="font-display text-3xl">{id_ ? "Kartumu" : "Your cards"}</h1>
        <p className="mt-2 text-sm text-ink-soft">{user.email}</p>

        {list.length === 0 ? (
          <div className="mt-8 rounded-panel border border-dashed border-[#D9C4A8] bg-paper-white/60 px-6 py-14 text-center">
            <div className="mb-2 font-script text-3xl text-riso-deep">
              {id_ ? "belum ada surat" : "no letters yet"}
            </div>
            <p className="mx-auto mb-5 max-w-xs text-sm text-ink-soft">
              {id_ ? "Kartu pertamamu menunggu untuk ditulis." : "Your first card is waiting to be written."}
            </p>
            <Link
              href="/create"
              className="rounded-full bg-ink px-5 py-2.5 text-sm text-paper transition hover:bg-ink-soft"
            >
              {t("nav.create")}
            </Link>
          </div>
        ) : (
          <ul className="mt-8 grid gap-6 sm:grid-cols-2">
            {list.map((letter) => (
              <li key={letter.id}>
                {/* Surat terbit dibuka di halamannya; draf kembali ke editor. */}
                <Link
                  href={
                    letter.status === "published" && letter.slug
                      ? `/letter/${letter.slug}`
                      : `/create?id=${letter.id}`
                  }
                  className="block transition hover:-translate-y-0.5"
                >
                  <LetterCard
                    design={parseDesign(letter.content)}
                    title={letter.title}
                    className="h-full"
                  />
                </Link>
                <div className="mt-2 flex items-center justify-between px-1 font-mono text-[11px] text-ink-faint">
                  <span>
                    {letter.status === "draft"
                      ? id_ ? "draf" : "draft"
                      : letter.visibility === "public"
                        ? id_ ? "publik" : "public"
                        : letter.visibility === "direct"
                          ? id_ ? "untuk satu orang" : "for one person"
                          : id_ ? "privat" : "private"}
                  </span>
                  <div className="flex items-center gap-3">
                    <span>{new Date(letter.updated_at).toLocaleDateString(id_ ? "id-ID" : "en-US")}</span>
                    {letter.status === "published" && (
                      <form action={unpublishLetter.bind(null, letter.id)}>
                        <button
                          type="submit"
                          className="underline decoration-ink-faint/50 underline-offset-2 hover:text-riso-red"
                        >
                          {id_ ? "tarik" : "unpublish"}
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
