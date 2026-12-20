import type { Locale } from "./config";

export const dictionaries = {
  id: {
    "nav.explore": "jelajah",
    "nav.inbox": "inbox",
    "nav.dashboard": "kartuku",
    "nav.login": "masuk",
    "nav.logout": "keluar",
    "nav.create": "buat kartu",
    "hero.eyebrow": "SURAT KECIL, DIKIRIM PELAN",
    "hero.title": "Kirim pesan yang tinggal di kertas.",
    "hero.body":
      "Tulis surat, pilih kertas dan font, tempel stiker. Simpan draf, lalu kirim privat, publik, atau ke satu orang.",
    "hero.cta": "Buat kartu",
    "hero.secondary": "lihat yang publik",
    "card.sample.greeting": "hai kamu,",
    "card.sample.body": "semoga harimu pelan-pelan saja.",
    "card.sample.number": "no. 04",
    "card.note.eyebrow": "UNTUK KAMU YANG SELALU BURU-BURU",
    "card.note.title": "tarik napas,",
    "card.note.script": "jangan buru-buru",
    "card.note.body": "semua yang kamu kejar masih menunggu di tempatnya.",
    "how.title": "Tiga langkah, lalu tinggal tunggu.",
    "how.1.title": "Tulis",
    "how.1.body": "Mulai dari kata-kata. Sisanya menyusul.",
    "how.2.title": "Hias",
    "how.2.body": "Pilih kertas, font, dan stiker secukupnya.",
    "how.3.title": "Kirim",
    "how.3.body": "Privat, publik di taman, atau untuk satu orang.",
    "footer.tagline": "dibuat pelan-pelan dengan kertas dan tinta.",
    "locale.switch": "English",
  },
  en: {
    "nav.explore": "explore",
    "nav.inbox": "inbox",
    "nav.dashboard": "my cards",
    "nav.login": "sign in",
    "nav.logout": "sign out",
    "nav.create": "make a card",
    "hero.eyebrow": "SMALL LETTERS, SENT SLOWLY",
    "hero.title": "Send messages that live on paper.",
    "hero.body":
      "Write a letter, pick paper and fonts, stick on some stickers. Save a draft, then send it privately, publicly, or to one person.",
    "hero.cta": "Make a card",
    "hero.secondary": "see what's public",
    "card.sample.greeting": "hey you,",
    "card.sample.body": "hope your day goes slowly.",
    "card.sample.number": "no. 04",
    "card.note.eyebrow": "FOR YOU WHO ARE ALWAYS RUSHING",
    "card.note.title": "breathe in,",
    "card.note.script": "don't rush it",
    "card.note.body": "everything you're chasing is still waiting where it is.",
    "how.title": "Three steps, then just wait.",
    "how.1.title": "Write",
    "how.1.body": "Start with the words. The rest follows.",
    "how.2.title": "Decorate",
    "how.2.body": "Pick paper, fonts, and just enough stickers.",
    "how.3.title": "Send",
    "how.3.body": "Private, public in the garden, or for one person.",
    "footer.tagline": "made slowly with paper and ink.",
    "locale.switch": "Bahasa Indonesia",
  },
} satisfies Record<Locale, Record<string, string>>;

export type DictionaryKey = keyof (typeof dictionaries)["id"];

export function getDictionary(locale: Locale) {
  const dict = dictionaries[locale] as Record<DictionaryKey, string>;
  return (key: DictionaryKey) => dict[key] ?? dictionaries.id[key] ?? key;
}
