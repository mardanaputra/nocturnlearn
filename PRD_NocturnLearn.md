# PRODUCT REQUIREMENTS DOCUMENT (PRD)

# NocturnLearn
**Learning Management System (LMS)**  
**Tagline:** Knowledge Never Sleeps.  
**Versi:** 1.0  
**Tanggal:** 16 November 2026  
**Status:** Draft - siap menjadi acuan implementasi MVP

---

## 1. Ringkasan Produk

NocturnLearn adalah platform Learning Management System (LMS) berbasis web untuk membantu pengajar mengelola kelas dan pembelajaran, serta membantu siswa/mahasiswa mengakses materi, mengikuti aktivitas, mengerjakan project, menjalani evaluasi, dan melihat hasil belajar dalam satu tempat.

Produk menggunakan tampilan minimalis, modern, sederhana, responsif, dan interaktif. Identitas visual menggunakan warna dominan hitam dan putih, aksen abu-abu, serta simbol kelelawar bergaya geometris/minimalis. Tipografi mengikuti sistem font native dengan pendekatan SF Pro pada perangkat Apple.

**Rekomendasi implementasi:** Next.js + TypeScript + Tailwind CSS + shadcn/ui untuk antarmuka; Supabase untuk PostgreSQL, autentikasi, penyimpanan file, dan aturan keamanan data.

## 2. Latar Belakang dan Masalah

Materi, tugas, project, evaluasi, dan nilai sering tersebar pada beberapa aplikasi atau media komunikasi. Kondisi tersebut dapat menyulitkan pengajar dalam mengelola kelas dan merekap penilaian, serta menyulitkan siswa/mahasiswa dalam memantau kewajiban dan progres belajarnya.

NocturnLearn menyatukan proses tersebut dalam satu platform dengan pembagian hak akses berdasarkan peran pengguna.

## 3. Visi, Tujuan, dan Indikator Keberhasilan

### 3.1 Visi

Menjadi ruang belajar digital yang sederhana, terstruktur, dan mudah digunakan oleh siapa pun.

### 3.2 Tujuan MVP

1. Menyediakan autentikasi untuk siswa/mahasiswa dan guru/pengajar.
2. Memungkinkan pengajar membuat kelas, materi, aktivitas, project, dan evaluasi.
3. Memungkinkan siswa/mahasiswa mengikuti kelas, mengakses materi, mengirim pekerjaan, serta mengerjakan evaluasi.
4. Menyimpan submission, hasil evaluasi, nilai, dan feedback secara terstruktur di database.
5. Menyediakan halaman rekap nilai bagi pengajar dan halaman hasil belajar bagi siswa/mahasiswa.

### 3.3 Indikator keberhasilan MVP

- Pengguna dapat masuk dan diarahkan ke dashboard sesuai perannya.
- Pengajar dapat membuat kelas dan menerbitkan minimal satu materi, aktivitas, project, dan evaluasi.
- Siswa yang terdaftar pada kelas dapat mengakses konten dan mengirim jawaban/file.
- Nilai evaluasi otomatis maupun manual tersimpan dan dapat ditampilkan kembali setelah pengguna keluar lalu masuk lagi.
- Siswa tidak dapat melihat submission atau nilai milik siswa lain.
- Pengajar hanya dapat mengelola kelas yang menjadi tanggung jawabnya.

## 4. Target Pengguna dan Peran

| Peran | Kebutuhan utama | Hak akses inti |
|---|---|---|
| Siswa/Mahasiswa | Mengikuti kelas dan memantau hasil belajar | Melihat kelas yang diikuti, materi, aktivitas, project, evaluasi, mengirim pekerjaan, melihat nilai dan feedback miliknya |
| Guru/Pengajar | Membuat dan mengelola pembelajaran | Mengelola kelas miliknya, menerbitkan materi/aktivitas/project/evaluasi, melihat peserta, menilai pekerjaan, mengelola nilai |
| Admin (peran operasional yang disarankan) | Menjaga pengelolaan platform | Mengelola akun/peran dan membantu pengawasan sistem; tidak menggantikan hak pengajar dalam memberi nilai |

