-- ====================================================================
-- NocturnLearn - Seed Bank Soal Teknik Informatika (20 Soal Realistis)
-- & 2 Contoh Ujian Terawasi (Hybrid Exam Guard & SEB-Verified)
-- ====================================================================

-- 20 Soal Teknik Informatika lintas 6 topik utama:
-- 1. algorithms_ds (4 soal)
-- 2. dbms_sql (4 soal)
-- 3. os_concurrency (3 soal)
-- 4. computer_networks (3 soal)
-- 5. oop_system_design (3 soal)
-- 6. software_engineering (3 soal)

insert into public.question_bank (
  id,
  course_slug,
  topic,
  difficulty,
  type,
  prompt_md,
  code_snippet,
  options_json,
  correct_answer_hash_or_key,
  explanation_md,
  points,
  tags
) values
-- 1. ALGORITHMS & DATA STRUCTURES
(
  '90000000-0000-4000-8000-000000000001',
  'NOC-ALGO1',
  'algorithms_ds',
  'medium',
  'mcq',
  'Diberikan fungsi rekursif dengan relasi rekurensi $T(n) = 2T(n/2) + n \log n$. Berdasarkan Master Theorem (atau pohon rekurensi), kompleksitas waktu asimtotik yang paling tepat adalah:',
  null,
  '[
    {"id":"a","label":"A","text":"Theta(n log n)"},
    {"id":"b","label":"B","text":"Theta(n log^2 n)"},
    {"id":"c","label":"C","text":"Theta(n^2)"},
    {"id":"d","label":"D","text":"Theta(n sqrt(n))"}
  ]'::jsonb,
  'b',
  'Dengan $a=2, b=2$, maka $n^{\log_b a} = n^1 = n$. Karena $f(n) = n \log^1 n$ memenuhi kasus perluasan Case 2 Master Theorem ($f(n) = \Theta(n^{\log_b a} \log^k n)$ dengan $k=1$), hasilnya adalah $\Theta(n \log^{k+1} n) = \Theta(n \log^2 n)$.',
  10,
  array['kompleksitas', 'master-theorem', 'rekurensi']
),
(
  '90000000-0000-4000-8000-000000000002',
  'NOC-ALGO1',
  'algorithms_ds',
  'medium',
  'mcq',
  'Mengapa algoritma Dijkstra standar dengan binary min-heap gagal menjamin jalur terpendek pada graf yang memiliki bobot edge negatif?',
  null,
  '[
    {"id":"a","label":"A","text":"Binary heap tidak dapat menyimpan angka negatif"},
    {"id":"b","label":"B","text":"Asumsi greedy bahwa jarak node yang sudah di-pop bersifat final dapat dilanggar oleh edge negatif di masa depan"},
    {"id":"c","label":"C","text":"Kompleksitas waktunya berubah menjadi O(V!)"},
    {"id":"d","label":"D","text":"Dijkstra selalu masuk infinite loop walaupun tidak ada siklus negatif"}
  ]'::jsonb,
  'b',
  'Dijkstra bersifat greedy: sekali vertex diekstrak dari priority queue, jaraknya dianggap final. Edge berbobot negatif dari jalur lain yang ditemukan belakangan bisa menurunkan jarak ke vertex yang sudah dianggap final.',
  10,
  array['dijkstra', 'graph', 'greedy']
),
(
  '90000000-0000-4000-8000-000000000003',
  'NOC-ALGO1',
  'algorithms_ds',
  'hard',
  'code_output',
  'Perhatikan potongan kode Python menggunakan Min-Heap (`heapq`) di bawah ini. Tuliskan output tepat yang dicetak ke stdout (satu baris, contoh: `3 7 9`):',
  E'import heapq\n\ndata = [9, 4, 7, 1, 3, 6]\nheapq.heapify(data)\nheapq.heappop(data)\nheapq.heappush(data, 2)\na = heapq.heappop(data)\nb = heapq.heappop(data)\nprint(a, b, data[0])',
  null,
  '2 3 4',
  'Setelah heapify, elemen terkecil adalah 1. `heappop` membuang 1 (tersisa {3,4,6,7,9}). Setelah `heappush(2)`, heap berisi {2,3,4,6,7,9}. Dua `heappop` berikutnya mengambil `a=2` dan `b=3`, sehingga root `data[0]` berikutnya adalah `4`. Output: `2 3 4`.',
  15,
  array['heap', 'priority-queue', 'python']
),
(
  '90000000-0000-4000-8000-000000000004',
  'NOC-ALGO1',
  'algorithms_ds',
  'easy',
  'mcq',
  'Berapa kompleksitas waktu membangun Binary Heap dari array acak berukuran $n$ menggunakan metode bottom-up (`buildHeap` / Floyd)?',
  null,
  '[
    {"id":"a","label":"A","text":"O(n)"},
    {"id":"b","label":"B","text":"O(n log n)"},
    {"id":"c","label":"C","text":"O(log n)"},
    {"id":"d","label":"D","text":"O(n^2)"}
  ]'::jsonb,
  'a',
  'Sebagian besar node berada dekat daun dengan tinggi sangat kecil sehingga deret $\sum_{h=0}^{\log n} \frac{n}{2^{h+1}} O(h)$ konvergen ke $O(n)$.',
  10,
  array['binary-heap', 'kompleksitas']
),

