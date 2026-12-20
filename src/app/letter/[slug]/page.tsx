import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getLocale } from "@/lib/i18n/server";
import { LetterCard } from "@/components/letter-card";
import { isValidSlug } from "@/lib/letters/slug";
import { parseDesign } from "@/lib/letters/design";

type Props = { params: Promise<{ slug: string }> };

// RLS yang menentukan siapa boleh membaca: publik untuk semua, direct hanya
// untuk penerima, dan pemilik selalu bisa membuka suratnya sendiri.
async function getLetter(slug: string) {
  if (!isValidSlug(slug)) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("letters")
    .select(
      "id, author_id, slug, title, content, visibility, status, published_at, created_at, profiles(username, display_name)",
    )
    .eq("slug", slug)
    .maybeSingle();
  return data;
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

  const locale = await getLocale();
  const id_ = locale === "id";
  const design = parseDesign(letter.content);
  const author = Array.isArray(letter.profiles) ? letter.profiles[0] : letter.profiles;
  const authorName = author?.display_name || author?.username || "seseorang";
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

        <LetterCard design={design} title={letter.title} scale="read" />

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
