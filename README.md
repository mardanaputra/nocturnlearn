# NocturnLearn - Learning Management System (LMS)
> **Tagline:** *Knowledge Never Sleeps.*  
> **Versi:** 1.0 (MVP Release)  
> **Acuan PRD:** [PRD_NocturnLearn.md](file:///d:/nocturnlearn/PRD_NocturnLearn.md)

---

## 🦇 Ringkasan Produk
NocturnLearn adalah platform LMS berbasis web yang dirancang dengan filosofi **minimalis, modern, terstruktur, dan elegan**. Menggunakan identitas visual monokromatik (dominan hitam dan putih dengan aksen abu-abu netral) serta simbol kelelawar geometris.

Aplikasi memisahkan hak akses dan alur kerja untuk 3 peran utama:
1. **Guru / Pengajar**: Mengelola kelas, modul/bab, menerbitkan materi/tugas/project/evaluasi kuis pilihan ganda, memeriksa submission, memberi feedback & nilai, serta mengekspor buku nilai ke CSV.
2. **Siswa / Mahasiswa**: Bergabung ke kelas via kode kelas, mempelajari materi (dengan penanda selesai baca), mengumpulkan tugas & project (teks + berkas), mengerjakan kuis evaluasi dengan koreksi otomatis seketika, dan memantau riwayat nilai pribadi.
3. **Admin**: Pengawasan sistem, verifikasi akun, dan penetapan role pengguna.

---

## 🛠️ Tech Stack Rekomendasi PRD
- **Frontend & Routing:** Next.js 14 (App Router) + React 18 + TypeScript
- **Styling & UI:** Tailwind CSS, Lucide Icons, Canvas Confetti
- **Tipografi:** Apple native system font stack (`-apple-system, BlinkMacSystemFont, "Segoe UI", Inter`)
- **Backend & Database:** Supabase PostgreSQL + Row Level Security (RLS) + Storage Buckets
- **Data Layer:** Hybrid Provider (Local Storage & Reactive State Mock out-of-the-box, siap langsung dikoneksikan ke Supabase PostgreSQL tanpa perubahan kode komponen).

---

## 🚀 Panduan Menjalankan Aplikasi

### 1. Menjalankan Server Development
```bash
npm run dev
```
Buka browser pada: [http://localhost:3000](http://localhost:3000)

### 2. Membangun untuk Produksi
```bash
npm run build
npm run start
```

---

## 🧪 Quick Demo Switcher (Simulasi 3 Peran)
Di sudut kanan atas navigasi (Navbar), Anda dapat langsung mengganti akun pengujian dengan satu klik tanpa perlu relogin manual:
- 👨‍🏫 **Budi Santoso, M.Kom** (`budi@nocturnlearn.id`) — *Pengajar*: Mengelola kelas Algoritma & Struktur Data Lanjutan (Kode: `NOC-ALGO1`) dan Pemrograman Web Modern (`NOC-WEB202`).
- 👩‍🎓 **Siti Rahma** (`siti@nocturnlearn.id`) — *Siswa*: Siswa terdaftar yang telah mengumpulkan tugas praktikum dan kuis.
- 👨‍🎓 **Ahmad Fauzan** (`ahmad@nocturnlearn.id`) — *Siswa*: Siswa dengan submission menunggu penilaian.
- 🛡️ **Administrator Nocturn** (`admin@nocturnlearn.id`) — *Admin*: Akses manajemen hak akses pengguna.

Tombol **"Reset Demo"** di navbar memungkinkan pengembalian data simulasi ke kondisi awal kapan saja.

---

## 🗄️ Database & Supabase Schema
File migrasi PostgreSQL lengkap dengan relasi tabel, foreign keys, indexes, dan Row Level Security (RLS) policies tersedia di:
- [`supabase/migrations/20261116000000_initial_schema.sql`](file:///d:/nocturnlearn/supabase/migrations/20261116000000_initial_schema.sql)
- Dokumentasi petunjuk setup: [`supabase/README.md`](file:///d:/nocturnlearn/supabase/README.md)

### Tabel yang Diimplementasikan:
1. `profiles` — Profil pengguna dan role (student, teacher, admin).
2. `courses` — Data kelas dan kode unik (misal: `NOC-ALGO1`).
3. `course_members` — Relasi peserta siswa dalam kelas.
4. `course_sections` — Modul/bab pembelajaran.
5. `learning_items` — Materi, aktivitas tugas, project, dan evaluasi kuis.
6. `material_reads` — Status pelacakan materi selesai dibaca oleh siswa.
7. `submissions` — Pengumpulan jawaban teks dan file oleh siswa.
8. `assessment_questions` — Bank soal pilihan ganda.
9. `assessment_options` — Opsi jawaban dengan kunci terlindungi di sisi server.
10. `assessment_attempts` — Riwayat pengerjaan kuis siswa dan kalkulasi skor otomatis.
11. `grades` — Buku nilai, skor, dan catatan feedback pengajar.

---

## 📋 Verifikasi Kriteria Penerimaan MVP (PRD Section 14)
- [x] Login & dashboard terpisah per peran (Pengajar, Siswa, Admin).
- [x] Pengajar dapat membuat kelas baru dan menghasilkan kode unik.
- [x] Siswa dapat bergabung ke kelas menggunakan kode kelas.
- [x] Pengajar dapat membuat modul, materi, tugas praktikum, proyek, dan kuis pilihan ganda.
- [x] Siswa dapat menandai materi sebagai selesai dibaca.
- [x] Siswa dapat mengumpulkan tugas/project dengan teks dan berkas lampiran.
- [x] Pengajar dapat meninjau submission, menginput nilai, dan memberikan feedback.
- [x] Kuis pilihan ganda memiliki scoring otomatis seketika dan mencatat riwayat attempt.
- [x] Pengajar memiliki buku nilai matriks dan dapat mengekspor rekap nilai ke format CSV.
- [x] Siswa memiliki halaman "Nilai Saya" dan tidak dapat melihat submission/nilai siswa lain.
- [x] Tampilan responsif (desktop, tablet, mobile) dengan estetika monokrom minimalis.