**Ketentuan peran:** Jangan mengandalkan pilihan role yang dikirim dari formulir login sebagai sumber otorisasi. Setelah login, aplikasi membaca role yang tersimpan dan terverifikasi di database. Pendaftaran mandiri dapat dibuka untuk siswa/mahasiswa; akun pengajar sebaiknya dibuat atau disetujui admin agar pengguna tidak dapat menaikkan hak aksesnya sendiri.

## 5. Ruang Lingkup Produk

### 5.1 Termasuk dalam MVP

- Login, logout, dan pengelolaan sesi.
- Pendaftaran siswa/mahasiswa atau bergabung melalui kode/invitasi kelas.
- Pengelolaan akun dan penetapan peran oleh admin.
- Dashboard berbeda untuk siswa dan pengajar.
- Pengelolaan kelas/kursus dan anggota kelas.
- Materi pembelajaran berupa teks, tautan, dan file.
- Aktivitas/tugas dengan instruksi, tenggat waktu, dan submission.
- Project dengan deskripsi, tenggat, lampiran, dan pengumpulan hasil.
- Evaluasi/kuis pilihan ganda sebagai tipe evaluasi awal.
- Penilaian otomatis untuk pilihan ganda dan penilaian manual oleh pengajar untuk tugas/project.
- Buku nilai, feedback, dan riwayat hasil evaluasi.
- Upload file melalui object storage.
- Desain responsif untuk desktop, tablet, dan ponsel.

### 5.2 Tidak termasuk dalam MVP

- Kelas video conference/live streaming bawaan.
- Pembayaran, paket berlangganan, dan marketplace kursus.
- Aplikasi native Android/iOS.
- AI tutor atau pembuatan soal otomatis.
- Deteksi plagiarisme/proctoring.
- Sertifikat otomatis dan gamifikasi kompleks.
- Forum/chat real-time yang kompleks.
- Integrasi kalender eksternal dan integrasi sistem akademik kampus.

Fitur di luar MVP dapat dipertimbangkan setelah alur inti berjalan stabil.

## 6. Struktur Informasi dan Navigasi

### 6.1 Navigasi siswa/mahasiswa

- Dashboard
- Kelas Saya
- Materi
- Aktivitas & Project
- Evaluasi
- Nilai Saya
- Profil dan Pengaturan

### 6.2 Navigasi guru/pengajar

- Dashboard
- Kelas Saya
- Materi Pembelajaran
- Aktivitas & Project
- Evaluasi
- Peserta
- Buku Nilai
- Profil dan Pengaturan

### 6.3 Navigasi admin

- Dashboard Admin
- Pengguna dan Peran
- Kelas/Kursus
- Aktivitas Sistem (opsional untuk MVP)

Navigasi dapat menggunakan sidebar ringkas di desktop dan drawer/menu ringkas pada perangkat kecil.

## 7. Kebutuhan Fungsional

Prioritas: **P0 = wajib untuk MVP**, **P1 = penting setelah alur inti**, **P2 = pengembangan berikutnya**.

### 7.1 Autentikasi dan akun

| ID | Prioritas | Kebutuhan |
|---|---|---|
| AUTH-01 | P0 | Pengguna dapat login menggunakan email dan password. |
| AUTH-02 | P0 | Pengguna dapat logout dan sesi terlindungi. |
| AUTH-03 | P0 | Sistem mengarahkan pengguna ke dashboard berdasarkan role yang tersimpan. |
| AUTH-04 | P0 | Halaman dan API membatasi akses berdasarkan role dan kepemilikan data. |
| AUTH-05 | P0 | Pengguna dapat melihat dan memperbarui profil dasar. |
| AUTH-06 | P1 | Siswa dapat mendaftar dengan verifikasi email atau bergabung melalui undangan/kode kelas. |
| AUTH-07 | P1 | Pengajar dibuat/diundang atau disetujui admin. |
| AUTH-08 | P1 | Pengguna dapat meminta reset password melalui email. |

