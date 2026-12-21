"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { parseDesign } from "./design";
import { makeSlug } from "./slug";

export type SaveDraftResult =
  | { ok: true; id: string }
  | { ok: false; error: "unauthorized" | "invalid" | "failed" };

export type PublishResult =
  | { ok: true; slug: string }
  | { ok: false; error: "unauthorized" | "invalid" | "failed" };

export type Visibility = "private" | "public" | "direct";

export async function saveDraft(input: {
  id?: string;
  title: string;
  content: unknown;
}): Promise<SaveDraftResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "unauthorized" };

  const design = parseDesign(input.content);
  if (design.text.trim().length === 0) return { ok: false, error: "invalid" };

  const title = input.title.trim().slice(0, 120) || null;
  const row = {
    title,
    content: design,
    status: "draft" as const,
    visibility: "private" as const,
  };

  const query = input.id
    ? supabase.from("letters").update(row).eq("id", input.id).select("id").maybeSingle()
    : supabase
        .from("letters")
        .insert({ ...row, author_id: user.id })
        .select("id")
        .maybeSingle();

  const { data, error } = await query;
  if (error || !data) return { ok: false, error: "failed" };

  revalidatePath("/dashboard");
  return { ok: true, id: data.id };
}

// Ubah draf jadi surat terbit dengan slug, atau ubah visibilitas surat
// yang sudah terbit. Dibuat idempoten: klik dua kali tidak error.
export async function publishLetter(input: {
  id: string;
  visibility: Visibility;
  recipientEmail?: string;
}): Promise<PublishResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "unauthorized" };

  // Hanya surat milik sendiri yang bisa diterbitkan.
  const { data: letter } = await supabase
    .from("letters")
    .select("id, slug, content, status, visibility")
    .eq("id", input.id)
    .eq("author_id", user.id)
    .maybeSingle();

  if (!letter) return { ok: false, error: "failed" };
  if (parseDesign(letter.content).text.trim().length === 0) {
    return { ok: false, error: "invalid" };
  }

  let recipientId: string | null = null;
  if (input.visibility === "direct") {
    const email = input.recipientEmail?.trim().toLowerCase();
    if (!email) return { ok: false, error: "invalid" };

    // Cari penerima lewat fungsi SQL terbatas (email di auth.users tidak
    // bisa dibaca langsung lewat anon key + RLS).
    const { data: found } = await supabase.rpc("find_recipient_id", { email });
    if (!found || found === user.id) return { ok: false, error: "invalid" };
    recipientId = found as string;
  }

  const slug = letter.slug ?? makeSlug(letter.id);
  const patch = {
    slug,
    status: "published" as const,
    visibility: input.visibility,
    recipient_id: recipientId,
    // Waktu terbit pertama dipertahankan saat hanya ganti visibilitas.
    ...(letter.status === "published" ? {} : { published_at: new Date().toISOString() }),
  };

  const { error } = await supabase.from("letters").update(patch).eq("id", letter.id);
  if (error) return { ok: false, error: "failed" };

  revalidatePath("/dashboard");
  revalidatePath("/explore");
  revalidatePath("/inbox");
  revalidatePath(`/letter/${slug}`);
  return { ok: true, slug };
}

// Tandai surat direct sebagai sudah dibaca. Hanya penerimanya yang bisa;
// RLS "update recipient read" membatasi barisnya.
export async function markRead(id: string): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { error } = await supabase
    .from("letters")
    .update({ read_at: new Date().toISOString() })
    .eq("id", id)
    .eq("recipient_id", user.id)
    .is("read_at", null);

  if (error) return;
  revalidatePath("/inbox");
}

// Dipakai langsung sebagai form action di dashboard, jadi tidak
// mengembalikan apa pun.
export async function unpublishLetter(id: string): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { error } = await supabase
    .from("letters")
    .update({ status: "draft", visibility: "private", recipient_id: null })
    .eq("id", id)
    .eq("author_id", user.id);

  if (error) return;
  revalidatePath("/dashboard");
  revalidatePath("/explore");
  revalidatePath("/inbox");
}
