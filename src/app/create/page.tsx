import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getLocale } from "@/lib/i18n/server";
import { parseDesign } from "@/lib/letters/design";
import { Editor } from "./editor";

export default async function CreatePage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/create${id ? `?id=${id}` : ""}`);

  const locale = await getLocale();
  const id_ = locale === "id";

  // Mode edit: buka surat milik sendiri lewat ?id=...
  let initial:
    | {
        id: string;
        title: string;
        design: ReturnType<typeof parseDesign>;
        slug: string | null;
        visibility: "private" | "public" | "direct";
      }
    | undefined;
  if (id) {
    const { data } = await supabase
      .from("letters")
      .select("id, title, content, slug, status, visibility")
      .eq("id", id)
      .eq("author_id", user.id)
      .maybeSingle();
    if (data) {
      initial = {
        id: data.id,
        title: data.title ?? "",
        design: parseDesign(data.content),
        // Draf belum punya halaman publik, jadi jangan tampilkan link.
        slug: data.status === "published" ? data.slug : null,
        visibility: data.status === "published" ? data.visibility : "private",
      };
    }
  }

  const labels = {
    title: id_ ? "judul" : "title",
    titlePlaceholder: id_ ? "judul kecil (opsional)" : "a small title (optional)",
    text: id_ ? "isi surat" : "letter",
    textPlaceholder: id_ ? "tulis sesuatu yang pelan-pelan…" : "write something slowly…",
    font: id_ ? "font" : "font",
    color: id_ ? "warna tinta" : "ink color",
    size: id_ ? "ukuran" : "size",
    paper: id_ ? "warna kertas" : "paper color",
    decoration: id_ ? "dekorasi" : "decoration",
    save: id_ ? "simpan draf" : "save draft",
    saving: id_ ? "menyimpan…" : "saving…",
    saved: id_ ? "draf tersimpan ✓" : "draft saved ✓",
    emptyText: id_ ? "suratnya masih kosong." : "the letter is still empty.",
    failed: id_ ? "gagal menyimpan. coba lagi." : "couldn't save. try again.",
    unauthorized: id_ ? "sesi kamu habis. masuk lagi." : "your session ended. sign in again.",
    back: id_ ? "lihat kartuku →" : "see my cards →",
    preview: id_ ? "pratinjau" : "preview",
    newCard: id_ ? "kartu baru" : "new card",
    publish: id_ ? "kirim surat" : "send letter",
    publishing: id_ ? "mengirim…" : "sending…",
    visibility: id_ ? "siapa yang bisa lihat" : "who can see it",
    visPrivate: id_ ? "privat" : "private",
    visPublic: id_ ? "publik" : "public",
    visDirect: id_ ? "satu orang" : "one person",
    recipient: id_ ? "email penerima" : "recipient email",
    recipientPlaceholder: "nama@email.com",
    recipientInvalid: id_
      ? "email penerima tidak ditemukan (atau itu emailmu sendiri)."
      : "recipient email not found (or it's your own email).",
    viewLetter: id_ ? "lihat suratnya →" : "view the letter →",
  };

  return (
    <main className="paper-grain min-h-screen">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
        <Link href="/dashboard" className="font-display text-2xl tracking-tight">
          kertas<span className="text-riso-pink">.</span>
        </Link>
        <Link
          href="/dashboard"
          className="font-mono text-xs text-ink-soft hover:text-ink"
        >
          ← {id_ ? "kembali" : "back"}
        </Link>
      </header>

      <section className="mx-auto max-w-5xl px-6 pb-16 pt-4">
        <h1 className="mb-8 font-display text-3xl">
          {initial ? (id_ ? "Lanjutkan surat." : "Continue the letter.") : id_ ? "Tulis surat baru." : "Write a new letter."}
        </h1>
        <Editor labels={labels} initial={initial} />
      </section>
    </main>
  );
}