-- 2. DBMS & SQL
(
  '90000000-0000-4000-8000-000000000005',
  'NOC-DB301',
  'dbms_sql',
  'medium',
  'mcq',
  'Suatu relasi $R(A, B, C)$ memiliki functional dependencies $\{A, B\} \to C$ dan $C \to B$. Relasi ini sudah berada dalam 3NF, namun BELUM memenuhi BCNF karena:',
  null,
  '[
    {"id":"a","label":"A","text":"Atribut C bukan superkey pada dependency C -> B"},
    {"id":"b","label":"B","text":"Terdapat repeating group pada atribut A"},
    {"id":"c","label":"C","text":"Tidak memiliki primary key komposit"},
    {"id":"d","label":"D","text":"Terdapat null value pada kolom B"}
  ]'::jsonb,
  'a',
  'Syarat BCNF mewajibkan setiap determinan non-trivial ($X \to Y$) adalah superkey. Pada $C \to B$, $C$ bukan superkey (meskipun $B$ adalah prime attribute sehingga masih lolos 3NF).',
  10,
  array['bcnf', 'normalisasi', 'functional-dependency']
),
(
  '90000000-0000-4000-8000-000000000006',
  'NOC-DB301',
  'dbms_sql',
  'hard',
  'mcq',
  'Pada PostgreSQL dengan isolation level default `READ COMMITTED`, dua transaksi berjalan bersamaan membaca saldo rekening yang sama (Rp100.000) lalu masing-masing mengurangi Rp20.000 dengan nilai yang dibaca di memori aplikasi (`UPDATE accounts SET balance = <new_balance>`). Anomali apa yang terjadi dan bagaimana solusinya?',
  null,
  '[
    {"id":"a","label":"A","text":"Dirty Read; solusi: turunkan ke READ UNCOMMITTED"},
    {"id":"b","label":"B","text":"Lost Update; solusi: gunakan atomic update (balance = balance - 20000), SELECT ... FOR UPDATE, atau REPEATABLE READ / SERIALIZABLE"},
    {"id":"c","label":"C","text":"Phantom Read; solusi: tambahkan VIEW"},
    {"id":"d","label":"D","text":"Deadlock; solusi: hapus semua index"}
  ]'::jsonb,
  'b',
  'Membaca saldo lalu menimpa hasil di aplikasi menyebabkan Lost Update. Atomic SQL update, pessimistic lock (`FOR UPDATE`), atau optimistic/higher isolation level mencegah anomali ini.',
  15,
  array['acid', 'isolation-level', 'concurrency', 'postgresql']
),
(
  '90000000-0000-4000-8000-000000000007',
  'NOC-DB301',
  'dbms_sql',
  'medium',
  'mcq',
  'Sebuah tabel `orders` memiliki composite B+Tree index `(tenant_id, status, created_at)`. Query mana yang PALING TIDAK efektif memanfaatkan index tersebut (cenderung memicu Sequential Scan / Full Index Scan)?',
  null,
  '[
    {"id":"a","label":"A","text":"WHERE tenant_id = 42 AND status = ''paid'' ORDER BY created_at DESC"},
    {"id":"b","label":"B","text":"WHERE tenant_id = 42 AND created_at > ''2026-01-01''"},
    {"id":"c","label":"C","text":"WHERE status = ''paid'' AND created_at > ''2026-01-01''"},
    {"id":"d","label":"D","text":"WHERE tenant_id = 42"}
  ]'::jsonb,
  'c',
  'Aturan leftmost prefix pada B+Tree composite index `(tenant_id, status, created_at)` mengharuskan kolom paling kiri (`tenant_id`) disertakan untuk lookup B+Tree yang selektif.',
  10,
  array['indexing', 'btree', 'query-plan']
),
(
  '90000000-0000-4000-8000-000000000008',
  'NOC-DB301',
  'dbms_sql',
  'medium',
  'code_output',
  'Tabel `scores(student, val)` berisi 4 baris: `(''A'', 80), (''B'', 90), (''C'', 90), (''D'', 70)`. Berapa nilai `DENSE_RANK()` yang dikembalikan untuk siswa `D` pada query berikut?',
  E'SELECT student,\n       DENSE_RANK() OVER (ORDER BY val DESC) AS rnk\nFROM scores\nWHERE student = ''D''; -- evaluasi window pada seluruh tabel terlebih dahulu',
  null,
  '3',
  'Urutan `val DESC`: 90 (`rnk=1` untuk B dan C), 80 (`rnk=2` untuk A), dan 70 (`rnk=3` untuk D). `DENSE_RANK()` tidak melompati nomor peringkat setelah tie.',
  10,
  array['sql', 'window-function', 'dense-rank']
),

