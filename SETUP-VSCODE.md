# PANDUAN INSTALASI & MENJALANKAN APLIKASI DI VISUAL STUDIO CODE (WINDOWS)

## LANGKAH 1 — Unduh File ZIP
Unduh file `RAPORT-DINIYAH-AL-KHOLILY.zip` ke komputer Windows Anda.

## LANGKAH 2 — Ekstrak File ZIP
Klik kanan pada file `RAPORT-DINIYAH-AL-KHOLILY.zip` -> pilih **Extract All...** -> ekstrak hingga muncul folder `RAPORT-DINIYAH-AL-KHOLILY`.

## LANGKAH 3 — Buka Folder di Visual Studio Code
1. Buka aplikasi **Visual Studio Code**.
2. Klik menu **File** -> **Open Folder...**
3. Pilih folder `RAPORT-DINIYAH-AL-KHOLILY`.

## LANGKAH 4 — Instal Dependensi Node.js
1. Buka Terminal di VS Code dengan menekan `Ctrl + ~` (atau menu **Terminal** -> **New Terminal**).
2. Pastikan Node.js (v18 atau v20+) sudah terpasang, lalu jalankan:
```bash
npm install
```

## LANGKAH 5 — Salin File Konfigurasi Environment
Di terminal VS Code (PowerShell / Command Prompt), salin `.env.example` menjadi `.env.local`:
```powershell
Copy-Item .env.example .env.local
```

## LANGKAH 6 — Isi Konfigurasi Supabase
1. Buat proyek baru di [https://supabase.com](https://supabase.com).
2. Buka **Project Settings** -> **API** pada dashboard Supabase Anda.
3. Buka file `.env.local` di VS Code dan isi ketiga variabel berikut:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...
```
> **Peringatan Keamanan:** `SUPABASE_SERVICE_ROLE_KEY` hanya digunakan oleh server API (`/src/lib/supabase/admin.ts`) dan tidak pernah diekspos ke browser.

## LANGKAH 7 — Jalankan SQL Migration & Data Demo di Supabase
1. Buka menu **SQL Editor** di dashboard Supabase.
2. Salin seluruh isi file `supabase/migrations/001_initial_schema.sql`, tempel ke SQL Editor, lalu klik **Run**.
3. (Opsional untuk pengujian) Salin isi file `supabase/seed.sql`, tempel ke SQL Editor, dan klik **Run**.
4. Buat akun login Super Admin & Guru Demo dengan menjalankan perintah berikut di terminal VS Code:
```bash
node scripts/seed-users.mjs
```
Akun demo yang dibuat oleh script tersebut:
- **Super Admin**: `admin@alkholily.sch.id` / Password: `ChangeMeAdmin123!`
- **Guru Demo**: `guru.demo@alkholily.sch.id` / Password: `ChangeMeGuru123!`
*(Segera ubah password akun demo setelah login pertama kali).*

## LANGKAH 8 — Jalankan Website Secara Lokal
Jalankan server pengembangan Next.js:
```bash
npm run dev
```

## LANGKAH 9 — Buka di Browser
Buka browser (Chrome / Edge) dan akses alamat:
`http://localhost:3000`

## Troubleshooting Umum
- **Error `SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi`**: Pastikan file bernama `.env.local` (bukan `.env.local.txt`) berada di root folder proyek dan restart `npm run dev`.
- **Gagal Login**: Pastikan script `node scripts/seed-users.mjs` sudah dijalankan sehingga user terdaftar di Supabase Auth sekaligus tabel `profiles` dan `user_roles`.