### 7.2 Kelas dan keanggotaan

| ID | Prioritas | Kebutuhan |
|---|---|---|
| CLS-01 | P0 | Pengajar dapat membuat, mengubah, menerbitkan, dan mengarsipkan kelas miliknya. |
| CLS-02 | P0 | Pengajar dapat melihat daftar peserta kelas. |
| CLS-03 | P0 | Siswa dapat melihat kelas yang diikuti. |
| CLS-04 | P0 | Siswa dapat bergabung melalui kode/invitasi kelas atau ditambahkan pengajar. |
| CLS-05 | P1 | Pengajar dapat mengeluarkan peserta dari kelas dengan menyimpan status keanggotaan. |

### 7.3 Materi pembelajaran

| ID | Prioritas | Kebutuhan |
|---|---|---|
| MAT-01 | P0 | Pengajar dapat membuat materi berisi judul, deskripsi, isi teks, tautan, atau lampiran. |
| MAT-02 | P0 | Pengajar dapat mengubah, menghapus, menyusun urutan, dan menerbitkan/membatalkan publikasi materi. |
| MAT-03 | P0 | Siswa dapat melihat materi dari kelas yang diikutinya. |
| MAT-04 | P1 | Sistem dapat menampilkan status materi telah dibaca/ditandai selesai. |

### 7.4 Aktivitas dan project

| ID | Prioritas | Kebutuhan |
|---|---|---|
| ACT-01 | P0 | Pengajar dapat membuat aktivitas/tugas dengan instruksi, tanggal tenggat, dan skor maksimum. |
| ACT-02 | P0 | Pengajar dapat membuat project dengan deskripsi, kriteria penilaian sederhana, tenggat, dan lampiran referensi. |
| ACT-03 | P0 | Siswa dapat mengirim jawaban teks dan/atau file sebelum tenggat. |
| ACT-04 | P0 | Siswa dapat melihat status submission: belum dikirim, terkirim, terlambat, dinilai. |
| ACT-05 | P0 | Pengajar dapat membuka submission dan memberi nilai serta feedback. |
| ACT-06 | P1 | Pengajar dapat mengizinkan revisi atau pengumpulan ulang. |

### 7.5 Evaluasi/kuis

| ID | Prioritas | Kebutuhan |
|---|---|---|
| EVA-01 | P0 | Pengajar dapat membuat evaluasi pilihan ganda dengan pertanyaan, opsi, kunci jawaban, skor, dan tenggat. |
| EVA-02 | P0 | Siswa dapat memulai dan mengirim jawaban evaluasi. |
| EVA-03 | P0 | Sistem menghitung nilai otomatis untuk pertanyaan pilihan ganda objektif. |
| EVA-04 | P0 | Sistem menyimpan attempt, jawaban, skor, waktu mulai, dan waktu pengumpulan. |
| EVA-05 | P1 | Pengajar dapat menentukan durasi dan jumlah percobaan. |
| EVA-06 | P1 | Pengajar dapat meninjau dan mengoreksi nilai sebelum hasil ditampilkan, bila diperlukan. |

### 7.6 Nilai dan feedback

| ID | Prioritas | Kebutuhan |
|---|---|---|
| GRD-01 | P0 | Setiap nilai terhubung dengan siswa, kelas, dan aktivitas/evaluasi sumbernya. |
| GRD-02 | P0 | Pengajar dapat melihat buku nilai untuk peserta di kelasnya. |
| GRD-03 | P0 | Siswa hanya dapat melihat nilai dan feedback miliknya sendiri. |
| GRD-04 | P0 | Nilai menyimpan skor, skor maksimum, status, pemberi nilai, dan waktu penilaian. |
| GRD-05 | P1 | Pengajar dapat mengekspor rekap nilai ke CSV. |

## 8. Alur Pengguna Utama

### 8.1 Siswa/Mahasiswa

