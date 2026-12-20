// Slug surat: pendek, mudah dibaca, dan unik.
// Kata-kata dari judul dibuang karena judul bisa kosong/berubah; cukup
// kata acak + 5 karakter dari id supaya tidak perlu cek-collision ke DB.

const WORDS = [
  "surat", "amplop", "kertas", "tinta", "senja", "lilin", "hujan", "angin",
  "daun", "bunga", "bulan", "bintang", "kopi", "pagi", "peluk", "rindu",
  "pulang", "cerita", "pelan", "hangat", "kecil", "manis", "tenang", "kelana",
] as const;

export function makeSlug(id: string): string {
  const word = WORDS[Math.floor(Math.random() * WORDS.length)];
  const suffix = id.replace(/-/g, "").slice(0, 5);
  return `${word}-${suffix}`;
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9-]{1,80}$/.test(slug);
}
