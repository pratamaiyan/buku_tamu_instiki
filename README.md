# Buku Tamu INSTIKI

Aplikasi buku tamu berbasis **Next.js 16** (App Router) dengan database **Supabase**, siap di-deploy ke **Vercel**.

Tamu mengisi nama, asal/instansi, keperluan, dan (opsional) orang yang ingin ditemui serta nomor HP. Daftar 20 tamu terbaru tampil di halaman utama. Nomor HP dan nama orang yang ditemui tidak bisa dibaca publik; datanya hanya terlihat di dashboard Supabase.

## Struktur penting

```
supabase/schema.sql          Tabel buku_tamu + aturan keamanan (RLS)
src/lib/supabase/env.ts      Membaca environment variable
src/lib/supabase/server.ts   Supabase client untuk server (Server Component / Action)
src/lib/supabase/client.ts   Supabase client untuk browser (Client Component)
src/lib/supabase/proxy.ts    Pembaruan sesi login Supabase
src/proxy.ts                 Proxy Next.js 16 (pengganti middleware.ts)
src/app/actions.ts           Server Action untuk menyimpan isian buku tamu
src/app/page.tsx             Halaman utama
```

## 1. Siapkan Supabase

1. Buat project baru di [supabase.com/dashboard](https://supabase.com/dashboard).
2. Buka **SQL Editor** → **New query**, tempel seluruh isi `supabase/schema.sql`, lalu klik **Run**.
3. Buka **Project Settings** → **API Keys**, salin **Publishable key** (`sb_publishable_...`).
   Project URL ada di **Project Settings** → **Data API** (bentuknya `https://xxxx.supabase.co`).

## 2. Jalankan di komputer

```bash
npm install
```

Isi file `.env.local` (contohnya ada di `.env.example`):

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxx
```

```bash
npm run dev
```

Buka http://localhost:3000. Isi form sekali; bila nama Anda muncul di "Tamu terbaru", koneksi ke Supabase sudah berhasil.

> Setiap kali mengubah `.env.local`, hentikan server (Ctrl+C) lalu jalankan `npm run dev` lagi.

## 3. Deploy ke Vercel

1. Upload project ke GitHub:
   ```bash
   git add .
   git commit -m "Buku tamu dengan Supabase"
   git branch -M main
   git remote add origin https://github.com/USERNAME/buku-tamu-instiki.git
   git push -u origin main
   ```
2. Di [vercel.com/new](https://vercel.com/new), pilih **Import** repository tersebut. Framework otomatis terdeteksi sebagai Next.js.
3. Sebelum klik **Deploy**, buka **Environment Variables** dan tambahkan:
   | Name | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL Supabase |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key Supabase |
4. Klik **Deploy**.

Bila environment variable ditambahkan atau diubah setelah deploy, buka **Deployments** → **⋯** → **Redeploy**, karena variabel `NEXT_PUBLIC_*` dibaca saat build.

Alternatif: pasang integrasi Supabase dari [Vercel Marketplace](https://vercel.com/marketplace/supabase); variabel `NEXT_PUBLIC_SUPABASE_URL` dan key-nya akan diisi otomatis. Kode ini juga menerima `NEXT_PUBLIC_SUPABASE_ANON_KEY` bila hanya itu yang tersedia.

## Catatan keamanan

- Publishable/anon key memang aman dipakai di browser; yang melindungi data adalah aturan RLS di `supabase/schema.sql`.
- Jangan pernah menaruh **secret key** / **service_role key** di variabel berawalan `NEXT_PUBLIC_`.
- Form ini terbuka untuk publik, jadi siapa pun bisa mengisi. Bila nanti muncul spam, tambahkan captcha atau login admin.

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan |
| `npm run build` | Build produksi (sama seperti di Vercel) |
| `npm start` | Menjalankan hasil build |
| `npm run lint` | Memeriksa kode |