1. Membuka NocturnLearn dan login atau mendaftar.
2. Sistem memverifikasi akun serta membaca role.
3. Pengguna masuk ke Dashboard Siswa.
4. Pengguna bergabung ke kelas melalui kode/invitasi.
5. Pengguna membuka materi, mengerjakan aktivitas/project, atau mengikuti evaluasi.
6. Sistem menyimpan submission dan jawaban ke database.
7. Setelah dinilai atau evaluasi otomatis selesai, pengguna melihat nilai serta feedback pada halaman Nilai Saya.

### 8.2 Guru/Pengajar

1. Login dan masuk ke Dashboard Pengajar.
2. Membuat kelas dan mengundang/menambahkan siswa.
3. Menambahkan materi, aktivitas, project, dan evaluasi.
4. Melihat aktivitas serta submission peserta.
5. Memberi nilai dan feedback pada tugas/project; nilai kuis objektif dihitung otomatis.
6. Melihat buku nilai dan mengekspor rekap bila dibutuhkan.

### 8.3 Admin

1. Login sebagai admin.
2. Mengelola atau mengundang akun.
3. Menetapkan atau mengubah role sesuai kewenangan.
4. Membantu penanganan akun dan pengawasan kelas.

## 9. Rancangan Data dan Database

### 9.1 Keputusan database

Gunakan **Supabase PostgreSQL sebagai database utama**. Google Sheets tidak direkomendasikan sebagai database operasional LMS. Sheets dapat dipakai sebagai tujuan ekspor laporan nilai (CSV/XLSX) atau rekap administratif tambahan.

### 9.2 Entitas/tabel awal

| Tabel | Kolom inti (contoh) | Fungsi |
|---|---|---|
| profiles | id, full_name, email, role, avatar_url, created_at | Profil dan role aplikasi; id mengacu ke user Supabase Auth |
| courses | id, teacher_id, title, description, status, created_at | Data kelas/kursus dan pemilik pengajar |
| course_members | id, course_id, student_id, status, joined_at | Relasi peserta dengan kelas |
| course_sections | id, course_id, title, position | Pengelompokan materi/aktivitas dalam kelas |
| learning_items | id, section_id, type, title, description, content, due_at, max_score, status | Materi, aktivitas, project, evaluasi atau pengumuman |
| submissions | id, learning_item_id, student_id, text_response, file_path, submitted_at, status | Pengumpulan aktivitas/project |
| assessment_questions | id, learning_item_id, question_text, question_type, points, position | Pertanyaan evaluasi |
| assessment_options | id, question_id, option_text, is_correct, position | Opsi jawaban evaluasi; kunci tidak boleh dikirim ke klien sebelum evaluasi selesai |
| assessment_attempts | id, learning_item_id, student_id, started_at, submitted_at, score, status | Percobaan siswa mengerjakan evaluasi |
| assessment_answers | id, attempt_id, question_id, selected_option_id, answer_text | Jawaban per pertanyaan |
| grades | id, learning_item_id, student_id, submission_id, attempt_id, score, max_score, feedback, graded_by, graded_at | Nilai akhir dan feedback untuk aktivitas/evaluasi |

**Catatan desain:** Gunakan UUID sebagai primary key, foreign key untuk relasi, timestamp untuk audit dasar, serta constraint/unique index agar satu siswa tidak memiliki duplikasi submission/nilai yang tidak disengaja. Status seperti draft, published, submitted, late, graded, dan archived perlu distandarkan.

### 9.3 Aturan keamanan data

- Aktifkan Row Level Security (RLS) pada tabel yang dapat diakses melalui API.
- Siswa hanya membaca kelas yang diikutinya, materi yang sudah dipublikasikan, submission miliknya, dan nilainya sendiri.
- Pengajar hanya mengelola kelas yang teacher_id-nya sesuai dengan user yang login.
- Pengajar hanya menilai submission siswa di kelas yang dikelolanya.
- Admin memiliki akses sesuai kebijakan admin yang ditetapkan.
- Kunci jawaban evaluasi tidak boleh terekspos kepada siswa sebelum waktu/aturan evaluasi mengizinkan.
- File submission disimpan di storage bucket privat dan diakses melalui URL bertanda tangan atau pemeriksaan izin.
- Secret/service-role key hanya berada di server/secret manager, tidak pernah di frontend/browser.