-- 3. OS & CONCURRENCY
(
  '90000000-0000-4000-8000-000000000009',
  'NOC-OS201',
  'os_concurrency',
  'easy',
  'mcq',
  'Manakah dari empat kondisi Coffman yang paling sering dieliminasi secara praktis pada sistem produksi dengan menerapkan global lock ordering (mengakuisisi resource sesuai urutan ID menaik)?',
  null,
  '[
    {"id":"a","label":"A","text":"Mutual Exclusion"},
    {"id":"b","label":"B","text":"Hold and Wait"},
    {"id":"c","label":"C","text":"No Preemption"},
    {"id":"d","label":"D","text":"Circular Wait"}
  ]'::jsonb,
  'd',
  'Mengurutkan akuisisi lock secara total order ($R_1 < R_2 < \dots < R_k$) secara matematis memutus kemungkinan terjadinya siklus tunggu (Circular Wait).',
  10,
  array['deadlock', 'coffman', 'concurrency']
),
(
  '90000000-0000-4000-8000-000000000010',
  'NOC-OS201',
  'os_concurrency',
  'medium',
  'mcq',
  'Perbedaan mendasar antara **Mutex** dan **Binary Semaphore** pada sistem operasi modern adalah:',
  null,
  '[
    {"id":"a","label":"A","text":"Mutex memiliki konsep kepemilikan (hanya thread pengunci yang boleh unlock), sedangkan semaphore adalah mekanisme signaling yang dapat di-post oleh thread lain"},
    {"id":"b","label":"B","text":"Binary semaphore mendukung priority inheritance sedangkan mutex tidak pernah bisa"},
    {"id":"c","label":"C","text":"Mutex hanya bekerja untuk komunikasi antar-mesin via jaringan"},
    {"id":"d","label":"D","text":"Semaphore tidak membutuhkan instruksi atomik CPU"}
  ]'::jsonb,
  'a',
  'Mutex menerapkan lock ownership dan dapat mendukung priority inheritance untuk mencegah priority inversion; semaphore berfungsi sebagai counter/signal tanpa kepemilikan thread.',
  10,
  array['mutex', 'semaphore', 'synchronization']
),
(
  '90000000-0000-4000-8000-000000000011',
  'NOC-OS201',
  'os_concurrency',
  'hard',
  'code_output',
  'Sebuah sistem paging menggunakan ukuran halaman (page size) 4 KB (4096 byte). Alamat virtual desimal yang diakses adalah `20500`. Tentukan nomor **page** dan **offset** dengan format `<page>:<offset>` (contoh: `2:100`):',
  E'Page Size = 4096 bytes\nVirtual Address = 20500\nHitung: page_number = floor(20500 / 4096), offset = 20500 mod 4096',
  null,
  '5:20',
  '20500 / 4096 = 5 (karena 5 * 4096 = 20480). Sisanya offset = 20500 - 20480 = 20. Format: `5:20`.',
  15,
  array['virtual-memory', 'paging', 'address-translation']
),

