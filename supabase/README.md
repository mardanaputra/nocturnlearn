# Supabase Setup for NocturnLearn

NocturnLearn menggunakan Supabase PostgreSQL sebagai *source of truth* database relasional dengan Row Level Security (RLS) aktif sesuai PRD Section 9 & 10.

## 1. Jalankan Migrations di Dashboard Supabase
1. Buka [Supabase Dashboard](https://supabase.com/dashboard) dan pilih project `nocturnlearn`.
2. Masuk ke menu **SQL Editor** -> **New query**.
3. Jalankan file migrasi secara berurutan:
   - `supabase/migrations/20261116000000_initial_schema.sql` — Skema 12 tabel, indeks, RLS dasar, trigger signup, dan bucket storage (`materials`, `submissions`).
   - `supabase/migrations/20261204000000_auth_security_and_functions.sql` — Penguatan keamanan role (anti-eskalasi hak akses), `updated_at` triggers, view opsi kuis tanpa kunci jawaban (`assessment_options_public`), fungsi RPC server-side grading (`submit_assessment_attempt`), RPC gabung kelas (`join_course_by_code`), dan penguatan policy storage.
   - `supabase/migrations/20261204010000_seed_10_algorithm_courses.sql` — Data migration 10 mata kuliah algoritma (`NOC-ALG101` s/d `NOC-ALG110`) beserta 40 modul lengkap, 90 learning items, 60 soal evaluasi, 240 opsi jawaban, dan enrollment siswa.
   - `supabase/migrations/20261207000000_add_video_url_to_learning_items.sql` — Menambahkan kolom `video_url` pada `public.learning_items` serta memasukkan materi video embed *Sejarah Algoritma* (`https://youtube.com/shorts/QT3ZDNoObpc`) ke Modul 1 kelas `NOC-ALGO1`.
   - `supabase/migrations/20261228000000_proctored_exams_and_question_bank.sql` — Skema Proctored Exam Mode & Bank Soal Teknik Informatika (`question_bank`, `exams`, `exam_questions`, `exam_attempts`, `exam_telemetry_events`, `exam_answers`, `exam_entitlements`), RLS ketat anti-bocor kunci jawaban, indeks FK, dan RPC atomik (`record_exam_telemetry_atomic`, `grade_exam_attempt_server`).
   - `supabase/seed_informatics_questions.sql` — Data seed 20 soal Teknik Informatika (Algoritma, DBMS, OS, Jaringan, OOP/System Design, RPL) dan 2 ujian proctored siap uji.

## 2. Isi Data Dummy (Seeding)
Ada dua cara mengisi data dummy ke seluruh 12 tabel:

### Opsi A (Direkomendasikan): Via Script Node.js
Otomatis membuat **6 akun Auth** (`admin`, 2 `teacher`, 3 `student`) sekaligus mengisi seluruh tabel dan contoh file storage:
```bash
npm run db:seed
```
Akun dummy yang dihasilkan (Password semua akun: `Password123!`):
- **Admin:** `admin@nocturnlearn.id`
- **Pengajar:** `budi@nocturnlearn.id`, `dewi@nocturnlearn.id`
- **Siswa:** `siti@nocturnlearn.id`, `ahmad@nocturnlearn.id`, `rizky@nocturnlearn.id`

### Opsi B: Via SQL Editor
Jalankan `supabase/seed.sql` di SQL Editor setelah minimal 1 akun teacher dan 1 akun student tersedia di `public.profiles`.

## 3. Environment Variables
Pastikan file `.env.local` berisi:
```env
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-id>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-publishable-or-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
```

## 4. Proctored Exam Mode (Hybrid Exam Guard), SEB & Dev Testing
1. Jalankan `supabase/migrations/20261228000000_proctored_exams_and_question_bank.sql` lalu `supabase/seed_informatics_questions.sql` di **SQL Editor** Supabase Dashboard.
2. **Pengujian telemetri saat pengembangan tanpa terkunci**:
   - Set `NEXT_PUBLIC_EXAM_DEV_RELAXED=true` di `.env.local` agar perpindahan tab/exit fullscreen tidak memblokir layar kerja saat dev, sementara log telemetri tetap terkirim ke `/api/exams/attempts/[attemptId]/telemetry`.
   - Untuk menguji ujian yang mewajibkan `require_seb_header = true` tanpa aplikasi native SEB, set `SEB_ALLOW_DEV_MOCK=true` dan `NEXT_PUBLIC_SEB_DEV_MOCK=true` di `.env.local` (otomatis mengirim header `x-safeexambrowser-requesthash: dev-mock-seb` pada mode non-production).
3. **Integrasi Opsional Entitlement Pembayaran (Go / Redpanda)**:
   - Jika ujian memiliki `require_entitlement = true`, consumer Redpanda pada layanan Go cukup melakukan `INSERT`/`UPSERT` ke tabel `public.exam_entitlements (exam_id, student_id, source_event_id, status='active')` ketika event pembayaran sukses diterima, atau meneruskan header `x-exam-entitlement-token` yang cocok dengan `EXAM_ENTITLEMENT_SECRET`.