## 10. Evaluasi Opsi Penyimpanan: Spreadsheet vs Supabase

| Aspek | Google Sheets | Supabase PostgreSQL |
|---|---|---|
| Kegunaan utama | Spreadsheet kolaboratif dan rekap ringan | Database aplikasi relasional |
| Relasi data | Dikelola manual melalui sheet/ID | Foreign key, constraint, dan query SQL |
| Login dan identitas | Perlu sistem autentikasi terpisah | Supabase Auth terintegrasi |
| Hak akses per baris | Bukan mekanisme database RLS | PostgreSQL Row Level Security |
| Banyak pengguna menulis | Perlu memperhatikan kuota API dan konflik aplikasi | Dirancang sebagai layanan database aplikasi; tetap perlu desain dan indeks yang baik |
| File materi/submission | Dikelola terpisah di Drive atau layanan lain | Supabase Storage terintegrasi |
| Rekap/export | Sangat praktis | Bisa diekspor ke CSV/XLSX atau dikirim ke Sheets |
| Kesesuaian untuk NocturnLearn | Baik untuk laporan tambahan | Direkomendasikan sebagai database utama |

**Mengapa bukan spreadsheet sebagai database?** Google Sheets API memiliki kuota per menit, termasuk 300 permintaan baca dan 300 permintaan tulis per project per menit serta 60 per pengguna per project per menit pada dokumentasi yang ditinjau. Penggunaan berlebih dapat menghasilkan error 429. Selain kuota, aplikasi harus membuat sendiri mekanisme relasi, validasi, otorisasi per siswa, dan konsistensi data. Ini menambah kompleksitas dan risiko pada data nilai.

**Rekomendasi akhir:** Supabase menjadi sumber data utama (*source of truth*). Sediakan fitur ekspor CSV terlebih dahulu. Integrasi Google Sheets bisa menjadi fitur tambahan setelah MVP, bukan tempat penyimpanan utama.

## 11. Rekomendasi Teknologi

| Lapisan | Teknologi | Alasan |
|---|---|---|
| Frontend dan routing | Next.js (React) + TypeScript | Cocok untuk dashboard multi-halaman, routing, dan pengembangan berbasis komponen |
| Styling | Tailwind CSS | Memudahkan konsistensi spacing, warna, dan responsive layout |
| Komponen UI | shadcn/ui + Lucide Icons | Komponen sederhana, dapat dikustomisasi, dan sesuai gaya minimalis |
| Backend/data API | Supabase client + server-side route/actions seperlunya | Mengurangi kebutuhan membangun API dan autentikasi dari nol |
| Database | Supabase PostgreSQL | Relasional, mendukung SQL, foreign key, dan RLS |
| Authentication | Supabase Auth | Login email/password, sesi, dan alur reset password |
| File storage | Supabase Storage | Penyimpanan materi dan file submission dengan kontrol akses |
| Deployment | Vercel untuk Next.js; Supabase untuk layanan backend | Alur deployment relatif sederhana untuk proyek web |
| Version control | Git + GitHub | Riwayat perubahan dan kolaborasi kode |

**Alternatif bila ingin tetap memakai stack yang sudah dikenal:** Laravel API + React juga layak. Namun, untuk MVP ini sebaiknya pilih satu pola backend yang konsisten. Jangan mencampur autentikasi Laravel dan Supabase Auth tanpa kebutuhan jelas karena akan menambah pekerjaan sinkronisasi sesi dan izin.

## 12. Prinsip UI/UX dan Identitas Visual

### 12.1 Arah desain

