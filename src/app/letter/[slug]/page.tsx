import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getLocale } from "@/lib/i18n/server";
import { LetterCard } from "@/components/letter-card";
import { EnvelopeReveal } from "@/components/envelope-reveal";
import { parseDesign } from "@/lib/letters/design";
import { authorLabel, getLetterBySlug } from "@/lib/letters/queries";
import { markRead } from "@/lib/letters/actions";

type Props = { params: Promise<{ slug: string }> };

async function getLetter(slug: string) {
  const supabase = await createClient();
  return getLetterBySlug(supabase, slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const letter = await getLetter(slug);
  if (!letter) return { title: "kertas." };
  return {
    title: letter.title ? `${letter.title} — kertas.` : "sebuah surat — kertas.",
    description: parseDesign(letter.content).text.slice(0, 140),
  };
}

export default async function LetterPage({ params }: Props) {
  const { slug } = await params;
  const letter = await getLetter(slug);
  if (!letter) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isOwner = user?.id === letter.author_id;
  const isRecipient = letter.visibility === "direct" && user?.id === letter.recipient_id;

  // Penerima membuka surat direct → tandai sudah dibaca (idempoten).
  if (isRecipient) await markRead(letter.id);

  const locale = await getLocale();
  const id_ = locale === "id";
  const design = parseDesign(letter.content);
  const authorName = authorLabel(letter.profile ?? undefined, id_);
  const date = new Date(letter.published_at ?? letter.created_at);

  return (
    <main className="paper-grain min-h-screen">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
        <Link href="/" className="font-display text-2xl tracking-tight">
          kertas<span className="text-riso-pink">.</span>
        </Link>
        <Link href="/dashboard" className="font-mono text-xs text-ink-soft hover:text-ink">
          ← {id_ ? "kartuku" : "my cards"}
        </Link>
      </header>

      <section className="mx-auto max-w-3xl px-6 pb-16 pt-4">
        {(letter.status === "draft" || letter.visibility === "private") && isOwner && (
          <p className="mb-4 rounded-md bg-[#F6E3E7] px-3 py-2 font-mono text-[11px] text-riso-deep">
            {id_
              ? "ini surat pribadi — hanya kamu yang bisa melihatnya."
              : "this letter is private — only you can see it."}
          </p>
        )}

        <EnvelopeReveal openLabel={id_ ? "buka surat" : "open letter"}>
          <LetterCard design={design} title={letter.title} scale="read" />
        </EnvelopeReveal>

        <footer className="mt-6 flex flex-wrap items-center justify-between gap-3 px-1 font-mono text-[11px] text-ink-faint">
          <span>
            {id_ ? "dari" : "from"} {authorName} ·{" "}
            {date.toLocaleDateString(id_ ? "id-ID" : "en-US", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </span>
          {isOwner && (
            <Link
              href={`/create?id=${letter.id}`}
              className="text-riso-red underline decoration-riso-red/40 underline-offset-4 hover:decoration-riso-red"
            >
              {id_ ? "ubah surat ini" : "edit this letter"}
            </Link>
          )}
        </footer>
      </section>
    </main>
  );
}
