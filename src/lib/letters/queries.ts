import type { SupabaseClient } from "@supabase/supabase-js";
import { isValidSlug } from "./slug";

// Kolom yang dibutuhkan semua halaman yang menampilkan surat.
const CARD_COLUMNS =
  "id, author_id, slug, title, content, visibility, status, published_at, created_at";

export type Profile = { username: string | null; display_name: string | null };
export type ProfileMap = Record<string, Profile>;

// author_id menunjuk ke auth.users, bukan profiles, jadi tidak bisa di-embed
// lewat PostgREST. Ambil profil penulis dengan satu query terpisah.
export async function getProfiles(
  supabase: SupabaseClient,
  ids: string[],
): Promise<ProfileMap> {
  if (ids.length === 0) return {};
  const { data } = await supabase
    .from("profiles")
    .select("id, username, display_name")
    .in("id", ids);

  const map: ProfileMap = {};
  for (const p of data ?? []) {
    map[p.id] = { username: p.username, display_name: p.display_name };
  }
  return map;
}

// Nama penulis: display_name → username → fallback yang ikut bahasa halaman.
export function authorLabel(author: Profile | undefined, indonesian: boolean) {
  return author?.display_name || author?.username || (indonesian ? "seseorang" : "someone");
}

// RLS yang menentukan siapa boleh membaca: publik untuk semua, direct hanya
// untuk penerima, dan pemilik selalu bisa membuka suratnya sendiri.
export async function getLetterBySlug(supabase: SupabaseClient, slug: string) {
  if (!isValidSlug(slug)) return null;
  const { data } = await supabase
    .from("letters")
    .select(`${CARD_COLUMNS}, recipient_id`)
    .eq("slug", slug)
    .maybeSingle();
  if (!data) return null;

  const profiles = await getProfiles(supabase, [data.author_id]);
  return { ...data, profile: profiles[data.author_id] ?? null };
}