- Minimal, modern, sederhana, dan tidak ramai.
- Dominan hitam, putih, serta abu-abu netral.
- Satu warna aksen seperlunya untuk status, tombol utama, dan fokus interaksi.
- Gunakan whitespace yang cukup, garis pembatas tipis, radius moderat, dan shadow minimal.
- Hindari gradient berlebihan, animasi dekoratif yang tidak membantu, serta terlalu banyak kartu dalam satu layar.
- Interaksi harus memiliki feedback: loading, success, error, empty state, disabled state, dan konfirmasi aksi penting.

### 12.2 Logo dan simbol

Gunakan kelelawar bergaya geometris/minimalis sebagai simbol utama. Hindari visual horor/Halloween. Siapkan versi monokrom, versi ikon saja untuk favicon/avatar aplikasi, dan versi wordmark "NocturnLearn".

### 12.3 Tipografi dan catatan lisensi

Keinginan desain adalah nuansa SF Pro. Untuk website publik lintas platform, **jangan mengunduh lalu meng-embed file SF Pro sebagai webfont** tanpa hak penggunaan yang sesuai. Dokumentasi/lisensi Apple membatasi penggunaan font San Francisco pada konteks tertentu, termasuk mockup UI untuk software Apple. Gunakan system font stack agar perangkat Apple memakai font sistem SF secara native, sementara perangkat lain memakai font sistem yang sesuai.

Contoh CSS:

```css
font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
```

Di perangkat Apple, stack tersebut akan menggunakan San Francisco sebagai system font. Jika konsistensi bentuk yang sama di semua perangkat lebih penting, pilih font alternatif berlisensi web seperti Inter.

### 12.4 Responsivitas

- Desktop: sidebar tetap dan area konten utama.
- Tablet: sidebar dapat diciutkan.
- Ponsel: navigasi drawer/bottom navigation yang ringkas; tabel nilai berubah menjadi tampilan kartu atau tabel yang dapat digulir.

## 13. Kebutuhan Nonfungsional

- **Keamanan:** autentikasi, otorisasi server/database, RLS, validasi input, pembatasan tipe/ukuran file, dan penyimpanan secret di server.
- **Privasi:** pengguna hanya mengakses data sesuai role, kelas, dan kepemilikannya.
- **Reliabilitas:** operasi simpan nilai/submission harus memiliki penanganan error dan feedback yang jelas.
- **Performa:** gunakan pagination untuk daftar kelas, peserta, submission, dan nilai; hindari mengambil seluruh data sekaligus.
- **Responsif:** alur inti dapat digunakan pada desktop dan ponsel.
- **Aksesibilitas:** kontras memadai, label form jelas, navigasi keyboard, dan pesan error yang dapat dipahami.
- **Pemeliharaan:** gunakan TypeScript, komponen reusable, validasi skema, migrasi database, dan Git.

## 14. Kriteria Penerimaan MVP

MVP dianggap siap didemonstrasikan apabila:

1. Login siswa dan pengajar berfungsi serta mengarahkan pengguna ke dashboard yang benar.
2. Pengguna tidak dapat membuka halaman/aksi di luar hak aksesnya dengan mengganti URL atau request.
3. Pengajar dapat membuat kelas dan menerbitkan materi.
4. Pengajar dapat membuat aktivitas dan project dengan tenggat serta skor maksimum.
5. Siswa di kelas tersebut dapat mengirim jawaban atau file.
6. Pengajar dapat melihat submission dan menyimpan nilai serta feedback.
7. Pengajar dapat membuat kuis pilihan ganda; siswa dapat mengerjakannya dan sistem menghitung nilai.
8. Nilai dan jawaban tersimpan di database dan tetap tersedia setelah sesi login berakhir.
9. Siswa hanya dapat melihat hasil dan feedback miliknya.
10. Tampilan berfungsi dengan baik di desktop dan ponsel pada alur utama.

## 15. Tahapan Implementasi yang Disarankan

