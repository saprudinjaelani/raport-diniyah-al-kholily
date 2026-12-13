# AL-KHOLILY RAPORT DINIYAH
**Sistem Informasi Raport Diniyah — Yayasan Pondok Pesantren Al-Kholily**

Aplikasi administrasi akademik dan pengolahan hasil belajar diniyah berbasis web full-stack dengan arsitektur dua portal terintegrasi (**Portal Admin** dan **Portal Guru**) pada satu database PostgreSQL permanen.

## Fitur Utama
### 1. Portal Admin Yayasan (`/admin`)
- **Dashboard Analitik**: Statistik real-time jumlah santri, guru, lembaga, kelas, mata pelajaran, progres pengisian nilai, grafik per kelas, serta log aktivitas sistem.
- **Profil Yayasan & Lembaga**: Pengelolaan kop resmi yayasan dan multi-lembaga diniyah (Ula, Wustha, Ulya).
- **Manajemen Guru & Santri**: CRUD lengkap, pencarian, filter lembaga, import & export Excel (`.xlsx`), serta pembuatan dan reset akun login guru.
- **Tahun Ajaran, Semester & Kelas**: Riwayat kelas santri per tahun ajaran agar data tahun sebelumnya tidak tertimpa.
- **Penugasan Guru & Komponen Penilaian**: Pengaturan bobot dinamis (Tugas, UTS, UAS) dan rentang predikat/deskripsi otomatis.
- **Pemeriksaan Nilai, Penerbitan Raport PDF & Rekapitulasi**: Verifikasi nilai, penguncian nilai, penerbitan raport A4 siap cetak dengan `jsPDF`, serta rekap nilai tertinggi/terendah/rata-rata.
- **Administrasi Sistem**: RBAC (`super_admin`, `admin`, `guru`), Backup database ke `.json`, dan Restore database aman.

### 2. Portal Guru / Ustaz / Ustazah (`/guru`)
- **Dashboard & Profil Pribadi**: Ringkasan kelas, mata pelajaran, jumlah santri diajar, dan progres pengisian nilai.
- **Input Nilai Terpadu**: Input nilai Tugas, UTS, dan UAS dengan kalkulasi Nilai Akhir, Predikat, dan Deskripsi otomatis, simpan draft, serta finalisasi ke Admin.
- **Rekap Nilai & Status Raport**: Pemantauan nilai dan status penerbitan raport santri yang diampu.

## Teknologi yang Digunakan
- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide Icons, Recharts, React Hook Form + Zod.
- **Backend & Database**: Next.js Route Handlers, Supabase PostgreSQL (21 tabel relasional), Supabase Auth, Row Level Security (RLS).
- **Ekspor Dokumen**: `jsPDF` & `jspdf-autotable` (Raport PDF A4), `xlsx` (Import/Export Excel).

## Membersihkan Data Demo
Semua baris data contoh pada `supabase/seed.sql` ditandai dengan kolom `is_demo = true`. Untuk menghapus data contoh sebelum input data produksi:
```sql
DELETE FROM public.teacher_assignments;
DELETE FROM public.grades;
DELETE FROM public.class_students;
DELETE FROM public.classes WHERE is_demo = true;
DELETE FROM public.students WHERE is_demo = true;
DELETE FROM public.teachers WHERE is_demo = true;
DELETE FROM public.subjects WHERE is_demo = true;
DELETE FROM public.institutions WHERE is_demo = true;
```