-- 4. COMPUTER NETWORKS
(
  '90000000-0000-4000-8000-000000000012',
  'NOC-NET202',
  'computer_networks',
  'medium',
  'mcq',
  'Dalam kontrol kongesti TCP (AIMD / TCP Reno), ketika pengirim menerima **3 duplicate ACK** (tanpa timeout), apa yang terjadi pada congestion window (`cwnd`) dan `ssthresh`?',
  null,
  '[
    {"id":"a","label":"A","text":"cwnd langsung di-reset ke 1 MSS dan memulai Slow Start dari awal"},
    {"id":"b","label":"B","text":"Fast Retransmit & Fast Recovery: ssthresh menjadi setengah cwnd saat ini dan cwnd dipangkas menjadi sekitar setengahnya (bukan 1 MSS)"},
    {"id":"c","label":"C","text":"cwnd digandakan dua kali lipat untuk mengompensasi paket hilang"},
    {"id":"d","label":"D","text":"Koneksi TCP langsung ditutup dengan flag FIN"}
  ]'::jsonb,
  'b',
  '3 duplicate ACK menandakan jaringan masih mengalirkan paket (mild loss), sehingga TCP Reno melakukan Fast Retransmit + Fast Recovery (`ssthresh = cwnd/2`, `cwnd = ssthresh + 3`), berbeda dengan RTO timeout yang mereset `cwnd = 1 MSS`.',
  10,
  array['tcp', 'congestion-control', 'fast-recovery']
),
(
  '90000000-0000-4000-8000-000000000013',
  'NOC-NET202',
  'computer_networks',
  'medium',
  'code_output',
  'Diketahui blok jaringan IPv4 `192.168.10.64/26`. Berapa jumlah **host IP yang dapat digunakan** (usable host addresses) pada subnet ini? (Tulis angka saja):',
  E'CIDR: 192.168.10.64/26\nTotal bit host = 32 - 26 = 6 bit',
  null,
  '62',
  'Dengan 6 bit host, total alamat = $2^6 = 64$. Dikurangi 1 network address (`.64`) dan 1 broadcast address (`.127`), tersisa `62` usable host IP (`.65` s/d `.126`).',
  10,
  array['cidr', 'subnetting', 'ipv4']
),
(
  '90000000-0000-4000-8000-000000000014',
  'NOC-NET202',
  'computer_networks',
  'easy',
  'mcq',
  'Keunggulan utama handshake **TLS 1.3** dibandingkan TLS 1.2 dalam koneksi HTTPS modern adalah:',
  null,
  '[
    {"id":"a","label":"A","text":"Menghilangkan kebutuhan verifikasi sertifikat X.509"},
    {"id":"b","label":"B","text":"Mengurangi round-trip handshake awal menjadi 1-RTT (serta mendukung 0-RTT resumption) dan menghapus cipher suite lemah seperti RC4/RSA key transport"},
    {"id":"c","label":"C","text":"Mengubah protokol transport dari TCP/QUIC menjadi ICMP"},
    {"id":"d","label":"D","text":"Mengirimkan session key dalam bentuk plaintext agar proxy bisa membaca payload"}
  ]'::jsonb,
  'b',
  'TLS 1.3 menyatukan key share (ECDHE) pada `ClientHello` pertama sehingga handshake penuh hanya butuh 1-RTT (dan mewajibkan Forward Secrecy).',
  10,
  array['tls-1.3', 'https', 'dns']
),

