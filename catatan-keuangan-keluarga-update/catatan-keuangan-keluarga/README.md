# Keuangan Keluarga (Next.js + Supabase)

Versi Next.js (App Router, TypeScript, Tailwind) dari catatan keuangan keluarga.
Database, login, dan data lama **tidak berubah**: aplikasi ini memakai tabel `docs`
dengan format yang sama seperti versi HTML.

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:3000
```

`.env.local` sudah terisi dengan URL dan publishable key project Supabase kamu.
Untuk project baru, jalankan `supabase/setup.sql` di Supabase SQL Editor lalu
ganti nilai di `.env.local`.

## Deploy ke Vercel

1. Push folder ini ke GitHub.
2. Import di vercel.com, lalu isi tiga environment variable dari `.env.example`.
3. Di Supabase: Authentication > URL Configuration, tambahkan domain Vercel ke Site URL.

## Struktur

```
src/
  app/
    login/page.tsx            halaman masuk
    (app)/layout.tsx          pembungkus: StoreProvider + Shell (nav)
    (app)/catat|saldo|riwayat|hutang|panduan/page.tsx
  components/                 ui.tsx (komponen dasar), shell.tsx, tx-row.tsx
  providers/store-provider.tsx  sesi, data docs, realtime, set/del, toast
  lib/                        calc.ts (saldo per akun, kantong, dan pasangannya), format.ts, csv.ts, types.ts, supabase.ts
```
