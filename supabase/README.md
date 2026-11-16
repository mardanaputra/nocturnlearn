# Supabase Setup for NocturnLearn

NocturnLearn menggunakan Supabase PostgreSQL sebagai *source of truth* database relasional dengan Row Level Security (RLS) aktif sesuai PRD Section 9 & 10.

## 1. Setup Melalui Dashboard Supabase
1. Buka [Supabase Dashboard](https://supabase.com/dashboard) dan buat project baru: `nocturnlearn`.
2. Masuk ke menu **SQL Editor**.
3. Jalankan query dari file `supabase/migrations/20261116000000_initial_schema.sql`.
4. Buka **Project Settings -> API** lalu salin:
   - `Project URL` -> `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public key` -> `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role secret key` -> `SUPABASE_SERVICE_ROLE_KEY`
5. Tempelkan nilai tersebut ke file `.env.local` di root project NocturnLearn:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<your-project-id>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
   SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
   ```

## 2. Storage Buckets
Schema SQL secara otomatis menyiapkan dua bucket:
- `materials`: publik untuk unduh materi referensi (PDF, PPT, doc, zip).
- `submissions`: privat untuk file tugas & project siswa, hanya bisa diakses oleh siswa pemilik dan pengajar kelas.

## 3. Seed & Demo Mode
NocturnLearn dilengkapi dengan **Hybrid Data Provider**. Jika credentials Supabase belum diisi atau sedang bekerja secara lokal/offline, sistem secara otomatis mengaktifkan mode simulasi interaktif (Mock & Local Storage) lengkap dengan sample data Pengajar, Siswa, dan Admin sehingga alur pembelajaran dapat diuji dan dipresentasikan secara penuh!