-- 5. OOP & SYSTEM DESIGN
(
  '90000000-0000-4000-8000-000000000015',
  'NOC-ARCH301',
  'oop_system_design',
  'medium',
  'mcq',
  'Perhatikan desain kelas OOP berikut: `class ReadOnlyFile extends File` di mana method `write()` melempar `UnsupportedOperationException`, sementara kontrak `File.write()` pada superclass menjamin penulisan berhasil pada file terbuka. Prinsip SOLID mana yang paling dilanggar?',
  null,
  '[
    {"id":"a","label":"A","text":"Single Responsibility Principle (SRP)"},
    {"id":"b","label":"B","text":"Liskov Substitution Principle (LSP)"},
    {"id":"c","label":"C","text":"Interface Segregation Principle saja tanpa kaitan substitusi"},
    {"id":"d","label":"D","text":"Don''t Repeat Yourself (DRY)"}
  ]'::jsonb,
  'b',
  'Subtype `ReadOnlyFile` tidak dapat menggantikan `File` secara aman tanpa merusak ekspektasi perilaku pemanggil (melanggar Liskov Substitution Principle). Lebih baik memisahkan `ReadableFile` dan `WritableFile`.',
  10,
  array['solid', 'lsp', 'oop']
),
(
  '90000000-0000-4000-8000-000000000016',
  'NOC-ARCH301',
  'oop_system_design',
  'hard',
  'mcq',
  'Pada sistem terdistribusi dengan Redis cache (pola Cache-Aside), lonjakan trafik ke satu key populer yang baru saja expired memicu ribuan request menembus database secara serentak (**Cache Stampede**). Mitigasi paling efektif adalah:',
  null,
  '[
    {"id":"a","label":"A","text":"Menonaktifkan TTL selamanya tanpa mekanisme invalidasi"},
    {"id":"b","label":"B","text":"Menggunakan single-flight request coalescing / distributed mutex pada cache miss serta jitter pada TTL"},
    {"id":"c","label":"C","text":"Mengganti database SQL menjadi file JSON lokal di tiap pod"},
    {"id":"d","label":"D","text":"Menambah timeout HTTP client menjadi 10 menit"}
  ]'::jsonb,
  'b',
  'Request coalescing (singleflight) memastikan hanya satu worker yang meng-query DB saat key expired sementara request lain menunggu hasilnya; TTL jitter mencegah banyak key expire serentak.',
  15,
  array['caching', 'cache-stampede', 'system-design']
),
(
  '90000000-0000-4000-8000-000000000017',
  'NOC-ARCH301',
  'oop_system_design',
  'hard',
  'short_answer',
  'Jelaskan secara ringkas bagaimana **Idempotency-Key** diterapkan pada endpoint `POST /payments` (termasuk penyimpanan status di database/Redis dan penanganan request duplikat saat klien mengalami timeout jaringan) agar pembayaran tidak terdebet dua kali!',
  null,
  null,
  'manual_review',
  'Kunci jawaban referensi: Klien mengirim header unik `Idempotency-Key` (mis. UUID v4). Server menyimpan record `(idempotency_key, user_id, request_hash, status, response_payload)` secara atomik/unique constraint. Jika key masih `in_progress`, kembalikan `409 Conflict`; jika sudah `completed` dengan payload identik, kembalikan respons tersimpan tanpa memproses ulang transaksi; jika payload berbeda, tolak dengan `422`.',
  15,
  array['idempotency', 'distributed-systems', 'api-design']
),

