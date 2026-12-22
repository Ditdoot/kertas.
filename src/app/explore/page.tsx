import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { LetterCard } from "@/components/letter-card";
import { parseDesign } from "@/lib/letters/design";
import { authorLabel, getProfiles } from "@/lib/letters/queries";
import { SiteHeader } from "@/components/site-header";

export const metadata = { title: "jelajah — kertas." };

export default async function ExplorePage() {
  const supabase = await createClient();
  const locale = await getLocale();
  const t = getDictionary(locale);
  const id_ = locale === "id";

  // RLS hanya mengembalikan surat publik yang sudah terbit.
  const { data: letters } = await supabase
    .from("letters")
    .select("id, author_id, slug, title, content, published_at")
    .eq("visibility", "public")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(24);

  const list = letters ?? [];
  const profiles = await getProfiles(
    supabase,
    [...new Set(list.map((l) => l.author_id))],
  );

  return (
    <main className="paper-grain min-h-screen">
      <SiteHeader t={t} active="explore" showCreate={false} />

      <section className="mx-auto max-w-5xl px-6 py-10">
        <h1 className="font-display text-3xl">{id_ ? "Taman surat publik" : "The public garden"}</h1>
        <p className="mt-2 max-w-md text-sm text-ink-soft">
          {id_
            ? "Surat yang dibiarkan terbuka untuk siapa saja yang lewat."
            : "Letters left open for anyone passing by."}
        </p>

        {list.length === 0 ? (
          <div className="mt-8 rounded-panel border border-dashed border-[#D9C4A8] bg-paper-white/60 px-6 py-14 text-center">
            <div className="mb-2 font-script text-3xl text-riso-deep">
              {id_ ? "masih sepi di sini" : "it's quiet here"}
            </div>
            <p className="mx-auto mb-5 max-w-xs text-sm text-ink-soft">
              {id_
                ? "Belum ada surat publik. Jadi yang pertama menulis."
                : "No public letters yet. Be the first to write one."}
            </p>
            <Link
              href="/create"
              className="rounded-full bg-ink px-5 py-2.5 text-sm text-paper transition hover:bg-ink-soft"
            >
              {t("nav.create")}
            </Link>
          </div>
        ) : (
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((letter) => {
              const author = profiles[letter.author_id];
              return (
                <li key={letter.id}>
                  <Link
                    href={`/letter/${letter.slug}`}
                    className="block transition hover:-translate-y-0.5"
                  >
                    <LetterCard
                      design={parseDesign(letter.content)}
                      title={letter.title}
                      className="h-full"
                    />
                  </Link>
                  <div className="mt-2 flex items-center justify-between gap-3 px-1 font-mono text-[11px] text-ink-faint">
                    <span className="min-w-0 truncate">
                      {id_ ? "dari" : "from"} {authorLabel(author, id_)}
                    </span>
                    {letter.published_at && (
                      <span>
                        {new Date(letter.published_at).toLocaleDateString(
                          id_ ? "id-ID" : "en-US",
                          { day: "2-digit", month: "short" },
                        )}
                      </span>
                    )}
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