| Tahap | Fokus | Hasil |
|---|---|---|
| 1. Fondasi | Setup Next.js, TypeScript, Tailwind, Supabase, Git | Project berjalan, environment aman, koneksi database |
| 2. Auth & role | Login, logout, profil, role, RLS dasar | Dashboard berdasarkan role dengan akses terlindungi |
| 3. Kelas | CRUD kelas, keanggotaan, kode/invitasi | Pengajar dan siswa terhubung pada kelas |
| 4. Materi | Section, materi, upload file | Pengajar menerbitkan dan siswa mengakses materi |
| 5. Aktivitas & project | Pembuatan tugas/project, submission file/teks | Alur pengumpulan pekerjaan berjalan |
| 6. Evaluasi | Kuis pilihan ganda, attempt, scoring | Kuis dan perhitungan nilai berjalan |
| 7. Gradebook | Penilaian manual, feedback, rekap nilai | Buku nilai pengajar dan hasil siswa |
| 8. QA & deploy | Uji role, RLS, responsivitas, error, deployment | MVP siap demo |

## 16. Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Salah konfigurasi RLS | Data siswa/nilai bocor | Buat kebijakan per tabel dan uji menggunakan akun dengan role berbeda |
| Role pengajar dapat dibuat sendiri | Eskalasi hak akses | Role hanya dapat ditetapkan admin/server; jangan percaya nilai role dari client |
| Kunci jawaban bocor | Evaluasi tidak valid | Simpan kunci di tabel terlindungi; hitung nilai di server/database function |
| File submission tidak privat | Dokumen dapat diakses pihak lain | Bucket privat, signed URL, dan pemeriksaan kepemilikan |
| Spreadsheet dijadikan database | Duplikasi, konflik, dan batas kuota | Jadikan PostgreSQL sumber data utama; Sheets hanya untuk ekspor |
| Scope terlalu luas | MVP tidak selesai | Tunda fitur di luar MVP dan selesaikan alur kelas hingga nilai terlebih dahulu |

## 17. Asumsi dan Keputusan yang Perlu Dikonfirmasi

PRD ini memakai asumsi berikut untuk mempercepat rancangan awal:

- Platform merupakan LMS umum, bukan khusus satu institusi.
- Bahasa antarmuka MVP adalah Bahasa Indonesia.
- Satu pengajar dapat memiliki beberapa kelas; satu siswa dapat mengikuti beberapa kelas.
- Siswa dapat bergabung dengan kode/invitasi kelas.
- Evaluasi versi pertama menggunakan soal pilihan ganda.
- Tugas dan project dinilai oleh pengajar; kuis pilihan ganda dinilai otomatis.
- Bobot nilai akhir berbasis kategori/weighted grading belum termasuk MVP; versi awal menampilkan skor per item dan rekap sederhana.
- Admin merupakan peran operasional untuk pengelolaan akun dan role.
- Spreadsheet hanya digunakan untuk ekspor/rekap tambahan, bukan database inti.

Keputusan lanjutan yang dapat ditetapkan saat implementasi: apakah siswa dapat mendaftar secara terbuka, apakah kelas memerlukan approval pengajar, batas ukuran/jenis file, durasi kuis, jumlah percobaan, dan format perhitungan nilai akhir.

## 18. Referensi Teknis Resmi

1. Supabase - Database Overview: https://supabase.com/docs/guides/database/overview
2. Supabase - Authentication: https://supabase.com/docs/guides/auth
3. Supabase - Row Level Security: https://supabase.com/docs/guides/database/postgres/row-level-security
4. Supabase - Pricing and plan limits: https://supabase.com/pricing
5. Google for Developers - Google Sheets API Usage Limits: https://developers.google.com/workspace/sheets/api/limits
6. Apple Developer - Fonts: https://developer.apple.com/fonts/
7. Apple Developer - Typography Guidelines: https://developer.apple.com/design/human-interface-guidelines/typography

**Catatan:** batas paket dan kuota layanan cloud dapat berubah. Periksa kembali halaman resmi sebelum deployment atau penggunaan produksi.

---

**Akhir Dokumen - PRD NocturnLearn v1.0**