-- 6. SOFTWARE ENGINEERING
(
  '90000000-0000-4000-8000-000000000018',
  'NOC-SE302',
  'software_engineering',
  'easy',
  'mcq',
  'Menurut konsep **Testing Pyramid** klasik (Mike Cohn), mengapa porsi **Unit Test** harus jauh lebih banyak daripada **End-to-End (E2E) UI Test**?',
  null,
  '[
    {"id":"a","label":"A","text":"Karena Unit Test mengeksekusi logika terisolasi dalam milidetik, deterministik, murah dirawat, dan cepat memberi umpan balik di CI"},
    {"id":"b","label":"B","text":"Karena E2E test tidak bisa dijalankan di pipeline CI/CD sama sekali"},
    {"id":"c","label":"C","text":"Karena Unit Test otomatis membuktikan integrasi jaringan antar-layanan selalu benar"},
    {"id":"d","label":"D","text":"Karena E2E test hanya menguji fungsi matematika murni"}
  ]'::jsonb,
  'a',
  'Unit test cepat, stabil (tidak flaky), dan melokalisasi bug dengan presisi tinggi, sedangkan E2E test lebih lambat dan rapuh sehingga difokuskan pada alur bisnis kritis.',
  10,
  array['testing-pyramid', 'ci-cd', 'qa']
),
(
  '90000000-0000-4000-8000-000000000019',
  'NOC-SE302',
  'software_engineering',
  'medium',
  'mcq',
  'Dalam strategi deployment **Canary Release** yang terintegrasi dengan pipeline CI/CD, metrik apa yang paling tepat memicu automated rollback segera setelah rilis 5% trafik?',
  null,
  '[
    {"id":"a","label":"A","text":"Peningkatan error rate HTTP 5xx dan lonjakan latensi P99 melebihi SLO dibanding versi baseline"},
    {"id":"b","label":"B","text":"Jumlah baris kode pada pull request melebihi 500 baris"},
    {"id":"c","label":"C","text":"Perubahan warna tombol pada CSS"},
    {"id":"d","label":"D","text":"Nama branch git bukan bernama master"}
  ]'::jsonb,
  'a',
  'Canary analysis membandingkan SLI utama (5xx error rate, latency P95/P99, saturation) antara versi canary dan baseline untuk rollback otomatis sebelum berdampak ke 100% pengguna.',
  10,
  array['canary', 'ci-cd', 'observability']
),
(
  '90000000-0000-4000-8000-000000000020',
  'NOC-SE302',
  'software_engineering',
  'medium',
  'short_answer',
  'Dalam **Threat Modeling (STRIDE)** untuk modul ujian online berbasis web, sebutkan **2 ancaman utama** yang relevan terhadap integritas jawaban/nilai dan jelaskan **mitigasi teknis** yang tepat (misalnya pada layer RLS atau API server)!',
  null,
  null,
  'manual_review',
  'Kunci jawaban referensi: (1) Information Disclosure / Tampering — siswa mengintip kunci jawaban atau memanipulasi skor/timer di client. Mitigasi: hapus `correct_answer` dan `explanation` dari respons API selama ujian aktif, batasi `question_bank` via RLS khusus guru/admin, hitung `expires_at` dan grading di server/RPC `SECURITY DEFINER`. (2) Elevation of Privilege / Spoofing — siswa mengganti role atau attempt milik siswa lain. Mitigasi: validasi `auth.uid()` di server & RLS.',
  15,
  array['stride', 'threat-modeling', 'appsec']
)
on conflict (id) do update set
  course_slug = excluded.course_slug,
  topic = excluded.topic,
  difficulty = excluded.difficulty,
  type = excluded.type,
  prompt_md = excluded.prompt_md,
  code_snippet = excluded.code_snippet,
  options_json = excluded.options_json,
  correct_answer_hash_or_key = excluded.correct_answer_hash_or_key,
  explanation_md = excluded.explanation_md,
  points = excluded.points,
  tags = excluded.tags;

