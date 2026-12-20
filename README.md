# kertas.

Tulis surat sebagai kartu yang bisa dikustomisasi: kertas, font, stiker. Simpan draf, kirim privat, publik, atau untuk satu orang.

Stack: Next.js 15 (App Router) + TypeScript + Tailwind + Supabase (Auth Google, Postgres, Storage).

## Menjalankan

```bash
npm install
cp .env.example .env.local   # isi kredensial Supabase
npm run dev                  # http://localhost:3000
```

## Setup Supabase & Google OAuth

1. Buat project di [supabase.com](https://supabase.com), ambil `Project URL` dan `anon key` dari Settings → API.
2. Google Cloud Console → buat OAuth Client (Web application):
   - Authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`
3. Supabase → Authentication → Providers → Google: aktifkan, isi Client ID & Secret.
4. Supabase → Authentication → URL Configuration:
   - Site URL: `http://localhost:3000`
   - Redirect URLs: `http://localhost:3000/auth/callback` (tambah URL produksi nanti).

## Struktur

```
src/
  app/
    layout.tsx          font per peran + locale provider
    page.tsx            landing
    login/page.tsx      tombol Google OAuth
    auth/callback/      tukar code → session
    dashboard/page.tsx  protected route pertama
  components/           ornamen ASCII, dsb.
  lib/
    auth/actions.ts     signInWithGoogle, signOut
    i18n/               dictionary ID/EN + locale cookie
    supabase/           client (browser), server, middleware
  middleware.ts         refresh session + guard route
```

## Milestone

- [x] M0: scaffold, tokens, i18n, auth Google, landing, dashboard kosong
- [ ] M1: schema database (`profiles`, `letters`) + RLS
- [ ] M2: editor kartu (kanvas, panel style, autosave draf)
- [ ] M3: publish + halaman `/letter/[slug]`
- [ ] M4: `/explore`, `/inbox`, direct letters
- [ ] M5: polish, animasi buka amplop, deploy Vercel