-- ====================================================================
-- SAMPLE PROCTORED EXAMS (Hybrid Guard & SEB Header Enforced)
-- ====================================================================
insert into public.exams (
  id,
  title,
  course_slug,
  duration_minutes,
  max_violations,
  require_seb_header,
  allow_fullscreen,
  shuffle_questions,
  shuffle_options,
  require_entitlement,
  starts_at,
  ends_at,
  is_published
) values
(
  '91000000-0000-4000-8000-000000000001',
  'UTS Teknik Informatika: Algoritma, Basis Data & Sistem Operasi (Hybrid Guard)',
  'NOC-ALGO1',
  45,
  5,
  false,
  true,
  true,
  true,
  false,
  now() - interval '7 days',
  now() + interval '180 days',
  true
),
(
  '91000000-0000-4000-8000-000000000002',
  'UAS Terstandar SEB: Jaringan, Arsitektur Sistem & Rekayasa Perangkat Lunak',
  'NOC-SE302',
  60,
  3,
  true,
  true,
  true,
  true,
  false,
  now() - interval '7 days',
  now() + interval '180 days',
  true
)
on conflict (id) do update set
  title = excluded.title,
  course_slug = excluded.course_slug,
  duration_minutes = excluded.duration_minutes,
  max_violations = excluded.max_violations,
  require_seb_header = excluded.require_seb_header,
  allow_fullscreen = excluded.allow_fullscreen,
  shuffle_questions = excluded.shuffle_questions,
  shuffle_options = excluded.shuffle_options,
  starts_at = excluded.starts_at,
  ends_at = excluded.ends_at,
  is_published = excluded.is_published;

-- Link questions to Exam 1 (10 mixed questions)
insert into public.exam_questions (exam_id, question_id, order_index)
values
  ('91000000-0000-4000-8000-000000000001', '90000000-0000-4000-8000-000000000001', 1),
  ('91000000-0000-4000-8000-000000000001', '90000000-0000-4000-8000-000000000002', 2),
  ('91000000-0000-4000-8000-000000000001', '90000000-0000-4000-8000-000000000003', 3),
  ('91000000-0000-4000-8000-000000000001', '90000000-0000-4000-8000-000000000005', 4),
  ('91000000-0000-4000-8000-000000000001', '90000000-0000-4000-8000-000000000006', 5),
  ('91000000-0000-4000-8000-000000000001', '90000000-0000-4000-8000-000000000007', 6),
  ('91000000-0000-4000-8000-000000000001', '90000000-0000-4000-8000-000000000008', 7),
  ('91000000-0000-4000-8000-000000000001', '90000000-0000-4000-8000-000000000009', 8),
  ('91000000-0000-4000-8000-000000000001', '90000000-0000-4000-8000-000000000011', 9),
  ('91000000-0000-4000-8000-000000000001', '90000000-0000-4000-8000-000000000017', 10)
on conflict (exam_id, question_id) do update set order_index = excluded.order_index;

-- Link questions to Exam 2 (10 questions including Networks, OOP, SE)
insert into public.exam_questions (exam_id, question_id, order_index)
values
  ('91000000-0000-4000-8000-000000000002', '90000000-0000-4000-8000-000000000004', 1),
  ('91000000-0000-4000-8000-000000000002', '90000000-0000-4000-8000-000000000010', 2),
  ('91000000-0000-4000-8000-000000000002', '90000000-0000-4000-8000-000000000012', 3),
  ('91000000-0000-4000-8000-000000000002', '90000000-0000-4000-8000-000000000013', 4),
  ('91000000-0000-4000-8000-000000000002', '90000000-0000-4000-8000-000000000014', 5),
  ('91000000-0000-4000-8000-000000000002', '90000000-0000-4000-8000-000000000015', 6),
  ('91000000-0000-4000-8000-000000000002', '90000000-0000-4000-8000-000000000016', 7),
  ('91000000-0000-4000-8000-000000000002', '90000000-0000-4000-8000-000000000018', 8),
  ('91000000-0000-4000-8000-000000000002', '90000000-0000-4000-8000-000000000019', 9),
  ('91000000-0000-4000-8000-000000000002', '90000000-0000-4000-8000-000000000020', 10)
on conflict (exam_id, question_id) do update set order_index = excluded.order_index;
