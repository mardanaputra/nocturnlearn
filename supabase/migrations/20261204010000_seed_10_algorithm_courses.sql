-- ====================================================================
-- NocturnLearn - Data Migration: 10 Mata Kuliah Algoritma Lengkap
-- Menambahkan 10 mata kuliah algoritma (NOC-ALG101 s/d NOC-ALG110)
-- dengan 40 modul lengkap (Modul 1 s/d Modul Akhir), 90 learning items,
-- 60 soal evaluasi pilihan ganda, 240 opsi jawaban, & enrollment siswa.
-- ====================================================================

do $$
declare
  v_teacher_1 uuid;
  v_teacher_2 uuid;
  v_student_rec record;
begin
  select id into v_teacher_1 from public.profiles where email = 'budi@nocturnlearn.id' limit 1;
  if v_teacher_1 is null then
    select id into v_teacher_1 from public.profiles where role in ('teacher', 'admin') order by created_at asc limit 1;
  end if;

  select id into v_teacher_2 from public.profiles where email = 'dewi@nocturnlearn.id' limit 1;
  if v_teacher_2 is null then
    select id into v_teacher_2 from public.profiles where role in ('teacher', 'admin') and id <> v_teacher_1 order by created_at asc limit 1;
  end if;
  if v_teacher_2 is null then v_teacher_2 := v_teacher_1; end if;

  if v_teacher_1 is null then
    raise notice 'Lewati migration seed 10 mata kuliah algoritma karena belum ada akun teacher/admin di public.profiles.';
    return;
  end if;

  -- 1. 10 Mata Kuliah Algoritma
  insert into public.courses (id, teacher_id, code, title, description, status) values
    ('a1000000-0000-4000-8000-000000000001', v_teacher_1, 'NOC-ALG101', 'Pengantar Algoritma & Analisis Kompleksitas (Big-O)', 'Fondasi berpikir algoritmik, notasi asimtotik Big-O/Omega/Theta, relasi rekurensi, serta analisis efisiensi waktu dan ruang.', 'published'),
    ('a1000000-0000-4000-8000-000000000002', v_teacher_1, 'NOC-ALG102', 'Struktur Data Linear: Array, Linked List, Stack & Queue', 'Pengelolaan memori kontigu vs pointer-based, implementasi Linked List, Stack, Queue, Deque, dan aplikasi dunia nyata.', 'published'),
    ('a1000000-0000-4000-8000-000000000003', v_teacher_2, 'NOC-ALG103', 'Algoritma Pencarian & Pengurutan (Searching & Sorting)', 'Menguasai Binary Search dan variasinya, perbandingan sorting O(n²) vs O(n log n), stabilitas sorting, hingga Counting & Radix Sort.', 'published'),
    ('a1000000-0000-4000-8000-000000000004', v_teacher_1, 'NOC-ALG104', 'Rekursi, Backtracking & Pencarian Ruang Solusi', 'Menelusuri pohon keputusan secara sistematis dengan teknik Choose-Explore-Unchoose, pemangkasan cabang (pruning), hingga N-Queens.', 'published'),
    ('a1000000-0000-4000-8000-000000000005', v_teacher_2, 'NOC-ALG105', 'Pohon Biner, Heap & Priority Queue', 'Struktur data hierarkis: Tree Traversal (DFS/BFS), Binary Search Tree, Self-Balancing AVL, Binary Heap, dan Priority Queue.', 'published'),
    ('a1000000-0000-4000-8000-000000000006', v_teacher_1, 'NOC-ALG106', 'Hashing, Hash Table & Struktur Data Probabilistik', 'Desain fungsi hash, resolusi kolisi (Chaining vs Open Addressing), Load Factor, LRU Cache, dan pengenalan Bloom Filter.', 'published'),
    ('a1000000-0000-4000-8000-000000000007', v_teacher_2, 'NOC-ALG107', 'Algoritma Graf Dasar: BFS, DFS & Shortest Path', 'Pemodelan jaringan dengan graf, Adjacency List/Matrix, traversal BFS/DFS, deteksi siklus, Topological Sort, hingga Dijkstra.', 'published'),
    ('a1000000-0000-4000-8000-000000000008', v_teacher_1, 'NOC-ALG108', 'Algoritma Greedy, Divide & Conquer & Minimum Spanning Tree', 'Strategi pemecahan masalah dengan Divide & Conquer, bukti optimalitas Greedy (Activity Selection, Huffman), DSU, Kruskal & Prim.', 'published'),
    ('a1000000-0000-4000-8000-000000000009', v_teacher_1, 'NOC-ALG109', 'Pemrograman Dinamis (Dynamic Programming)', 'Menguasai Memoization (Top-Down) vs Tabulation (Bottom-Up), 1D/2D DP, Coin Change, 0/1 Knapsack, LCS, dan optimasi memori.', 'published'),
    ('a1000000-0000-4000-8000-000000000010', v_teacher_2, 'NOC-ALG110', 'Algoritma String, Trie & Pemrosesan Teks', 'Pencocokan pola string tingkat lanjut: KMP (Prefix Function), Rabin-Karp (Rolling Hash), Trie (Prefix Tree), dan mesin autocomplete.', 'published')
  on conflict (code) do nothing;

  -- 2. 40 Modul Lengkap (4 Modul per Mata Kuliah)
  insert into public.course_sections (id, course_id, title, position) values
    ('b2000000-0000-4000-8000-000000000011', 'a1000000-0000-4000-8000-000000000001', 'Modul 1: Fondasi Berpikir Komputasional & Pseudocode', 1),
    ('b2000000-0000-4000-8000-000000000012', 'a1000000-0000-4000-8000-000000000001', 'Modul 2: Analisis Asimtotik (Big-O, Omega, Theta)', 2),
    ('b2000000-0000-4000-8000-000000000013', 'a1000000-0000-4000-8000-000000000001', 'Modul 3: Rekursi & Master Theorem', 3),
    ('b2000000-0000-4000-8000-000000000014', 'a1000000-0000-4000-8000-000000000001', 'Modul 4: Evaluasi Akhir & Studi Kasus Profiling Kode', 4),
    ('b2000000-0000-4000-8000-000000000021', 'a1000000-0000-4000-8000-000000000002', 'Modul 1: Dynamic Array & Manajemen Memori Kontigu', 1),
    ('b2000000-0000-4000-8000-000000000022', 'a1000000-0000-4000-8000-000000000002', 'Modul 2: Singly, Doubly & Circular Linked List', 2),
    ('b2000000-0000-4000-8000-000000000023', 'a1000000-0000-4000-8000-000000000002', 'Modul 3: Stack, Queue, Deque & Aplikasi Ekspresi', 3),
    ('b2000000-0000-4000-8000-000000000024', 'a1000000-0000-4000-8000-000000000002', 'Modul 4: Proyek Akhir Simulator Antrian & Evaluasi Modul', 4),
    ('b2000000-0000-4000-8000-000000000031', 'a1000000-0000-4000-8000-000000000003', 'Modul 1: Linear Search, Binary Search & Search Space', 1),
    ('b2000000-0000-4000-8000-000000000032', 'a1000000-0000-4000-8000-000000000003', 'Modul 2: Sorting Dasar (Bubble, Selection & Insertion Sort)', 2),
    ('b2000000-0000-4000-8000-000000000033', 'a1000000-0000-4000-8000-000000000003', 'Modul 3: Divide & Conquer Sorting (Merge Sort & Quick Sort)', 3),
    ('b2000000-0000-4000-8000-000000000034', 'a1000000-0000-4000-8000-000000000003', 'Modul 4: Non-Comparison Sorting & Benchmark Akhir', 4),
    ('b2000000-0000-4000-8000-000000000041', 'a1000000-0000-4000-8000-000000000004', 'Modul 1: Anatomi Rekursi & Call Stack Tracing', 1),
    ('b2000000-0000-4000-8000-000000000042', 'a1000000-0000-4000-8000-000000000004', 'Modul 2: Pola Backtracking (Permutasi, Kombinasi & Subset)', 2),
    ('b2000000-0000-4000-8000-000000000043', 'a1000000-0000-4000-8000-000000000004', 'Modul 3: Masalah Klasik (N-Queens & Sudoku Solver)', 3),
    ('b2000000-0000-4000-8000-000000000044', 'a1000000-0000-4000-8000-000000000004', 'Modul 4: Proyek Maze Solver & Evaluasi Akhir Modul', 4),
    ('b2000000-0000-4000-8000-000000000051', 'a1000000-0000-4000-8000-000000000005', 'Modul 1: Representasi Tree & Traversal (DFS & BFS)', 1),
    ('b2000000-0000-4000-8000-000000000052', 'a1000000-0000-4000-8000-000000000005', 'Modul 2: Binary Search Tree (BST) & AVL Tree', 2),
    ('b2000000-0000-4000-8000-000000000053', 'a1000000-0000-4000-8000-000000000005', 'Modul 3: Binary Heap, Heapify & Priority Queue', 3),
    ('b2000000-0000-4000-8000-000000000054', 'a1000000-0000-4000-8000-000000000005', 'Modul 4: Proyek Penjadwal Tugas Berbasis Heap & Evaluasi Akhir', 4),
    ('b2000000-0000-4000-8000-000000000061', 'a1000000-0000-4000-8000-000000000006', 'Modul 1: Fungsi Hash & Prinsip Distribusi Seragam', 1),
    ('b2000000-0000-4000-8000-000000000062', 'a1000000-0000-4000-8000-000000000006', 'Modul 2: Penanganan Kolisi (Chaining vs Open Addressing)', 2),
    ('b2000000-0000-4000-8000-000000000063', 'a1000000-0000-4000-8000-000000000006', 'Modul 3: Rehashing, Load Factor & Pola LRU Cache', 3),
    ('b2000000-0000-4000-8000-000000000064', 'a1000000-0000-4000-8000-000000000006', 'Modul 4: Proyek Mini Key-Value Store & Evaluasi Akhir', 4),
    ('b2000000-0000-4000-8000-000000000071', 'a1000000-0000-4000-8000-000000000007', 'Modul 1: Representasi Graf & Topologi Jaringan', 1),
    ('b2000000-0000-4000-8000-000000000072', 'a1000000-0000-4000-8000-000000000007', 'Modul 2: Breadth-First Search (BFS) & Depth-First Search (DFS)', 2),
    ('b2000000-0000-4000-8000-000000000073', 'a1000000-0000-4000-8000-000000000007', 'Modul 3: Algoritma Jalur Terpendek (Dijkstra & Bellman-Ford)', 3),
    ('b2000000-0000-4000-8000-000000000074', 'a1000000-0000-4000-8000-000000000007', 'Modul 4: Proyek Navigasi Rute Kota & Evaluasi Akhir', 4),
    ('b2000000-0000-4000-8000-000000000081', 'a1000000-0000-4000-8000-000000000008', 'Modul 1: Paradigma Divide & Conquer', 1),
    ('b2000000-0000-4000-8000-000000000082', 'a1000000-0000-4000-8000-000000000008', 'Modul 2: Prinsip Greedy Choice (Interval & Huffman Coding)', 2),
    ('b2000000-0000-4000-8000-000000000083', 'a1000000-0000-4000-8000-000000000008', 'Modul 3: Disjoint Set Union (DSU) & Minimum Spanning Tree', 3),
    ('b2000000-0000-4000-8000-000000000084', 'a1000000-0000-4000-8000-000000000008', 'Modul 4: Proyek Optimasi Jaringan Fiber & Evaluasi Akhir', 4),
    ('b2000000-0000-4000-8000-000000000091', 'a1000000-0000-4000-8000-000000000009', 'Modul 1: Overlapping Subproblems (Memoization vs Tabulation)', 1),
    ('b2000000-0000-4000-8000-000000000092', 'a1000000-0000-4000-8000-000000000009', 'Modul 2: 1D & 2D DP (Coin Change & Grid Paths)', 2),
    ('b2000000-0000-4000-8000-000000000093', 'a1000000-0000-4000-8000-000000000009', 'Modul 3: Knapsack & Longest Common Subsequence (LCS)', 3),
    ('b2000000-0000-4000-8000-000000000094', 'a1000000-0000-4000-8000-000000000009', 'Modul 4: Proyek Optimasi Anggaran & Evaluasi Akhir DP', 4),
    ('b2000000-0000-4000-8000-000000000101', 'a1000000-0000-4000-8000-000000000010', 'Modul 1: Pencocokan Pola Dasar & Algoritma KMP', 1),
    ('b2000000-0000-4000-8000-000000000102', 'a1000000-0000-4000-8000-000000000010', 'Modul 2: Rolling Hash (Rabin-Karp) & Kemiripan Teks', 2),
    ('b2000000-0000-4000-8000-000000000103', 'a1000000-0000-4000-8000-000000000010', 'Modul 3: Struktur Data Trie (Prefix Tree) & Autocomplete', 3),
    ('b2000000-0000-4000-8000-000000000104', 'a1000000-0000-4000-8000-000000000010', 'Modul 4: Proyek Mesin Autocomplete & Evaluasi Akhir', 4)
  on conflict (id) do nothing;

  -- 3. 90 Learning Items (Materi, Aktivitas, Project, Evaluasi)
  insert into public.learning_items (id, section_id, course_id, type, title, description, content, due_at, max_score, duration_minutes, status, position) values
    ('c3000000-0000-4000-8000-000000000111', 'b2000000-0000-4000-8000-000000000011', 'a1000000-0000-4000-8000-000000000001', 'material', 'Konsep Algoritma, Invariant & Penulisan Pseudocode', 'Memahami sifat dasar algoritma (finiteness, definiteness, input/output, effectiveness) dan cara membuktikan kebenaran dengan loop invariant.', '## Ringkasan Modul 1

Algoritma adalah urutan langkah terdefinisi untuk menyelesaikan masalah komputasi secara pasti.

### Tiga Pilar Evaluasi Algoritma:
1. **Correctness (Kebenaran):** Dibuktikan menggunakan *Loop Invariant* (Initialization, Maintenance, Termination).
2. **Time Efficiency:** Jumlah operasi elementer sebagai fungsi dari ukuran input *n*.
3. **Space Efficiency:** Tambahan memori (*auxiliary space*) yang dibutuhkan selama eksekusi.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000112', 'b2000000-0000-4000-8000-000000000011', 'a1000000-0000-4000-8000-000000000001', 'activity', 'Tugas 1: Merancang Pseudocode & Loop Invariant', 'Tuliskan pseudocode algoritma pencarian nilai maksimum kedua dalam array serta buktikan loop invariant-nya.', '### Instruksi Tugas:
1. Rancang pseudocode untuk mencari nilai terbesar kedua pada array bilangan bulat.
2. Tangani kasus khusus (array kosong, 1 elemen, atau seluruh elemen bernilai sama).
3. Jelaskan kondisi Initialization, Maintenance, dan Termination.', now() + interval '19 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000121', 'b2000000-0000-4000-8000-000000000012', 'a1000000-0000-4000-8000-000000000001', 'material', 'Memahami Pertumbuhan Fungsi: O(1), O(log n), O(n), O(n log n), O(n²)', 'Membandingkan laju pertumbuhan fungsi untuk input berskala besar dan menyederhanakan konstanta.', '## Ringkasan Modul 2

Notasi asimtotik mengukur perilaku algoritma saat ukuran input $n \to \infty$.

- **Big-O ($O$):** Batas atas (*upper bound* / skenario terburuk).
- **Big-Omega ($\Omega$):** Batas bawah (*lower bound*).
- **Big-Theta ($\Theta$):** Batas ketat (*tight bound*).

Contoh umum: akses indeks array adalah $O(1)$, binary search adalah $O(\log n)$, dan nested loop dua tingkat adalah $O(n^2)$.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000122', 'b2000000-0000-4000-8000-000000000012', 'a1000000-0000-4000-8000-000000000001', 'assessment', 'Kuis Modul 2: Evaluasi Notasi Asimtotik', 'Uji pemahaman membaca kompleksitas waktu dan ruang dari potongan kode.', 'Pilih satu jawaban terbaik untuk setiap pertanyaan. Nilai dihitung otomatis.', now() + interval '21 days', 30, 15, 'published', 2),
    ('c3000000-0000-4000-8000-000000000131', 'b2000000-0000-4000-8000-000000000013', 'a1000000-0000-4000-8000-000000000001', 'material', 'Menghitung Kompleksitas Fungsi Rekursif dengan Pohon Rekursi & Master Theorem', 'Mengubah kode rekursif menjadi persamaan rekurensi T(n) = aT(n/b) + f(n) dan menyelesaikannya.', '## Ringkasan Modul 3

Fungsi rekursif memanggil dirinya sendiri dengan ukuran masalah yang lebih kecil hingga mencapai *base case*.

### Master Theorem:
Untuk $T(n) = aT(n/b) + f(n)$ dengan $a \ge 1, b > 1$:
1. Jika $f(n)$ tumbuh lebih lambat dari $n^{\log_b a}$, maka $T(n) = \Theta(n^{\log_b a})$.
2. Jika seimbang, maka $T(n) = \Theta(n^{\log_b a} \log n)$.
3. Jika $f(n)$ lebih dominan, maka $T(n) = \Theta(f(n))$.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000132', 'b2000000-0000-4000-8000-000000000013', 'a1000000-0000-4000-8000-000000000001', 'activity', 'Tugas 2: Analisis Persamaan Rekurensi', 'Selesaikan 4 persamaan rekurensi menggunakan metode Recursion Tree dan Master Theorem.', '### Instruksi Tugas:
Hitung kompleksitas asimtotik dari:
1. $T(n) = 2T(n/2) + n$
2. $T(n) = T(n/2) + 1$
3. $T(n) = 4T(n/2) + n$
4. $T(n) = T(n-1) + n$', now() + interval '29 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000141', 'b2000000-0000-4000-8000-000000000014', 'a1000000-0000-4000-8000-000000000001', 'material', 'Optimasi Nyata: Mengubah Solusi O(n²) Menjadi O(n log n) atau O(n)', 'Studi kasus teknik Two Sum, Prefix Sum, dan pengukuran waktu eksekusi empiris.', '## Ringkasan Modul Akhir

Analisis teoretis harus divalidasi dengan *benchmarking* empiris.

- Gunakan **Prefix Sum** untuk menjawab query jumlah rentang dalam $O(1)$ setelah pra-komputasi $O(n)$.
- Gunakan **Hash Map** untuk menurunkan pencarian pasangan (*Two Sum*) dari $O(n^2)$ menjadi $O(n)$.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000142', 'b2000000-0000-4000-8000-000000000014', 'a1000000-0000-4000-8000-000000000001', 'project', 'Proyek Akhir: Benchmark & Refactoring Algoritma Kompleksitas Tinggi', 'Optimalkan 3 skrip algoritma lambat O(n²) menjadi O(n) atau O(n log n) lengkap dengan grafik benchmark.', '### Spesifikasi Proyek Akhir:
1. Pilih 3 masalah (Two Sum, Range Sum Query, Duplicate Detection).
2. Implementasikan versi naive O(n²) dan versi optimal.
3. Ukur waktu eksekusi untuk n = 1.000, 10.000, dan 50.000 data, lalu susun laporan PDF.', now() + interval '30 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000143', 'b2000000-0000-4000-8000-000000000014', 'a1000000-0000-4000-8000-000000000001', 'assessment', 'Evaluasi Akhir: Ujian Komprehensif Analisis Algoritma', 'Evaluasi penutup untuk menuntaskan seluruh materi Pengantar Algoritma & Big-O.', 'Pilih satu jawaban terbaik untuk setiap pertanyaan. Nilai dihitung otomatis.', now() + interval '35 days', 30, 25, 'published', 3),
    ('c3000000-0000-4000-8000-000000000211', 'b2000000-0000-4000-8000-000000000021', 'a1000000-0000-4000-8000-000000000002', 'material', 'Cara Kerja Array Statis, Dynamic Array & Amortized O(1)', 'Memahami alokasi blok memori berurutan, cache locality, dan strategi doubling capacity.', '## Ringkasan Modul 1

Array menyimpan elemen pada alamat memori berurutan sehingga akses indeks acak berjalan dalam $O(1)$.

### Dynamic Array:
Saat kapasitas penuh, array baru berukuran $2 \times$ dialokasikan dan elemen lama disalin. Meski penyalinan memakan $O(n)$, secara rata-rata teramortisasi (*amortized analysis*), operasi `push` tetap bernilai $O(1)$.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000212', 'b2000000-0000-4000-8000-000000000021', 'a1000000-0000-4000-8000-000000000002', 'activity', 'Tugas 1: Implementasi Custom DynamicArray & Two Pointers', 'Implementasikan kelas DynamicArray dengan auto-resize dan selesaikan masalah penghapusan duplikat in-place.', '### Instruksi Tugas:
1. Buat class DynamicArray dengan metode `push`, `pop`, `get`, `resize`.
2. Terapkan teknik Two Pointers untuk memindahkan seluruh angka nol ke akhir array tanpa array tambahan.', now() + interval '19 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000221', 'b2000000-0000-4000-8000-000000000022', 'a1000000-0000-4000-8000-000000000002', 'material', 'Manipulasi Pointer Node: Penyisipan, Penghapusan & Deteksi Siklus', 'Membandingkan Linked List dan Array serta menerapkan algoritma Floyd''s Tortoise and Hare.', '## Ringkasan Modul 2

Linked List terdiri atas node yang menyimpan data dan pointer `next` (serta `prev` pada Doubly Linked List).

- **Keunggulan:** Sisip/hapus di kepala (*head*) atau dengan referensi node berjalan dalam $O(1)$.
- **Kelemahan:** Tidak mendukung random access ($O(n)$ untuk pencarian indeks) dan butuh memori ekstra untuk pointer.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000222', 'b2000000-0000-4000-8000-000000000022', 'a1000000-0000-4000-8000-000000000002', 'assessment', 'Kuis Modul 2: Evaluasi Pointer & Linked List', 'Uji pemahaman operasi dasar serta kompleksitas Singly & Doubly Linked List.', 'Pilih satu jawaban terbaik untuk setiap pertanyaan. Nilai dihitung otomatis.', now() + interval '21 days', 30, 15, 'published', 2),
    ('c3000000-0000-4000-8000-000000000231', 'b2000000-0000-4000-8000-000000000023', 'a1000000-0000-4000-8000-000000000002', 'material', 'Prinsip LIFO vs FIFO, Monotonic Stack & Evaluasi Ekspresi Postfix', 'Menerapkan Stack untuk validasi tanda kurung serta Queue/Deque untuk sliding window.', '## Ringkasan Modul 3

- **Stack (LIFO):** Operasi `push`, `pop`, `peek` semuanya $O(1)$. Dipakai untuk undo/redo, call stack, dan evaluasi ekspresi Reverse Polish Notation (Postfix).
- **Queue (FIFO):** Operasi `enqueue`, `dequeue` dalam $O(1)$ menggunakan circular buffer atau linked list.
- **Deque:** Double-ended queue untuk mendukung `Sliding Window Maximum` dalam $O(n)$.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000232', 'b2000000-0000-4000-8000-000000000023', 'a1000000-0000-4000-8000-000000000002', 'activity', 'Tugas 2: Kalkulator Ekspresi Infix ke Postfix dengan Stack', 'Bangun parser yang mengubah ekspresi matematika Infix menjadi Postfix dan menghitung hasilnya.', '### Instruksi Tugas:
1. Implementasikan Shunting Yard Algorithm sederhana menggunakan Stack.
2. Validasi keseimbangan tanda kurung `()`, `[]`, `{}` sebelum evaluasi.', now() + interval '29 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000241', 'b2000000-0000-4000-8000-000000000024', 'a1000000-0000-4000-8000-000000000002', 'material', 'Integrasi Struktur Linear pada Sistem Antrian & Browser History', 'Studi kasus memilih antara Circular Queue, Doubly Linked List, dan Stack pada aplikasi nyata.', '## Ringkasan Modul Akhir

Pemilihan struktur data linear menentukan performa aplikasi:
- **Browser History (Back/Forward):** Doubly Linked List atau Dua Stack.
- **Task Buffer / Printer Spooler:** Circular Queue berbasis array.
- **Text Editor Undo/Redo:** Stack terikat kapasitas.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000242', 'b2000000-0000-4000-8000-000000000024', 'a1000000-0000-4000-8000-000000000002', 'project', 'Proyek Akhir: Simulator Manajemen Antrian Layanan & Undo-Redo', 'Bangun modul simulator antrian loket (Circular Queue) dan riwayat aksi petugas (Stack) dengan laporan statistik.', '### Spesifikasi Proyek Akhir:
1. Implementasikan Circular Queue berkapasitas tetap tanpa library array built-in.
2. Tambahkan fitur riwayat aksi (Undo/Redo) menggunakan dua Stack.
3. Sertakan skenario pengujian 20 operasi campuran.', now() + interval '30 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000243', 'b2000000-0000-4000-8000-000000000024', 'a1000000-0000-4000-8000-000000000002', 'assessment', 'Evaluasi Akhir: Struktur Data Linear', 'Ujian akhir untuk mengukur penguasaan Array, Linked List, Stack, dan Queue.', 'Pilih satu jawaban terbaik untuk setiap pertanyaan. Nilai dihitung otomatis.', now() + interval '35 days', 30, 25, 'published', 3),
    ('c3000000-0000-4000-8000-000000000311', 'b2000000-0000-4000-8000-000000000031', 'a1000000-0000-4000-8000-000000000003', 'material', 'Binary Search pada Array Terurut & Binary Search on Answer', 'Menguasai variasi Lower Bound, Upper Bound, dan pencarian pada Rotated Sorted Array.', '## Ringkasan Modul 1

**Binary Search** memangkas ruang pencarian menjadi separuh tiap langkah sehingga berjalan dalam $O(\log n)$.

### Variasi Penting:
- **Lower Bound:** Indeks pertama di mana `arr[i] >= target`.
- **Upper Bound:** Indeks pertama di mana `arr[i] > target`.
- **Binary Search on Answer:** Mencari nilai optimal ketika fungsi kelayakan bersifat monotonik.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000312', 'b2000000-0000-4000-8000-000000000031', 'a1000000-0000-4000-8000-000000000003', 'activity', 'Tugas 1: Implementasi Lower/Upper Bound & Rotated Array Search', 'Tulis fungsi Binary Search tanpa bug integer overflow mid dan terapkan pada array terotasi.', '### Instruksi Tugas:
1. Implementasikan `lowerBound` dan `upperBound` untuk menghitung frekuensi kemunculan target dalam $O(\log n)$.
2. Selesaikan pencarian elemen pada array terurut yang diputar (Rotated Sorted Array).', now() + interval '19 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000321', 'b2000000-0000-4000-8000-000000000032', 'a1000000-0000-4000-8000-000000000003', 'material', 'Anatomi Sorting Kuadratik, Konsep In-Place & Stability', 'Memahami kapan Insertion Sort justru sangat efisien (data hampir terurut atau ukuran kecil).', '## Ringkasan Modul 2

- **Bubble Sort:** Menukar elemen bersebelahan; $O(n^2)$.
- **Selection Sort:** Memilih elemen terkecil di tiap iterasi; tidak stabil, minim penulisan memori.
- **Insertion Sort:** Menyisipkan elemen ke bagian terurut; **stabil** dan berjalan dalam $O(n)$ ketika array hampir terurut (*nearly sorted*).', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000322', 'b2000000-0000-4000-8000-000000000032', 'a1000000-0000-4000-8000-000000000003', 'assessment', 'Kuis Modul 2: Evaluasi Searching & Sorting Dasar', 'Uji pemahaman mengenai Binary Search serta sifat algoritma sorting O(n²).', 'Pilih satu jawaban terbaik untuk setiap pertanyaan. Nilai dihitung otomatis.', now() + interval '21 days', 30, 15, 'published', 2),
    ('c3000000-0000-4000-8000-000000000331', 'b2000000-0000-4000-8000-000000000033', 'a1000000-0000-4000-8000-000000000003', 'material', 'Mekanisme Partitioning Quick Sort & Penggabungan Merge Sort', 'Analisis perbandingan kasus rata-rata vs terburuk serta peran Randomized Pivot.', '## Ringkasan Modul 3

- **Merge Sort:** Membagi dua array lalu menggabungkan (*merge*). Selalu $O(n \log n)$, stabil, namun butuh ruang ekstra $O(n)$.
- **Quick Sort:** Memilih *pivot* dan mempartisi array (*Lomuto/Hoare*). Rata-rata $O(n \log n)$ in-place, namun terburuk $O(n^2)$ jika pivot selalu ekstrem (dimitigasi dengan *randomized pivot*).', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000332', 'b2000000-0000-4000-8000-000000000033', 'a1000000-0000-4000-8000-000000000003', 'activity', 'Tugas 2: Implementasi Merge Sort & Counting Inversions', 'Implementasikan Merge Sort dan modifikasi fase merge untuk menghitung jumlah inversi pada array.', '### Instruksi Tugas:
1. Implementasikan Merge Sort secara bersih.
2. Tambahkan penghitung jumlah pasangan `(i, j)` di mana `i < j` namun `arr[i] > arr[j]` dalam waktu $O(n \log n)$.', now() + interval '29 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000341', 'b2000000-0000-4000-8000-000000000034', 'a1000000-0000-4000-8000-000000000003', 'material', 'Menembus Batas O(n log n): Counting Sort, Radix Sort & Bucket Sort', 'Memahami batas bawah sorting berbasis perbandingan Ω(n log n) dan kapan sorting linear dapat dipakai.', '## Ringkasan Modul Akhir

Algoritma berbasis perbandingan memiliki batas bawah teoretis $\Omega(n \log n)$.

Untuk data berjenis bilangan bulat dalam rentang kecil $k$, **Counting Sort** dan **Radix Sort** bekerja tanpa membandingkan dua elemen secara langsung sehingga mencapai $O(n + k)$ atau $O(d(n + b))$.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000342', 'b2000000-0000-4000-8000-000000000034', 'a1000000-0000-4000-8000-000000000003', 'project', 'Proyek Akhir: Suite Benchmark 6 Algoritma Sorting pada Dataset Nyata', 'Bandingkan performa Insertion, Merge, Quick, dan Radix Sort pada dataset acak, terurut, dan terbalik.', '### Spesifikasi Proyek Akhir:
1. Implementasikan minimal 4 algoritma sorting berbeda.
2. Uji pada 3 distribusi dataset (random, sorted, reverse-sorted) untuk n = 10.000.
3. Buat tabel analisis waktu dan rekomendasi penggunaan.', now() + interval '30 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000343', 'b2000000-0000-4000-8000-000000000034', 'a1000000-0000-4000-8000-000000000003', 'assessment', 'Evaluasi Akhir: Searching & Sorting', 'Ujian akhir untuk menutup seluruh modul Pencarian & Pengurutan.', 'Pilih satu jawaban terbaik untuk setiap pertanyaan. Nilai dihitung otomatis.', now() + interval '35 days', 30, 25, 'published', 3),
    ('c3000000-0000-4000-8000-000000000411', 'b2000000-0000-4000-8000-000000000041', 'a1000000-0000-4000-8000-000000000004', 'material', 'Base Case, Recursive Case, Tail Recursion & Pohon Panggilan', 'Memvisualisasikan alur tumpukan eksekusi fungsi rekursif dan menghindari Stack Overflow.', '## Ringkasan Modul 1

Setiap fungsi rekursif wajib memiliki:
1. **Base Case:** Kondisi berhenti yang tidak memanggil dirinya lagi.
2. **Recursive Case:** Pemanggilan diri sendiri menuju *base case*.

Menggambar *Recursion Tree* membantu memahami jumlah total panggilan dan kedalaman memori stack.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000412', 'b2000000-0000-4000-8000-000000000041', 'a1000000-0000-4000-8000-000000000004', 'activity', 'Tugas 1: Latihan Rekursi Dasar & Tower of Hanoi', 'Implementasikan solusi rekursif untuk Tower of Hanoi dan pembalikan string tanpa perulangan eksplisit.', '### Instruksi Tugas:
1. Buat fungsi `hanoi(n, from, to, aux)` yang mencetak langkah pemindahan cakram.
2. Hitung dan verifikasi bahwa jumlah langkah untuk $n$ cakram adalah $2^n - 1$.', now() + interval '19 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000421', 'b2000000-0000-4000-8000-000000000042', 'a1000000-0000-4000-8000-000000000004', 'material', 'Template Choose-Explore-Unchoose dalam Eksplorasi Ruang Solusi', 'Membangkitkan seluruh himpunan bagian (Power Set), permutasi unik, dan kombinasi berjumlah target.', '## Ringkasan Modul 2

Backtracking adalah teknik pencarian sistematis yang membangun kandidat solusi secara bertahap dan langsung membatalkan (*backtrack*) jalur yang tidak memenuhi syarat.

### Pola Inti:
1. **Choose:** Pilih satu kandidat keputusan.
2. **Explore:** Rekursi ke langkah berikutnya.
3. **Unchoose:** Kembalikan state seperti semula sebelum mencoba cabang lain.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000422', 'b2000000-0000-4000-8000-000000000042', 'a1000000-0000-4000-8000-000000000004', 'assessment', 'Kuis Modul 2: Pola Rekursi & Backtracking', 'Uji pemahaman mengenai pohon keputusan, permutasi, dan subset.', 'Pilih satu jawaban terbaik untuk setiap pertanyaan. Nilai dihitung otomatis.', now() + interval '21 days', 30, 15, 'published', 2),
    ('c3000000-0000-4000-8000-000000000431', 'b2000000-0000-4000-8000-000000000043', 'a1000000-0000-4000-8000-000000000004', 'material', 'Teknik Pruning (Pemangkasan Cabang) untuk Mempercepat Backtracking', 'Menggunakan set/array boolean untuk memeriksa validitas baris, kolom, dan diagonal dalam O(1).', '## Ringkasan Modul 3

Tanpa pemangkasan (*pruning*), pencarian kombinatorial mudah meledak.

Pada **N-Queens**, kita menempatkan ratu baris demi baris dan langsung menolak posisi yang bentrok secara kolom maupun diagonal (`row - col` dan `row + col`). Validasi $O(1)$ memangkas jutaan cabang invalid sejak dini.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000432', 'b2000000-0000-4000-8000-000000000043', 'a1000000-0000-4000-8000-000000000004', 'activity', 'Tugas 2: Implementasi N-Queens & Word Search Grid', 'Selesaikan masalah N-Queens untuk N=4 hingga N=8 serta pencarian kata dalam grid 2D.', '### Instruksi Tugas:
1. Implementasikan solver N-Queens yang mengembalikan seluruh konfigurasi papan valid.
2. Buat fungsi `exist(board, word)` untuk mencari kata pada matriks karakter 2D.', now() + interval '29 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000441', 'b2000000-0000-4000-8000-000000000044', 'a1000000-0000-4000-8000-000000000004', 'material', 'Pencarian Jalur pada Labirin & Optimasi Constraint Propagation', 'Menerapkan backtracking untuk mencari semua rute valid dari titik awal ke tujuan serta menandai sel terlewati.', '## Ringkasan Modul Akhir

Backtracking sangat kuat untuk persoalan *Constraint Satisfaction Problems* (CSP) seperti penjadwalan, pewarnaan graf, teka-teki logika, dan eksplorasi labirin dengan rintangan.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000442', 'b2000000-0000-4000-8000-000000000044', 'a1000000-0000-4000-8000-000000000004', 'project', 'Proyek Akhir: Interactive Sudoku & Maze Pathfinding Solver', 'Bangun program solver Sudoku 9x9 atau pencari rute labirin lengkap dengan pelacakan jumlah langkah backtrack.', '### Spesifikasi Proyek Akhir:
1. Implementasikan solver Sudoku 9x9 dengan pruning baris, kolom, dan kotak 3x3.
2. Tampilkan jumlah langkah rekursif sebelum vs sesudah optimasi urutan sel.', now() + interval '30 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000443', 'b2000000-0000-4000-8000-000000000044', 'a1000000-0000-4000-8000-000000000004', 'assessment', 'Evaluasi Akhir: Rekursi & Backtracking', 'Ujian akhir untuk menutup mata kuliah Rekursi & Backtracking.', 'Pilih satu jawaban terbaik untuk setiap pertanyaan. Nilai dihitung otomatis.', now() + interval '35 days', 30, 25, 'published', 3),
    ('c3000000-0000-4000-8000-000000000511', 'b2000000-0000-4000-8000-000000000051', 'a1000000-0000-4000-8000-000000000005', 'material', 'Pre-Order, In-Order, Post-Order & Level-Order Traversal', 'Memahami terminologi root, leaf, height, depth, dan penelusuran pohon secara rekursif maupun iteratif.', '## Ringkasan Modul 1

Pohon (*Tree*) adalah graf asiklik terhubung berakar.

### Empat Traversal Utama:
- **Pre-Order (Root-Left-Right):** Cocok untuk serialisasi struktur pohon.
- **In-Order (Left-Root-Right):** Menghasilkan urutan terurut menaik pada BST.
- **Post-Order (Left-Right-Root):** Cocok untuk menghapus pohon atau menghitung ukuran direktori.
- **Level-Order (BFS dengan Queue):** Menelusuri pohon lapis demi lapis.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000512', 'b2000000-0000-4000-8000-000000000051', 'a1000000-0000-4000-8000-000000000005', 'activity', 'Tugas 1: Implementasi Tinggi Pohon & Level-Order Traversal', 'Implementasikan fungsi menghitung kedalaman maksimum, diameter pohon, dan pencetakan per level.', '### Instruksi Tugas:
1. Buat struktur `TreeNode`.
2. Implementasikan `maxDepth(root)` dan `levelOrder(root)` yang mengembalikan array 2D tiap level.', now() + interval '19 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000521', 'b2000000-0000-4000-8000-000000000052', 'a1000000-0000-4000-8000-000000000005', 'material', 'Operasi Pencarian, Penyisipan, Penghapusan & Rotasi Penyeimbang', 'Menjaga tinggi pohon tetap O(log n) melalui operasi Left/Right Rotation.', '## Ringkasan Modul 2

Pada BST, operasi `search`, `insert`, dan `delete` berjalan dalam $O(h)$ di mana $h$ adalah tinggi pohon.

Jika data masuk secara terurut, $h = n$ (degenerate tree). **AVL Tree** mencegah hal ini dengan menjaga *balance factor* $\in \{-1, 0, 1\}$ melalui rotasi LL, RR, LR, dan RL sehingga $h = O(\log n)$ selalu terjamin.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000522', 'b2000000-0000-4000-8000-000000000052', 'a1000000-0000-4000-8000-000000000005', 'assessment', 'Kuis Modul 2: Pohon Biner & BST', 'Uji pemahaman traversal pohon serta properti Binary Search Tree.', 'Pilih satu jawaban terbaik untuk setiap pertanyaan. Nilai dihitung otomatis.', now() + interval '21 days', 30, 15, 'published', 2),
    ('c3000000-0000-4000-8000-000000000531', 'b2000000-0000-4000-8000-000000000053', 'a1000000-0000-4000-8000-000000000005', 'material', 'Representasi Array Complete Binary Tree, Sift-Up & Sift-Down', 'Membangun Min-Heap dan Max-Heap dalam array serta memahami Heapify O(n).', '## Ringkasan Modul 3

Binary Heap adalah *Complete Binary Tree* yang disimpan dalam array:
- Parent indeks `i`: `(i - 1) / 2`
- Anak kiri: `2i + 1`, anak kanan: `2i + 2`

**Priority Queue** berbasis Min-Heap memungkinkan pengambilan elemen prioritas tertinggi dalam $O(1)$, serta `insert` dan `extractMin` dalam $O(\log n)$.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000532', 'b2000000-0000-4000-8000-000000000053', 'a1000000-0000-4000-8000-000000000005', 'activity', 'Tugas 2: Implementasi MinHeap & Masalah K-Largest Elements', 'Bangun class MinHeap dari nol dan gunakan untuk menemukan K elemen terbesar dari aliran data.', '### Instruksi Tugas:
1. Implementasikan `insert`, `extractMin`, `siftUp`, dan `siftDown`.
2. Selesaikan masalah *Top K Frequent Elements* atau *K-th Largest Element*.', now() + interval '29 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000541', 'b2000000-0000-4000-8000-000000000054', 'a1000000-0000-4000-8000-000000000005', 'material', 'Aplikasi Priority Queue: Task Scheduler, Merge K Sorted Lists & Heap Sort', 'Menyatukan konsep Tree dan Heap untuk membangun sistem antrian prioritas.', '## Ringkasan Modul Akhir

Priority Queue menjadi tulang punggung penjadwal sistem operasi, algoritma Dijkstra, Huffman Coding, dan penggabungan K daftar terurut (*Merge K Sorted Lists*) dalam $O(N \log K)$.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000542', 'b2000000-0000-4000-8000-000000000054', 'a1000000-0000-4000-8000-000000000005', 'project', 'Proyek Akhir: Sistem Penjadwal Antrian Prioritas & Median Stream', 'Bangun aplikasi scheduler tugas berbasis prioritas dan pelacak median dinamis menggunakan dua Heap (Min-Heap + Max-Heap).', '### Spesifikasi Proyek Akhir:
1. Implementasikan `MedianFinder` dengan kompleksitas `addNum` $O(\log n)$ dan `findMedian` $O(1)$.
2. Buat simulasi penjadwalan proses CPU berbasis prioritas dengan aging sederhana.', now() + interval '30 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000543', 'b2000000-0000-4000-8000-000000000054', 'a1000000-0000-4000-8000-000000000005', 'assessment', 'Evaluasi Akhir: Pohon Biner, Heap & Priority Queue', 'Ujian akhir untuk seluruh materi Tree, BST, dan Heap.', 'Pilih satu jawaban terbaik untuk setiap pertanyaan. Nilai dihitung otomatis.', now() + interval '35 days', 30, 25, 'published', 3),
    ('c3000000-0000-4000-8000-000000000611', 'b2000000-0000-4000-8000-000000000061', 'a1000000-0000-4000-8000-000000000006', 'material', 'Memetakan Kunci ke Indeks Bucket & Polynomial Rolling Hash', 'Memahami sifat fungsi hash yang baik (deterministik, cepat, distribusi merata) untuk string dan integer.', '## Ringkasan Modul 1

Hash Table memungkinkan operasi lookup, insert, dan delete rata-rata dalam $O(1)$.

### Prinsip Fungsi Hash:
1. **Deterministik:** Kunci yang sama selalu menghasilkan nilai hash yang sama.
2. **Uniformity:** Menyebar kunci secara merata ke seluruh $M$ bucket untuk meminimalkan *collision*.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000612', 'b2000000-0000-4000-8000-000000000061', 'a1000000-0000-4000-8000-000000000006', 'activity', 'Tugas 1: Implementasi Fungsi Hash String & Deteksi Anagram', 'Buat fungsi hash polinomial untuk string dan kelompokkan daftar kata menjadi grup anagram.', '### Instruksi Tugas:
1. Tulis fungsi hash polinomial dengan basis prima (misal 31 atau 53) dan modulo bilangan prima.
2. Uji distribusi hash terhadap 100 kata unik dan selesaikan masalah *Group Anagrams*.', now() + interval '19 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000621', 'b2000000-0000-4000-8000-000000000062', 'a1000000-0000-4000-8000-000000000006', 'material', 'Separate Chaining, Linear Probing, Quadratic Probing & Double Hashing', 'Menganalisis apa yang terjadi ketika dua kunci berbeda memetakan ke indeks bucket yang sama.', '## Ringkasan Modul 2

Menurut *Pigeonhole Principle*, kolisi tidak dapat dihindari sepenuhnya.

- **Separate Chaining:** Setiap bucket menyimpan Linked List atau tree berisi pasangan key-value.
- **Open Addressing (Linear/Quadratic Probing):** Mencari slot kosong berikutnya langsung di dalam tabel array (hemat pointer, sensitif terhadap *clustering*).', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000622', 'b2000000-0000-4000-8000-000000000062', 'a1000000-0000-4000-8000-000000000006', 'assessment', 'Kuis Modul 2: Hashing & Resolusi Kolisi', 'Uji pemahaman mengenai fungsi hash dan strategi penanganan tabrakan kunci.', 'Pilih satu jawaban terbaik untuk setiap pertanyaan. Nilai dihitung otomatis.', now() + interval '21 days', 30, 15, 'published', 2),
    ('c3000000-0000-4000-8000-000000000631', 'b2000000-0000-4000-8000-000000000063', 'a1000000-0000-4000-8000-000000000006', 'material', 'Dynamic Resizing Hash Table & Desain LRU Cache O(1)', 'Menggabungkan Hash Map + Doubly Linked List untuk membuat cache berkapasitas tetap.', '## Ringkasan Modul 3

**Load Factor** $\alpha = n / M$. Ketika $\alpha$ melewati ambang batas (misal $0.75$), tabel melakukan **Rehashing** (memperbesar ukuran bucket $\approx 2\times$ dan memetakan ulang semua kunci).

**LRU Cache** memadukan Hash Map (lookup $O(1)$) dan Doubly Linked List (memindahkan node terpakai ke depan & membuang elemen terlama di ekor dalam $O(1)$).', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000632', 'b2000000-0000-4000-8000-000000000063', 'a1000000-0000-4000-8000-000000000006', 'activity', 'Tugas 2: Implementasi HashMap Custom & LRU Cache', 'Bangun struktur data LRUCache(capacity) dengan metode get(key) dan put(key, value) dalam O(1).', '### Instruksi Tugas:
1. Implementasikan `LRUCache` menggunakan Map dan Doubly Linked List buatan sendiri.
2. Verifikasi bahwa operasi `get` dan `put` selalu berjalan dalam waktu konstan $O(1)$.', now() + interval '29 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000641', 'b2000000-0000-4000-8000-000000000064', 'a1000000-0000-4000-8000-000000000006', 'material', 'Pengenalan Bloom Filter, Count-Min Sketch & Consistent Hashing', 'Menjelajahi struktur data probabilistik berkecepatan tinggi untuk sistem terdistribusi modern.', '## Ringkasan Modul Akhir

Di skala jutaan data:
- **Bloom Filter** mengecek keanggotaan dengan memori super kecil (tanpa *false negative*, bisa memiliki *false positive* kecil).
- **Consistent Hashing** meminimalkan perpindahan kunci saat node server bertambah atau berkurang.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000642', 'b2000000-0000-4000-8000-000000000064', 'a1000000-0000-4000-8000-000000000006', 'project', 'Proyek Akhir: Mini In-Memory Key-Value Store dengan TTL & Bloom Filter', 'Bangun engine Key-Value Store berbasis Hash Table dengan fitur rehashing otomatis, eviksi LRU, dan filter pengecekan kunci.', '### Spesifikasi Proyek Akhir:
1. Implementasikan Hash Table dengan Separate Chaining dan auto-rehash saat Load Factor > 0.75.
2. Tambahkan Bloom Filter sederhana untuk pre-check keberadaan kunci.', now() + interval '30 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000643', 'b2000000-0000-4000-8000-000000000064', 'a1000000-0000-4000-8000-000000000006', 'assessment', 'Evaluasi Akhir: Hashing & Hash Table', 'Ujian komprehensif untuk menyelesaikan mata kuliah Hashing.', 'Pilih satu jawaban terbaik untuk setiap pertanyaan. Nilai dihitung otomatis.', now() + interval '35 days', 30, 25, 'published', 3),
    ('c3000000-0000-4000-8000-000000000711', 'b2000000-0000-4000-8000-000000000071', 'a1000000-0000-4000-8000-000000000007', 'material', 'Graf Berarah vs Tak Berarah, Berbobot & Adjacency List vs Matrix', 'Memilih representasi graf paling efisien berdasarkan kepadatan sisi (sparse vs dense graph).', '## Ringkasan Modul 1

Graf $G = (V, E)$ terdiri atas himpunan simpul (*Vertices*) dan sisi (*Edges*).

- **Adjacency Matrix:** Ruang $O(V^2)$, cek keberadaan sisi dalam $O(1)$. Cocok untuk *dense graph*.
- **Adjacency List:** Ruang $O(V + E)$, iterasi tetangga lebih cepat. Ideal untuk sebagian besar graf dunia nyata (*sparse graph*).', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000712', 'b2000000-0000-4000-8000-000000000071', 'a1000000-0000-4000-8000-000000000007', 'activity', 'Tugas 1: Membangun Kelas Graph & Konversi Representasi', 'Implementasikan kelas Graph menggunakan Adjacency List serta konverter dari daftar sisi (Edge List).', '### Instruksi Tugas:
1. Buat class Graph yang mendukung graf berarah maupun tak berarah.
2. Hitung derajat (*in-degree* dan *out-degree*) setiap simpul.', now() + interval '19 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000721', 'b2000000-0000-4000-8000-000000000072', 'a1000000-0000-4000-8000-000000000007', 'material', 'Menjelajahi Komponen Terhubung, Grid 2D & Topological Sort', 'Menggunakan BFS untuk jarak terpendek tanpa bobot dan DFS untuk deteksi siklus serta pengurutan dependensi.', '## Ringkasan Modul 2

- **BFS (dengan Queue):** Mengunjungi simpul berdasarkan jarak hop terdekat; menemukan jalur terpendek pada graf tanpa bobot dalam $O(V + E)$.
- **DFS (Rekursif / Stack):** Menelusuri sedalam mungkin sebelum mundur; efektif untuk *Connected Components*, deteksi siklus, dan *Topological Sort* pada DAG (Directed Acyclic Graph).', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000722', 'b2000000-0000-4000-8000-000000000072', 'a1000000-0000-4000-8000-000000000007', 'assessment', 'Kuis Modul 2: Traversal Graf BFS & DFS', 'Uji pemahaman mengenai kompleksitas dan penerapan BFS/DFS pada graf.', 'Pilih satu jawaban terbaik untuk setiap pertanyaan. Nilai dihitung otomatis.', now() + interval '21 days', 30, 15, 'published', 2),
    ('c3000000-0000-4000-8000-000000000731', 'b2000000-0000-4000-8000-000000000073', 'a1000000-0000-4000-8000-000000000007', 'material', 'Relaksasi Sisi, Priority Queue pada Dijkstra & Penanganan Bobot Negatif', 'Memahami kapan menggunakan Dijkstra O((V+E) log V) dan kapan harus memakai Bellman-Ford.', '## Ringkasan Modul 3

**Algoritma Dijkstra** menggunakan *Min-Priority Queue* untuk memilih simpul dengan jarak sementara terkecil dan melakukan relaksasi sisi tetangga. Syarat mutlak Dijkstra: **tidak ada bobot sisi negatif**.

Jika terdapat bobot sisi negatif atau perlu mendeteksi *negative weight cycle*, gunakan **Bellman-Ford** dalam $O(V \cdot E)$.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000732', 'b2000000-0000-4000-8000-000000000073', 'a1000000-0000-4000-8000-000000000007', 'activity', 'Tugas 2: Implementasi Dijkstra & Jalur Terpendek Peta Grid', 'Implementasikan algoritma Dijkstra yang tidak hanya mengembalikan total jarak, tetapi juga rekonstruksi rute simpulnya.', '### Instruksi Tugas:
1. Implementasikan Dijkstra menggunakan Priority Queue.
2. Simpan array `parent[]` untuk merekonstruksi daftar kota dari simpul asal ke tujuan.', now() + interval '29 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000741', 'b2000000-0000-4000-8000-000000000074', 'a1000000-0000-4000-8000-000000000007', 'material', 'Pengenalan A* Search & Floyd-Warshall (All-Pairs Shortest Path)', 'Mengetahui perbandingan Single-Source vs All-Pairs Shortest Path dan heuristik pada pemetaan.', '## Ringkasan Modul Akhir

- **Single-Source:** Dijkstra & Bellman-Ford.
- **All-Pairs Shortest Path:** Floyd-Warshall dalam $O(V^3)$.
- **Heuristik (A*):** Mempercepat pencarian rute peta dengan fungsi estimasi jarak Manhattan/Euclidean.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000742', 'b2000000-0000-4000-8000-000000000074', 'a1000000-0000-4000-8000-000000000007', 'project', 'Proyek Akhir: Sistem Navigasi Rute Transportasi Berbasis Graf', 'Bangun simulator jaringan stasiun/halte dengan fitur pencarian rute transit minimum (BFS) dan waktu tempuh tercepat (Dijkstra).', '### Spesifikasi Proyek Akhir:
1. Definisikan minimal 10 simpul stasiun beserta waktu tempuh antarsimpul.
2. Sediakan 2 mode pencarian: Minimum Transit (BFS) dan Waktu Tercepat (Dijkstra).', now() + interval '30 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000743', 'b2000000-0000-4000-8000-000000000074', 'a1000000-0000-4000-8000-000000000007', 'assessment', 'Evaluasi Akhir: Algoritma Graf Dasar', 'Ujian penutup untuk mata kuliah Algoritma Graf Dasar.', 'Pilih satu jawaban terbaik untuk setiap pertanyaan. Nilai dihitung otomatis.', now() + interval '35 days', 30, 25, 'published', 3),
    ('c3000000-0000-4000-8000-000000000811', 'b2000000-0000-4000-8000-000000000081', 'a1000000-0000-4000-8000-000000000008', 'material', 'Membagi Masalah: Binary Exponentiation, Closest Pair & Karatsuba', 'Memahami pola Divide, Conquer, and Combine pada perhitungan eksponen cepat dan geometri.', '## Ringkasan Modul 1

**Divide & Conquer** memecah masalah menjadi submasalah independen yang lebih kecil:
1. **Divide:** Pecah masalah.
2. **Conquer:** Selesaikan submasalah secara rekursif.
3. **Combine:** Gabungkan hasil submasalah.

Contoh klasik: menghitung $a^b \bmod m$ dengan **Binary Exponentiation** dalam $O(\log b)$.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000812', 'b2000000-0000-4000-8000-000000000081', 'a1000000-0000-4000-8000-000000000008', 'activity', 'Tugas 1: Implementasi Modular Binary Exponentiation & Maximum Subarray', 'Implementasikan pemangkatan cepat O(log n) serta algoritma Maximum Subarray Sum berbasis Divide & Conquer.', '### Instruksi Tugas:
1. Buat fungsi `modPow(base, exp, mod)` dalam $O(\log \text{exp})$.
2. Implementasikan pencarian jumlah subarray maksimum dengan Divide & Conquer $O(n \log n)$.', now() + interval '19 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000821', 'b2000000-0000-4000-8000-000000000082', 'a1000000-0000-4000-8000-000000000008', 'material', 'Kapan Pilihan Lokal Menghasilkan Solusi Optimal Global?', 'Membahas Activity Selection Problem, Fractional Knapsack, dan kompresi data Huffman.', '## Ringkasan Modul 2

Algoritma **Greedy** selalu memilih opsi terbaik pada langkah saat ini tanpa meninjau ulang.

Agar Greedy valid, masalah harus memenuhi:
- **Greedy Choice Property**
- **Optimal Substructure**

Contoh: Pada *Activity Selection*, mengurutkan aktivitas berdasarkan **waktu selesai paling awal** (*earliest finish time*) selalu optimal.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000822', 'b2000000-0000-4000-8000-000000000082', 'a1000000-0000-4000-8000-000000000008', 'assessment', 'Kuis Modul 2: Divide & Conquer dan Greedy', 'Uji pemahaman mengenai syarat validitas Greedy dan Binary Exponentiation.', 'Pilih satu jawaban terbaik untuk setiap pertanyaan. Nilai dihitung otomatis.', now() + interval '21 days', 30, 15, 'published', 2),
    ('c3000000-0000-4000-8000-000000000831', 'b2000000-0000-4000-8000-000000000083', 'a1000000-0000-4000-8000-000000000008', 'material', 'Union-Find (Path Compression + Union by Rank), Kruskal & Prim', 'Menghubungkan seluruh simpul graf berbobot dengan total biaya minimum tanpa membentuk siklus.', '## Ringkasan Modul 3

**Minimum Spanning Tree (MST)** menghubungkan $V$ simpul menggunakan tepat $V - 1$ sisi dengan total bobot minimum.

- **Kruskal:** Mengurutkan semua sisi dari bobot terkecil lalu menggabungkan komponen dengan **Disjoint Set Union (DSU)** ($O(E \log E)$).
- **Prim:** Menumbuhkan MST dari satu simpul awal menggunakan Min-Heap.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000832', 'b2000000-0000-4000-8000-000000000083', 'a1000000-0000-4000-8000-000000000008', 'activity', 'Tugas 2: Implementasi Union-Find (DSU) & Algoritma Kruskal', 'Bangun struktur Disjoint Set dengan Path Compression + Union by Rank dan terapkan untuk mencari MST.', '### Instruksi Tugas:
1. Implementasikan `find(x)` dengan Path Compression dan `union(a, b)` dengan Rank.
2. Implementasikan algoritma Kruskal untuk menghitung total biaya MST.', now() + interval '29 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000841', 'b2000000-0000-4000-8000-000000000084', 'a1000000-0000-4000-8000-000000000008', 'material', 'Perbandingan Kruskal vs Prim & Batasan Greedy pada 0/1 Knapsack', 'Memahami kasus di mana Greedy gagal (seperti 0/1 Knapsack) sehingga memerlukan Dynamic Programming.', '## Ringkasan Modul Akhir

Tidak semua masalah optimasi dapat diselesaikan oleh Greedy. Contoh klasik: **Fractional Knapsack** dapat diselesaikan secara optimal oleh Greedy, sedangkan **0/1 Knapsack** membutuhkan Dynamic Programming.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000842', 'b2000000-0000-4000-8000-000000000084', 'a1000000-0000-4000-8000-000000000008', 'project', 'Proyek Akhir: Perencana Kabel Jaringan Antar-Gedung (MST Optimizer)', 'Bangun program yang menerima peta biaya penarikan kabel antargedung dan menghasilkan rancangan koneksi paling hemat menggunakan Kruskal.', '### Spesifikasi Proyek Akhir:
1. Baca daftar koneksi antargedung beserta biayanya.
2. Hitung MST, tampilkan daftar kabel terpilih, total penghematan biaya, dan tangani graf tidak terhubung.', now() + interval '30 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000843', 'b2000000-0000-4000-8000-000000000084', 'a1000000-0000-4000-8000-000000000008', 'assessment', 'Evaluasi Akhir: Greedy, Divide & Conquer & MST', 'Ujian akhir untuk menuntaskan modul Greedy & MST.', 'Pilih satu jawaban terbaik untuk setiap pertanyaan. Nilai dihitung otomatis.', now() + interval '35 days', 30, 25, 'published', 3),
    ('c3000000-0000-4000-8000-000000000911', 'b2000000-0000-4000-8000-000000000091', 'a1000000-0000-4000-8000-000000000009', 'material', 'Dua Syarat DP: Optimal Substructure & Overlapping Subproblems', 'Mengubah rekursi eksponensial O(2^n) menjadi linear O(n) dengan menyimpan hasil submasalah.', '## Ringkasan Modul 1

Dynamic Programming (DP) menyimpan hasil submasalah agar tidak dihitung berulang kali.

- **Top-Down (Memoization):** Rekursi + tabel cache (`memo`). Mudah ditulis sesuai definisi matematis.
- **Bottom-Up (Tabulation):** Iterasi mengisi array `dp` dari kasus dasar ke target. Bebas overhead call stack.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000912', 'b2000000-0000-4000-8000-000000000091', 'a1000000-0000-4000-8000-000000000009', 'activity', 'Tugas 1: Climbing Stairs & House Robber dalam Memoization & Tabulation', 'Selesaikan dua masalah DP 1D klasik dengan pendekatan Top-Down serta Bottom-Up teroptimasi O(1) space.', '### Instruksi Tugas:
1. Tulis solusi rekursif dengan memoization untuk `House Robber`.
2. Ubah menjadi iteratif Bottom-Up dengan dua variabel agar memori menjadi $O(1)$.', now() + interval '19 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000921', 'b2000000-0000-4000-8000-000000000092', 'a1000000-0000-4000-8000-000000000009', 'material', 'Merumuskan State, Transisi & Base Case pada Matriks DP 2D', 'Belajar teknik sistematis mendefinisikan `dp[i]` dan `dp[i][j]` untuk masalah jalur grid dan koin.', '## Ringkasan Modul 2

Kunci menguasai DP ada pada tiga langkah:
1. **Definisi State:** Apa arti nilai `dp[i][j]`?
2. **Persamaan Transisi:** Bagaimana `dp[i][j]` dihitung dari state sebelumnya?
3. **Base Case:** Nilai awal pada kondisi batas (`i=0` atau `j=0`).

Contoh: `Coin Change` mencari jumlah koin minimum dengan `dp[x] = min(dp[x], 1 + dp[x - coin])`.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000922', 'b2000000-0000-4000-8000-000000000092', 'a1000000-0000-4000-8000-000000000009', 'assessment', 'Kuis Modul 2: Konsep Dasar Dynamic Programming', 'Uji pemahaman mengenai Memoization, Tabulation, dan transisi state.', 'Pilih satu jawaban terbaik untuk setiap pertanyaan. Nilai dihitung otomatis.', now() + interval '21 days', 30, 15, 'published', 2),
    ('c3000000-0000-4000-8000-000000000931', 'b2000000-0000-4000-8000-000000000093', 'a1000000-0000-4000-8000-000000000009', 'material', '0/1 Knapsack, Unbounded Knapsack, LCS & Edit Distance', 'Menyelesaikan pola DP dua dimensi paling sering muncul serta teknik kompresi ruang ke array 1D.', '## Ringkasan Modul 3

- **0/1 Knapsack:** Setiap barang dipilih 0 atau 1 kali (`dp[i][w] = max(dp[i-1][w], val[i] + dp[i-1][w - wt[i]])`). Dapat dikompres menjadi array 1D dengan iterasi kapasitas **mundur**.
- **LCS & Edit Distance:** Membandingkan dua string per karakter `s1[i]` dan `s2[j]` dalam $O(n \cdot m)$.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000932', 'b2000000-0000-4000-8000-000000000093', 'a1000000-0000-4000-8000-000000000009', 'activity', 'Tugas 2: Implementasi 0/1 Knapsack & Edit Distance (Levenshtein)', 'Implementasikan 0/1 Knapsack dengan rekonstruksi daftar barang terpilih dan jarak edit dua string.', '### Instruksi Tugas:
1. Implementasikan 0/1 Knapsack dan cetak item apa saja yang masuk ke dalam tas.
2. Hitung Levenshtein Edit Distance antara dua kata.', now() + interval '29 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000941', 'b2000000-0000-4000-8000-000000000094', 'a1000000-0000-4000-8000-000000000009', 'material', 'Space Optimization pada DP 2D & Pola DP pada Pohon/DAG', 'Meringkas teknik optimasi ruang O(N*W) ke O(W) dan studi kasus pengambilan keputusan optimal.', '## Ringkasan Modul Akhir

Banyak tabel DP 2D `dp[i][j]` hanya bergantung pada baris sebelumnya `dp[i-1]`. Dengan teknik **Rolling Array**, kebutuhan memori dapat dipangkas drastis dari $O(N \cdot M)$ menjadi $O(M)$.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000000942', 'b2000000-0000-4000-8000-000000000094', 'a1000000-0000-4000-8000-000000000009', 'project', 'Proyek Akhir: Sistem Rekomendasi Portofolio Proyek dengan Anggaran Terbatas', 'Bangun sistem perencana pemilihan proyek bernilai manfaat maksimal di bawah batas anggaran (variasi 0/1 Knapsack) dengan optimasi memori.', '### Spesifikasi Proyek Akhir:
1. Input daftar proyek (nama, biaya, estimasi dampak) dan batas anggaran total.
2. Hitung kombinasi proyek optimal menggunakan DP 2D (rekonstruksi item) dan bandingkan dengan versi Rolling Array 1D.', now() + interval '30 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000000943', 'b2000000-0000-4000-8000-000000000094', 'a1000000-0000-4000-8000-000000000009', 'assessment', 'Evaluasi Akhir: Pemrograman Dinamis', 'Ujian akhir komprehensif untuk seluruh materi Dynamic Programming.', 'Pilih satu jawaban terbaik untuk setiap pertanyaan. Nilai dihitung otomatis.', now() + interval '35 days', 30, 25, 'published', 3),
    ('c3000000-0000-4000-8000-000000001011', 'b2000000-0000-4000-8000-000000000101', 'a1000000-0000-4000-8000-000000000010', 'material', 'Mengapa Pencocokan Naive O(N*M) Lambat & Cara Kerja Array LPS (KMP)', 'Memanfaatkan Longest Proper Prefix which is also Suffix untuk mencocokkan string dalam O(N + M).', '## Ringkasan Modul 1

Pencocokan pola naive dapat memakan waktu $O(N \cdot M)$ ketika banyak kecocokan parsial berulang.

**Knuth-Morris-Pratt (KMP)** membangun array **LPS** (*Longest Prefix Suffix*) berukuran $M$ sehingga pointer teks utama $i$ **tidak pernah mundur**, menjamin kompleksitas waktu linear $O(N + M)$.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000001012', 'b2000000-0000-4000-8000-000000000101', 'a1000000-0000-4000-8000-000000000010', 'activity', 'Tugas 1: Implementasi Pembangunan Tabel LPS & Pencarian KMP', 'Implementasikan `buildLPS(pattern)` dan `kmpSearch(text, pattern)` untuk menemukan semua indeks kemunculan pola.', '### Instruksi Tugas:
1. Tulis fungsi `buildLPS(pattern)` dan uji pada pola berulang seperti `''ABABCABAB''`.
2. Kembalikan seluruh indeks awal di mana pola ditemukan dalam teks panjang.', now() + interval '19 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000001021', 'b2000000-0000-4000-8000-000000000102', 'a1000000-0000-4000-8000-000000000010', 'material', 'Menghitung Hash Jendela Geser dalam O(1) untuk Multi-Pattern Search', 'Memahami konsep Polynomial Rolling Hash dan penanganan spurious hits.', '## Ringkasan Modul 2

**Algoritma Rabin-Karp** mengonversi substring menjadi angka hash dan menggeser jendela teks dalam $O(1)$ per langkah menggunakan *Rolling Hash*.

Sangat unggul ketika mencari **banyak pola sekaligus** atau mendeteksi kemiripan segmen dokumen (*document fingerprinting*).', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000001022', 'b2000000-0000-4000-8000-000000000102', 'a1000000-0000-4000-8000-000000000010', 'assessment', 'Kuis Modul 2: Pencocokan String KMP & Rabin-Karp', 'Uji pemahaman mengenai LPS pada KMP dan Rolling Hash pada Rabin-Karp.', 'Pilih satu jawaban terbaik untuk setiap pertanyaan. Nilai dihitung otomatis.', now() + interval '21 days', 30, 15, 'published', 2),
    ('c3000000-0000-4000-8000-000000001031', 'b2000000-0000-4000-8000-000000000103', 'a1000000-0000-4000-8000-000000000010', 'material', 'Menyimpan Kamus Kata dalam Trie & Pencarian Awalan O(L)', 'Membangun struktur TrieNode dengan operasi insert, search, startsWith, dan traversal saran kata.', '## Ringkasan Modul 3

**Trie (Prefix Tree)** menyimpan karakter demi karakter pada tepi/node pohon sehingga kata dengan awalan sama berbagi lintasan.

Operasi `insert`, `search`, dan `startsWith` hanya bergantung pada panjang kata $L$ ($O(L)$), **independen dari jumlah total kata** di kamus!', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000001032', 'b2000000-0000-4000-8000-000000000103', 'a1000000-0000-4000-8000-000000000010', 'activity', 'Tugas 2: Implementasi Trie & Saran Top-K Autocomplete', 'Bangun kelas Trie lengkap dengan fitur mengembalikan daftar kata yang cocok dengan awalan tertentu.', '### Instruksi Tugas:
1. Implementasikan `insert(word)`, `search(word)`, dan `startsWith(prefix)`.
2. Tambahkan metode `autocomplete(prefix, limit)` yang mengembalikan saran kata terurut alfabetis.', now() + interval '29 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000001041', 'b2000000-0000-4000-8000-000000000104', 'a1000000-0000-4000-8000-000000000010', 'material', 'Menggabungkan Trie + Frequency Ranking & Pengenalan Z-Algorithm', 'Membangun sistem pencarian kata cepat dengan peringkat popularitas.', '## Ringkasan Modul Akhir

Dalam mesin pencari modern, Trie dipadukan dengan bobot frekuensi pencarian atau Min-Heap untuk menampilkan saran kata paling populer dalam hitungan milidetik.', null, 0, null, 'published', 1),
    ('c3000000-0000-4000-8000-000000001042', 'b2000000-0000-4000-8000-000000000104', 'a1000000-0000-4000-8000-000000000010', 'project', 'Proyek Akhir: Mini Search Autocomplete & Highlighting Engine', 'Bangun modul autocomplete berbasis Trie (dengan ranking frekuensi) serta highlighter kata kunci memakai KMP.', '### Spesifikasi Proyek Akhir:
1. Muat minimal 50 istilah teknologi/algoritma ke dalam Trie lengkap dengan skor frekuensi.
2. Kembalikan 5 saran awalan terbaik dan soroti kemunculan kata dalam paragraf dengan KMP.', now() + interval '30 days', 100, null, 'published', 2),
    ('c3000000-0000-4000-8000-000000001043', 'b2000000-0000-4000-8000-000000000104', 'a1000000-0000-4000-8000-000000000010', 'assessment', 'Evaluasi Akhir: Algoritma String & Trie', 'Ujian akhir untuk menuntaskan mata kuliah Algoritma String & Trie.', 'Pilih satu jawaban terbaik untuk setiap pertanyaan. Nilai dihitung otomatis.', now() + interval '35 days', 30, 25, 'published', 3)
  on conflict (id) do nothing;

  -- 4. 60 Pertanyaan Evaluasi Pilihan Ganda
  insert into public.assessment_questions (id, learning_item_id, question_text, question_type, points, position) values
    ('d4000000-0000-4000-8000-000000001231', 'c3000000-0000-4000-8000-000000000122', 'Manakah urutan kompleksitas waktu berikut yang paling cepat hingga paling lambat untuk n besar?', 'multiple_choice', 10, 1),
    ('d4000000-0000-4000-8000-000000001232', 'c3000000-0000-4000-8000-000000000122', 'Jika sebuah loop membagi nilai variabel kontrol dengan 2 pada setiap iterasi (i = i / 2) mulai dari n hingga 1, berapa kompleksitas waktunya?', 'multiple_choice', 10, 2),
    ('d4000000-0000-4000-8000-000000001233', 'c3000000-0000-4000-8000-000000000122', 'Apa arti notasi Big-Theta Θ(f(n)) dalam analisis algoritma?', 'multiple_choice', 10, 3),
    ('d4000000-0000-4000-8000-000000001441', 'c3000000-0000-4000-8000-000000000143', 'Kompleksitas waktu dari relasi rekurensi T(n) = 2T(n/2) + O(n) menurut Master Theorem adalah:', 'multiple_choice', 10, 1),
    ('d4000000-0000-4000-8000-000000001442', 'c3000000-0000-4000-8000-000000000143', 'Manakah pernyataan yang benar mengenai Space Complexity pada fungsi rekursif faktorial(n) standar?', 'multiple_choice', 10, 2),
    ('d4000000-0000-4000-8000-000000001443', 'c3000000-0000-4000-8000-000000000143', 'Teknik Prefix Sum mengubah kompleksitas tiap query penjumlahan subarray statis dari O(n) menjadi:', 'multiple_choice', 10, 3),
    ('d4000000-0000-4000-8000-000000002231', 'c3000000-0000-4000-8000-000000000222', 'Berapa kompleksitas waktu menyisipkan node baru di awal (head) Singly Linked List?', 'multiple_choice', 10, 1),
    ('d4000000-0000-4000-8000-000000002232', 'c3000000-0000-4000-8000-000000000222', 'Algoritma dua pointer (slow & fast) milik Floyd digunakan pada Linked List untuk:', 'multiple_choice', 10, 2),
    ('d4000000-0000-4000-8000-000000002233', 'c3000000-0000-4000-8000-000000000222', 'Apa kelebihan utama Doubly Linked List dibanding Singly Linked List?', 'multiple_choice', 10, 3),
    ('d4000000-0000-4000-8000-000000002441', 'c3000000-0000-4000-8000-000000000243', 'Struktur data mana yang paling tepat untuk memvalidasi kecocokan tanda kurung bersarang `{[()]}`?', 'multiple_choice', 10, 1),
    ('d4000000-0000-4000-8000-000000002442', 'c3000000-0000-4000-8000-000000000243', 'Mengapa Circular Queue berbasis array lebih efisien dibanding Queue array biasa saat dequeue?', 'multiple_choice', 10, 2),
    ('d4000000-0000-4000-8000-000000002443', 'c3000000-0000-4000-8000-000000000243', 'Pada Dynamic Array, apabila dilakukan n kali operasi push dengan strategi doubling capacity, berapa kompleksitas amortized per push?', 'multiple_choice', 10, 3),
    ('d4000000-0000-4000-8000-000000003231', 'c3000000-0000-4000-8000-000000000322', 'Algoritma sorting dasar mana yang memiliki performa terbaik O(n) saat input sudah hampir terurut?', 'multiple_choice', 10, 1),
    ('d4000000-0000-4000-8000-000000003232', 'c3000000-0000-4000-8000-000000000322', 'Apa yang dimaksud dengan algoritma sorting yang ''stabil'' (stable sort)?', 'multiple_choice', 10, 2),
    ('d4000000-0000-4000-8000-000000003233', 'c3000000-0000-4000-8000-000000000322', 'Syarat mutlak agar Binary Search standar dapat diterapkan pada sebuah array adalah:', 'multiple_choice', 10, 3),
    ('d4000000-0000-4000-8000-000000003441', 'c3000000-0000-4000-8000-000000000343', 'Algoritma sorting manakah yang menjamin kompleksitas terburuk O(n log n) sekaligus bersifat stabil?', 'multiple_choice', 10, 1),
    ('d4000000-0000-4000-8000-000000003442', 'c3000000-0000-4000-8000-000000000343', 'Bagaimana cara mencegah kasus terburuk O(n²) pada Quick Sort ketika menerima array yang sudah terurut?', 'multiple_choice', 10, 2),
    ('d4000000-0000-4000-8000-000000003443', 'c3000000-0000-4000-8000-000000000343', 'Kapan Counting Sort lebih unggul dibandingkan Merge Sort?', 'multiple_choice', 10, 3),
    ('d4000000-0000-4000-8000-000000004231', 'c3000000-0000-4000-8000-000000000422', 'Berapa jumlah seluruh subset (Power Set) dari sebuah himpunan yang memiliki n elemen berbeda?', 'multiple_choice', 10, 1),
    ('d4000000-0000-4000-8000-000000004232', 'c3000000-0000-4000-8000-000000000422', 'Apa tujuan langkah ''Unchoose'' (pop / undo state) setelah pemanggilan rekursif pada Backtracking?', 'multiple_choice', 10, 2),
    ('d4000000-0000-4000-8000-000000004233', 'c3000000-0000-4000-8000-000000000422', 'Berapa jumlah permutasi yang dapat dibentuk dari 4 huruf berbeda?', 'multiple_choice', 10, 3),
    ('d4000000-0000-4000-8000-000000004441', 'c3000000-0000-4000-8000-000000000443', 'Apa fungsi utama teknik ''pruning'' dalam algoritma Backtracking?', 'multiple_choice', 10, 1),
    ('d4000000-0000-4000-8000-000000004442', 'c3000000-0000-4000-8000-000000000443', 'Jika sebuah fungsi rekursif lupa mendefinisikan base case, apa yang akan terjadi saat dieksekusi?', 'multiple_choice', 10, 2),
    ('d4000000-0000-4000-8000-000000004443', 'c3000000-0000-4000-8000-000000000443', 'Pada N-Queens, dua sel (r1, c1) dan (r2, c2) berada pada diagonal utama yang sama apabila:', 'multiple_choice', 10, 3),
    ('d4000000-0000-4000-8000-000000005231', 'c3000000-0000-4000-8000-000000000522', 'Struktur data pembantu apa yang digunakan untuk melakukan Level-Order Traversal pada Binary Tree?', 'multiple_choice', 10, 1),
    ('d4000000-0000-4000-8000-000000005232', 'c3000000-0000-4000-8000-000000000522', 'Dalam penghapusan node BST yang memiliki dua anak, nilai node tersebut dapat digantikan oleh:', 'multiple_choice', 10, 2),
    ('d4000000-0000-4000-8000-000000005233', 'c3000000-0000-4000-8000-000000000522', 'Berapa selisih tinggi maksimum antara subtree kiri dan kanan yang diperbolehkan pada AVL Tree?', 'multiple_choice', 10, 3),
    ('d4000000-0000-4000-8000-000000005441', 'c3000000-0000-4000-8000-000000000543', 'Pada Binary Heap berbasis array (indeks mulai 0), anak kiri dan kanan dari node pada indeks i berada di:', 'multiple_choice', 10, 1),
    ('d4000000-0000-4000-8000-000000005442', 'c3000000-0000-4000-8000-000000000543', 'Berapa kompleksitas waktu untuk membangun Binary Heap dari array acak berukuran n menggunakan algoritma bottom-up Heapify?', 'multiple_choice', 10, 2),
    ('d4000000-0000-4000-8000-000000005443', 'c3000000-0000-4000-8000-000000000543', 'Untuk menjaga nilai median secara real-time dari aliran angka yang masuk, kombinasi struktur data terbaik adalah:', 'multiple_choice', 10, 3),
    ('d4000000-0000-4000-8000-000000006231', 'c3000000-0000-4000-8000-000000000622', 'Apa yang terjadi ketika dua kunci berbeda menghasilkan indeks bucket yang sama pada Hash Table?', 'multiple_choice', 10, 1),
    ('d4000000-0000-4000-8000-000000006232', 'c3000000-0000-4000-8000-000000000622', 'Masalah ''Primary Clustering'' (penumpukan slot berurutan yang terisi) sering muncul pada teknik:', 'multiple_choice', 10, 2),
    ('d4000000-0000-4000-8000-000000006233', 'c3000000-0000-4000-8000-000000000622', 'Dalam kondisi rata-rata dengan fungsi hash yang baik dan load factor terjaga, kompleksitas lookup Hash Table adalah:', 'multiple_choice', 10, 3),
    ('d4000000-0000-4000-8000-000000006441', 'c3000000-0000-4000-8000-000000000643', 'Kombinasi struktur data manakah yang memungkinkan implementasi LRU Cache dengan operasi get dan put masing-masing O(1)?', 'multiple_choice', 10, 1),
    ('d4000000-0000-4000-8000-000000006442', 'c3000000-0000-4000-8000-000000000643', 'Kapan sebuah Hash Table umumnya memicu proses Rehashing?', 'multiple_choice', 10, 2),
    ('d4000000-0000-4000-8000-000000006443', 'c3000000-0000-4000-8000-000000000643', 'Pernyataan mana yang benar mengenai struktur data Bloom Filter?', 'multiple_choice', 10, 3),
    ('d4000000-0000-4000-8000-000000007231', 'c3000000-0000-4000-8000-000000000722', 'Algoritma traversal mana yang menjamin ditemukannya jalur dengan jumlah sisi (hop) paling sedikit pada graf tak berbobot?', 'multiple_choice', 10, 1),
    ('d4000000-0000-4000-8000-000000007232', 'c3000000-0000-4000-8000-000000000722', 'Berapa kompleksitas waktu BFS/DFS pada graf yang direpresentasikan dengan Adjacency List?', 'multiple_choice', 10, 2),
    ('d4000000-0000-4000-8000-000000007233', 'c3000000-0000-4000-8000-000000000722', 'Topological Sort hanya dapat diterapkan secara valid pada jenis graf:', 'multiple_choice', 10, 3),
    ('d4000000-0000-4000-8000-000000007441', 'c3000000-0000-4000-8000-000000000743', 'Mengapa algoritma Dijkstra tidak boleh digunakan pada graf yang memiliki sisi berbobot negatif?', 'multiple_choice', 10, 1),
    ('d4000000-0000-4000-8000-000000007442', 'c3000000-0000-4000-8000-000000000743', 'Untuk graf sangat jarang (sparse graph) dengan V = 10.000 dan E = 15.000, representasi graf mana yang paling hemat memori?', 'multiple_choice', 10, 2),
    ('d4000000-0000-4000-8000-000000007443', 'c3000000-0000-4000-8000-000000000743', 'Algoritma mana yang mampu mendeteksi keberadaan siklus berbobot negatif (negative weight cycle) pada graf berarah?', 'multiple_choice', 10, 3),
    ('d4000000-0000-4000-8000-000000008231', 'c3000000-0000-4000-8000-000000000822', 'Pada masalah Activity Selection (memilih sebanyak mungkin jadwal yang tidak bertabrakan), kriteria pengurutan Greedy yang benar adalah:', 'multiple_choice', 10, 1),
    ('d4000000-0000-4000-8000-000000008232', 'c3000000-0000-4000-8000-000000000822', 'Kompleksitas waktu algoritma Binary Exponentiation untuk menghitung a^n adalah:', 'multiple_choice', 10, 2),
    ('d4000000-0000-4000-8000-000000008233', 'c3000000-0000-4000-8000-000000000822', 'Algoritma Huffman Coding menggunakan pendekatan Greedy bersama struktur data Min-Heap untuk tujuan:', 'multiple_choice', 10, 3),
    ('d4000000-0000-4000-8000-000000008441', 'c3000000-0000-4000-8000-000000000843', 'Berapa jumlah sisi (edges) pada Minimum Spanning Tree dari sebuah graf terhubung yang memiliki V simpul?', 'multiple_choice', 10, 1),
    ('d4000000-0000-4000-8000-000000008442', 'c3000000-0000-4000-8000-000000000843', 'Dua teknik optimasi yang membuat operasi find dan union pada Disjoint Set Union berjalan hampir O(1) teramortisasi (O(α(n))) adalah:', 'multiple_choice', 10, 2),
    ('d4000000-0000-4000-8000-000000008443', 'c3000000-0000-4000-8000-000000000843', 'Masalah manakah yang TIDAK selalu menghasilkan solusi optimal jika dikerjakan dengan pendekatan Greedy sederhana?', 'multiple_choice', 10, 3),
    ('d4000000-0000-4000-8000-000000009231', 'c3000000-0000-4000-8000-000000000922', 'Dua karakteristik utama yang harus dimiliki suatu masalah agar cocok diselesaikan dengan Dynamic Programming adalah:', 'multiple_choice', 10, 1),
    ('d4000000-0000-4000-8000-000000009232', 'c3000000-0000-4000-8000-000000000922', 'Apa perbedaan utama antara Memoization (Top-Down) dan Tabulation (Bottom-Up)?', 'multiple_choice', 10, 2),
    ('d4000000-0000-4000-8000-000000009233', 'c3000000-0000-4000-8000-000000000922', 'Pada masalah Coin Change (mencari jumlah koin minimum untuk nilai S), pendekatan Greedy sering gagal untuk pecahan koin acak. Metode yang selalu benar adalah:', 'multiple_choice', 10, 3),
    ('d4000000-0000-4000-8000-000000009441', 'c3000000-0000-4000-8000-000000000943', 'Pada 0/1 Knapsack versi optimasi array 1D dp[w], mengapa iterasi kapasitas w harus berjalan MUNDUR dari W ke wt[i]?', 'multiple_choice', 10, 1),
    ('d4000000-0000-4000-8000-000000009442', 'c3000000-0000-4000-8000-000000000943', 'Berapa kompleksitas waktu untuk menghitung Longest Common Subsequence (LCS) dari dua string berukuran m dan n?', 'multiple_choice', 10, 2),
    ('d4000000-0000-4000-8000-000000009443', 'c3000000-0000-4000-8000-000000000943', 'Jika setiap submasalah Fibonacci(n) di-cache dengan memoization, berapa kompleksitas waktunya?', 'multiple_choice', 10, 3),
    ('d4000000-0000-4000-8000-000000010231', 'c3000000-0000-4000-8000-000000001022', 'Berapa kompleksitas waktu terburuk algoritma Knuth-Morris-Pratt (KMP) untuk mencari pola panjang M di teks panjang N?', 'multiple_choice', 10, 1),
    ('d4000000-0000-4000-8000-000000010232', 'c3000000-0000-4000-8000-000000001022', 'Apa fungsi tabel LPS (Longest Prefix Suffix) pada algoritma KMP?', 'multiple_choice', 10, 2),
    ('d4000000-0000-4000-8000-000000010233', 'c3000000-0000-4000-8000-000000001022', 'Mengapa pada Rabin-Karp tetap dilakukan pengecekan karakter saat nilai hash jendela sama dengan hash pola?', 'multiple_choice', 10, 3),
    ('d4000000-0000-4000-8000-000000010441', 'c3000000-0000-4000-8000-000000001043', 'Kompleksitas waktu untuk mencari apakah sebuah awalan (prefix) sepanjang L ada di dalam kamus berisi N kata menggunakan Trie adalah:', 'multiple_choice', 10, 1),
    ('d4000000-0000-4000-8000-000000010442', 'c3000000-0000-4000-8000-000000001043', 'Struktur data manakah yang paling efisien untuk fitur Autocomplete berbasis awalan kata?', 'multiple_choice', 10, 2),
    ('d4000000-0000-4000-8000-000000010443', 'c3000000-0000-4000-8000-000000001043', 'Keunggulan utama teknik Rolling Hash pada Rabin-Karp adalah:', 'multiple_choice', 10, 3)
  on conflict (id) do nothing;

  -- 5. 240 Opsi Jawaban Evaluasi
  insert into public.assessment_options (id, question_id, option_text, is_correct, position) values
    ('e5000000-0000-4000-8000-000000012311', 'd4000000-0000-4000-8000-000000001231', 'O(1) < O(log n) < O(n) < O(n log n) < O(n²)', true, 1),
    ('e5000000-0000-4000-8000-000000012312', 'd4000000-0000-4000-8000-000000001231', 'O(log n) < O(1) < O(n) < O(n²) < O(n log n)', false, 2),
    ('e5000000-0000-4000-8000-000000012313', 'd4000000-0000-4000-8000-000000001231', 'O(1) < O(n) < O(log n) < O(n log n) < O(n²)', false, 3),
    ('e5000000-0000-4000-8000-000000012314', 'd4000000-0000-4000-8000-000000001231', 'O(n) < O(n log n) < O(log n) < O(1) < O(n²)', false, 4),
    ('e5000000-0000-4000-8000-000000012321', 'd4000000-0000-4000-8000-000000001232', 'O(1)', false, 1),
    ('e5000000-0000-4000-8000-000000012322', 'd4000000-0000-4000-8000-000000001232', 'O(log n)', true, 2),
    ('e5000000-0000-4000-8000-000000012323', 'd4000000-0000-4000-8000-000000001232', 'O(n)', false, 3),
    ('e5000000-0000-4000-8000-000000012324', 'd4000000-0000-4000-8000-000000001232', 'O(n log n)', false, 4),
    ('e5000000-0000-4000-8000-000000012331', 'd4000000-0000-4000-8000-000000001233', 'Hanya batas atas asimtotik', false, 1),
    ('e5000000-0000-4000-8000-000000012332', 'd4000000-0000-4000-8000-000000001233', 'Hanya batas bawah asimtotik', false, 2),
    ('e5000000-0000-4000-8000-000000012333', 'd4000000-0000-4000-8000-000000001233', 'Batas ketat (atas dan bawah) asimtotik', true, 3),
    ('e5000000-0000-4000-8000-000000012334', 'd4000000-0000-4000-8000-000000001233', 'Kompleksitas memori statis', false, 4),
    ('e5000000-0000-4000-8000-000000014411', 'd4000000-0000-4000-8000-000000001441', 'O(n)', false, 1),
    ('e5000000-0000-4000-8000-000000014412', 'd4000000-0000-4000-8000-000000001441', 'O(n log n)', true, 2),
    ('e5000000-0000-4000-8000-000000014413', 'd4000000-0000-4000-8000-000000001441', 'O(n²)', false, 3),
    ('e5000000-0000-4000-8000-000000014414', 'd4000000-0000-4000-8000-000000001441', 'O(log n)', false, 4),
    ('e5000000-0000-4000-8000-000000014421', 'd4000000-0000-4000-8000-000000001442', 'O(1) karena tidak membuat array', false, 1),
    ('e5000000-0000-4000-8000-000000014422', 'd4000000-0000-4000-8000-000000001442', 'O(log n)', false, 2),
    ('e5000000-0000-4000-8000-000000014423', 'd4000000-0000-4000-8000-000000001442', 'O(n) karena kedalaman call stack', true, 3),
    ('e5000000-0000-4000-8000-000000014424', 'd4000000-0000-4000-8000-000000001442', 'O(n²)', false, 4),
    ('e5000000-0000-4000-8000-000000014431', 'd4000000-0000-4000-8000-000000001443', 'O(1)', true, 1),
    ('e5000000-0000-4000-8000-000000014432', 'd4000000-0000-4000-8000-000000001443', 'O(log n)', false, 2),
    ('e5000000-0000-4000-8000-000000014433', 'd4000000-0000-4000-8000-000000001443', 'O(n log n)', false, 3),
    ('e5000000-0000-4000-8000-000000014434', 'd4000000-0000-4000-8000-000000001443', 'O(√n)', false, 4),
    ('e5000000-0000-4000-8000-000000022311', 'd4000000-0000-4000-8000-000000002231', 'O(1)', true, 1),
    ('e5000000-0000-4000-8000-000000022312', 'd4000000-0000-4000-8000-000000002231', 'O(log n)', false, 2),
    ('e5000000-0000-4000-8000-000000022313', 'd4000000-0000-4000-8000-000000002231', 'O(n)', false, 3),
    ('e5000000-0000-4000-8000-000000022314', 'd4000000-0000-4000-8000-000000002231', 'O(n log n)', false, 4),
    ('e5000000-0000-4000-8000-000000022321', 'd4000000-0000-4000-8000-000000002232', 'Mengurutkan elemen dalam O(1)', false, 1),
    ('e5000000-0000-4000-8000-000000022322', 'd4000000-0000-4000-8000-000000002232', 'Mendeteksi adanya siklus (cycle) dan mencari titik tengah', true, 2),
    ('e5000000-0000-4000-8000-000000022323', 'd4000000-0000-4000-8000-000000002232', 'Mengonversi array menjadi stack', false, 3),
    ('e5000000-0000-4000-8000-000000022324', 'd4000000-0000-4000-8000-000000002232', 'Menghapus duplikat secara acak', false, 4),
    ('e5000000-0000-4000-8000-000000022331', 'd4000000-0000-4000-8000-000000002233', 'Lebih hemat memori', false, 1),
    ('e5000000-0000-4000-8000-000000022332', 'd4000000-0000-4000-8000-000000002233', 'Bisa menelusuri maju dan mundur serta menghapus node yang diketahui referensinya dalam O(1)', true, 2),
    ('e5000000-0000-4000-8000-000000022333', 'd4000000-0000-4000-8000-000000002233', 'Mendukung akses indeks acak O(1)', false, 3),
    ('e5000000-0000-4000-8000-000000022334', 'd4000000-0000-4000-8000-000000002233', 'Tidak membutuhkan pointer head', false, 4),
    ('e5000000-0000-4000-8000-000000024411', 'd4000000-0000-4000-8000-000000002441', 'Queue', false, 1),
    ('e5000000-0000-4000-8000-000000024412', 'd4000000-0000-4000-8000-000000002441', 'Stack', true, 2),
    ('e5000000-0000-4000-8000-000000024413', 'd4000000-0000-4000-8000-000000002441', 'Hash Set', false, 3),
    ('e5000000-0000-4000-8000-000000024414', 'd4000000-0000-4000-8000-000000002441', 'Binary Heap', false, 4),
    ('e5000000-0000-4000-8000-000000024421', 'd4000000-0000-4000-8000-000000002442', 'Tidak perlu menggeser seluruh elemen setelah elemen depan dihapus (tetap O(1))', true, 1),
    ('e5000000-0000-4000-8000-000000024422', 'd4000000-0000-4000-8000-000000002442', 'Menggandakan kapasitas setiap dequeue', false, 2),
    ('e5000000-0000-4000-8000-000000024423', 'd4000000-0000-4000-8000-000000002442', 'Menghapus kebutuhan indeks rear', false, 3),
    ('e5000000-0000-4000-8000-000000024424', 'd4000000-0000-4000-8000-000000002442', 'Selalu terurut menaik', false, 4),
    ('e5000000-0000-4000-8000-000000024431', 'd4000000-0000-4000-8000-000000002443', 'O(n)', false, 1),
    ('e5000000-0000-4000-8000-000000024432', 'd4000000-0000-4000-8000-000000002443', 'O(log n)', false, 2),
    ('e5000000-0000-4000-8000-000000024433', 'd4000000-0000-4000-8000-000000002443', 'O(1)', true, 3),
    ('e5000000-0000-4000-8000-000000024434', 'd4000000-0000-4000-8000-000000002443', 'O(n²)', false, 4),
    ('e5000000-0000-4000-8000-000000032311', 'd4000000-0000-4000-8000-000000003231', 'Selection Sort', false, 1),
    ('e5000000-0000-4000-8000-000000032312', 'd4000000-0000-4000-8000-000000003231', 'Insertion Sort', true, 2),
    ('e5000000-0000-4000-8000-000000032313', 'd4000000-0000-4000-8000-000000003231', 'Quick Sort terburuk', false, 3),
    ('e5000000-0000-4000-8000-000000032314', 'd4000000-0000-4000-8000-000000003231', 'Heap Sort', false, 4),
    ('e5000000-0000-4000-8000-000000032321', 'd4000000-0000-4000-8000-000000003232', 'Selalu berjalan dalam O(n)', false, 1),
    ('e5000000-0000-4000-8000-000000032322', 'd4000000-0000-4000-8000-000000003232', 'Tidak membutuhkan memori tambahan', false, 2),
    ('e5000000-0000-4000-8000-000000032323', 'd4000000-0000-4000-8000-000000003232', 'Mempertahankan urutan relatif elemen yang memiliki kunci bernilai sama', true, 3),
    ('e5000000-0000-4000-8000-000000032324', 'd4000000-0000-4000-8000-000000003232', 'Selalu menggunakan rekursi', false, 4),
    ('e5000000-0000-4000-8000-000000032331', 'd4000000-0000-4000-8000-000000003233', 'Array berukuran genap', false, 1),
    ('e5000000-0000-4000-8000-000000032332', 'd4000000-0000-4000-8000-000000003233', 'Elemen array sudah terurut (monotonic)', true, 2),
    ('e5000000-0000-4000-8000-000000032333', 'd4000000-0000-4000-8000-000000003233', 'Semua elemen bernilai positif', false, 3),
    ('e5000000-0000-4000-8000-000000032334', 'd4000000-0000-4000-8000-000000003233', 'Tidak ada elemen berulang', false, 4),
    ('e5000000-0000-4000-8000-000000034411', 'd4000000-0000-4000-8000-000000003441', 'Quick Sort', false, 1),
    ('e5000000-0000-4000-8000-000000034412', 'd4000000-0000-4000-8000-000000003441', 'Merge Sort', true, 2),
    ('e5000000-0000-4000-8000-000000034413', 'd4000000-0000-4000-8000-000000003441', 'Selection Sort', false, 3),
    ('e5000000-0000-4000-8000-000000034414', 'd4000000-0000-4000-8000-000000003441', 'Heap Sort', false, 4),
    ('e5000000-0000-4000-8000-000000034421', 'd4000000-0000-4000-8000-000000003442', 'Selalu pilih elemen pertama sebagai pivot', false, 1),
    ('e5000000-0000-4000-8000-000000034422', 'd4000000-0000-4000-8000-000000003442', 'Gunakan Randomized Pivot atau Median-of-Three', true, 2),
    ('e5000000-0000-4000-8000-000000034423', 'd4000000-0000-4000-8000-000000003442', 'Ubah array menjadi Linked List', false, 3),
    ('e5000000-0000-4000-8000-000000034424', 'd4000000-0000-4000-8000-000000003442', 'Hilangkan langkah partisi', false, 4),
    ('e5000000-0000-4000-8000-000000034431', 'd4000000-0000-4000-8000-000000003443', 'Ketika rentang nilai bilangan bulat k relatif kecil terhadap jumlah data n', true, 1),
    ('e5000000-0000-4000-8000-000000034432', 'd4000000-0000-4000-8000-000000003443', 'Ketika data berupa string dengan panjang tak terbatas', false, 2),
    ('e5000000-0000-4000-8000-000000034433', 'd4000000-0000-4000-8000-000000003443', 'Ketika membutuhkan memori O(1)', false, 3),
    ('e5000000-0000-4000-8000-000000034434', 'd4000000-0000-4000-8000-000000003443', 'Ketika data berisi bilangan desimal acak', false, 4),
    ('e5000000-0000-4000-8000-000000042311', 'd4000000-0000-4000-8000-000000004231', 'n!', false, 1),
    ('e5000000-0000-4000-8000-000000042312', 'd4000000-0000-4000-8000-000000004231', '2^n', true, 2),
    ('e5000000-0000-4000-8000-000000042313', 'd4000000-0000-4000-8000-000000004231', 'n²', false, 3),
    ('e5000000-0000-4000-8000-000000042314', 'd4000000-0000-4000-8000-000000004231', '2n', false, 4),
    ('e5000000-0000-4000-8000-000000042321', 'd4000000-0000-4000-8000-000000004232', 'Menghentikan program seketika', false, 1),
    ('e5000000-0000-4000-8000-000000042322', 'd4000000-0000-4000-8000-000000004232', 'Membersihkan pilihan cabang sebelumnya agar tidak mencemari cabang eksplorasi berikutnya', true, 2),
    ('e5000000-0000-4000-8000-000000042323', 'd4000000-0000-4000-8000-000000004232', 'Mengurutkan hasil akhir secara otomatis', false, 3),
    ('e5000000-0000-4000-8000-000000042324', 'd4000000-0000-4000-8000-000000004232', 'Menghapus base case', false, 4),
    ('e5000000-0000-4000-8000-000000042331', 'd4000000-0000-4000-8000-000000004233', '8', false, 1),
    ('e5000000-0000-4000-8000-000000042332', 'd4000000-0000-4000-8000-000000004233', '16', false, 2),
    ('e5000000-0000-4000-8000-000000042333', 'd4000000-0000-4000-8000-000000004233', '24', true, 3),
    ('e5000000-0000-4000-8000-000000042334', 'd4000000-0000-4000-8000-000000004233', '64', false, 4),
    ('e5000000-0000-4000-8000-000000044411', 'd4000000-0000-4000-8000-000000004441', 'Menambah kedalaman pohon keputusan', false, 1),
    ('e5000000-0000-4000-8000-000000044412', 'd4000000-0000-4000-8000-000000004441', 'Menghentikan penelusuran cabang lebih awal jika sudah dipastikan melanggar batasan', true, 2),
    ('e5000000-0000-4000-8000-000000044413', 'd4000000-0000-4000-8000-000000004441', 'Menyimpan seluruh cabang invalid ke database', false, 3),
    ('e5000000-0000-4000-8000-000000044414', 'd4000000-0000-4000-8000-000000004441', 'Mengganti base case dengan infinite loop', false, 4),
    ('e5000000-0000-4000-8000-000000044421', 'd4000000-0000-4000-8000-000000004442', 'Mengembalikan nilai 0 otomatis', false, 1),
    ('e5000000-0000-4000-8000-000000044422', 'd4000000-0000-4000-8000-000000004442', 'Stack Overflow karena pemanggilan berulang tanpa henti', true, 2),
    ('e5000000-0000-4000-8000-000000044423', 'd4000000-0000-4000-8000-000000004442', 'Berubah menjadi algoritma Greedy', false, 3),
    ('e5000000-0000-4000-8000-000000044424', 'd4000000-0000-4000-8000-000000004442', 'Kompleksitas turun menjadi O(1)', false, 4),
    ('e5000000-0000-4000-8000-000000044431', 'd4000000-0000-4000-8000-000000004443', 'r1 + c1 == r2 + c2 atau r1 - c1 == r2 - c2', true, 1),
    ('e5000000-0000-4000-8000-000000044432', 'd4000000-0000-4000-8000-000000004443', 'r1 * c1 == r2 * c2', false, 2),
    ('e5000000-0000-4000-8000-000000044433', 'd4000000-0000-4000-8000-000000004443', 'r1 == c2', false, 3),
    ('e5000000-0000-4000-8000-000000044434', 'd4000000-0000-4000-8000-000000004443', 'r1 - r2 == 2', false, 4),
    ('e5000000-0000-4000-8000-000000052311', 'd4000000-0000-4000-8000-000000005231', 'Stack', false, 1),
    ('e5000000-0000-4000-8000-000000052312', 'd4000000-0000-4000-8000-000000005231', 'Queue', true, 2),
    ('e5000000-0000-4000-8000-000000052313', 'd4000000-0000-4000-8000-000000005231', 'Min-Heap', false, 3),
    ('e5000000-0000-4000-8000-000000052314', 'd4000000-0000-4000-8000-000000005231', 'Disjoint Set', false, 4),
    ('e5000000-0000-4000-8000-000000052321', 'd4000000-0000-4000-8000-000000005232', 'In-Order Successor (nilai terkecil di subtree kanan)', true, 1),
    ('e5000000-0000-4000-8000-000000052322', 'd4000000-0000-4000-8000-000000005232', 'Node daun terjauh di kiri root', false, 2),
    ('e5000000-0000-4000-8000-000000052323', 'd4000000-0000-4000-8000-000000005232', 'Selalu nilai 0', false, 3),
    ('e5000000-0000-4000-8000-000000052324', 'd4000000-0000-4000-8000-000000005232', 'Parent dari root', false, 4),
    ('e5000000-0000-4000-8000-000000052331', 'd4000000-0000-4000-8000-000000005233', '0', false, 1),
    ('e5000000-0000-4000-8000-000000052332', 'd4000000-0000-4000-8000-000000005233', '1', true, 2),
    ('e5000000-0000-4000-8000-000000052333', 'd4000000-0000-4000-8000-000000005233', '2', false, 3),
    ('e5000000-0000-4000-8000-000000052334', 'd4000000-0000-4000-8000-000000005233', 'log n', false, 4),
    ('e5000000-0000-4000-8000-000000054411', 'd4000000-0000-4000-8000-000000005441', 'i + 1 dan i + 2', false, 1),
    ('e5000000-0000-4000-8000-000000054412', 'd4000000-0000-4000-8000-000000005441', '2i + 1 dan 2i + 2', true, 2),
    ('e5000000-0000-4000-8000-000000054413', 'd4000000-0000-4000-8000-000000005441', 'i / 2 dan i / 2 + 1', false, 3),
    ('e5000000-0000-4000-8000-000000054414', 'd4000000-0000-4000-8000-000000005441', '2i dan 2i - 1', false, 4),
    ('e5000000-0000-4000-8000-000000054421', 'd4000000-0000-4000-8000-000000005442', 'O(n)', true, 1),
    ('e5000000-0000-4000-8000-000000054422', 'd4000000-0000-4000-8000-000000005442', 'O(n log n)', false, 2),
    ('e5000000-0000-4000-8000-000000054423', 'd4000000-0000-4000-8000-000000005442', 'O(n²)', false, 3),
    ('e5000000-0000-4000-8000-000000054424', 'd4000000-0000-4000-8000-000000005442', 'O(log n)', false, 4),
    ('e5000000-0000-4000-8000-000000054431', 'd4000000-0000-4000-8000-000000005443', 'Dua buah Stack', false, 1),
    ('e5000000-0000-4000-8000-000000054432', 'd4000000-0000-4000-8000-000000005443', 'Satu Max-Heap untuk paruh bawah dan satu Min-Heap untuk paruh atas', true, 2),
    ('e5000000-0000-4000-8000-000000054433', 'd4000000-0000-4000-8000-000000005443', 'Satu Queue biasa', false, 3),
    ('e5000000-0000-4000-8000-000000054434', 'd4000000-0000-4000-8000-000000005443', 'Linked List tanpa pointer tail', false, 4),
    ('e5000000-0000-4000-8000-000000062311', 'd4000000-0000-4000-8000-000000006231', 'Stack Overflow', false, 1),
    ('e5000000-0000-4000-8000-000000062312', 'd4000000-0000-4000-8000-000000006231', 'Collision (Kolisi)', true, 2),
    ('e5000000-0000-4000-8000-000000062313', 'd4000000-0000-4000-8000-000000006231', 'Deadlock', false, 3),
    ('e5000000-0000-4000-8000-000000062314', 'd4000000-0000-4000-8000-000000006231', 'Segmentation Fault', false, 4),
    ('e5000000-0000-4000-8000-000000062321', 'd4000000-0000-4000-8000-000000006232', 'Separate Chaining', false, 1),
    ('e5000000-0000-4000-8000-000000062322', 'd4000000-0000-4000-8000-000000006232', 'Linear Probing', true, 2),
    ('e5000000-0000-4000-8000-000000062323', 'd4000000-0000-4000-8000-000000006232', 'AVL Rotation', false, 3),
    ('e5000000-0000-4000-8000-000000062324', 'd4000000-0000-4000-8000-000000006232', 'Binary Search', false, 4),
    ('e5000000-0000-4000-8000-000000062331', 'd4000000-0000-4000-8000-000000006233', 'O(1)', true, 1),
    ('e5000000-0000-4000-8000-000000062332', 'd4000000-0000-4000-8000-000000006233', 'O(log n)', false, 2),
    ('e5000000-0000-4000-8000-000000062333', 'd4000000-0000-4000-8000-000000006233', 'O(n)', false, 3),
    ('e5000000-0000-4000-8000-000000062334', 'd4000000-0000-4000-8000-000000006233', 'O(n log n)', false, 4),
    ('e5000000-0000-4000-8000-000000064411', 'd4000000-0000-4000-8000-000000006441', 'Array dan Stack', false, 1),
    ('e5000000-0000-4000-8000-000000064412', 'd4000000-0000-4000-8000-000000006441', 'Hash Table dan Doubly Linked List', true, 2),
    ('e5000000-0000-4000-8000-000000064413', 'd4000000-0000-4000-8000-000000006441', 'Binary Search Tree dan Queue', false, 3),
    ('e5000000-0000-4000-8000-000000064414', 'd4000000-0000-4000-8000-000000006441', 'Heap dan Trie', false, 4),
    ('e5000000-0000-4000-8000-000000064421', 'd4000000-0000-4000-8000-000000006442', 'Setiap kali ada 1 elemen dihapus', false, 1),
    ('e5000000-0000-4000-8000-000000064422', 'd4000000-0000-4000-8000-000000006442', 'Ketika Load Factor (n / kapasitas) melebihi ambang batas tertentu (misal 0.75)', true, 2),
    ('e5000000-0000-4000-8000-000000064423', 'd4000000-0000-4000-8000-000000006442', 'Saat semua kunci bernilai unik', false, 3),
    ('e5000000-0000-4000-8000-000000064424', 'd4000000-0000-4000-8000-000000006442', 'Hanya saat tabel kosong', false, 4),
    ('e5000000-0000-4000-8000-000000064431', 'd4000000-0000-4000-8000-000000006443', 'Dapat menghasilkan False Positive, tetapi tidak pernah False Negative', true, 1),
    ('e5000000-0000-4000-8000-000000064432', 'd4000000-0000-4000-8000-000000006443', 'Dapat menghasilkan False Negative, tetapi tidak pernah False Positive', false, 2),
    ('e5000000-0000-4000-8000-000000064433', 'd4000000-0000-4000-8000-000000006443', 'Mengembalikan nilai lengkap objek seperti Hash Map', false, 3),
    ('e5000000-0000-4000-8000-000000064434', 'd4000000-0000-4000-8000-000000006443', 'Membutuhkan O(n) waktu untuk setiap query', false, 4),
    ('e5000000-0000-4000-8000-000000072311', 'd4000000-0000-4000-8000-000000007231', 'Depth-First Search (DFS)', false, 1),
    ('e5000000-0000-4000-8000-000000072312', 'd4000000-0000-4000-8000-000000007231', 'Breadth-First Search (BFS)', true, 2),
    ('e5000000-0000-4000-8000-000000072313', 'd4000000-0000-4000-8000-000000007231', 'Topological Sort', false, 3),
    ('e5000000-0000-4000-8000-000000072314', 'd4000000-0000-4000-8000-000000007231', 'Kruskal', false, 4),
    ('e5000000-0000-4000-8000-000000072321', 'd4000000-0000-4000-8000-000000007232', 'O(V²)', false, 1),
    ('e5000000-0000-4000-8000-000000072322', 'd4000000-0000-4000-8000-000000007232', 'O(V + E)', true, 2),
    ('e5000000-0000-4000-8000-000000072323', 'd4000000-0000-4000-8000-000000007232', 'O(E log V)', false, 3),
    ('e5000000-0000-4000-8000-000000072324', 'd4000000-0000-4000-8000-000000007232', 'O(V * E)', false, 4),
    ('e5000000-0000-4000-8000-000000072331', 'd4000000-0000-4000-8000-000000007233', 'Graf tak berarah berbobot', false, 1),
    ('e5000000-0000-4000-8000-000000072332', 'd4000000-0000-4000-8000-000000007233', 'Directed Acyclic Graph (DAG)', true, 2),
    ('e5000000-0000-4000-8000-000000072333', 'd4000000-0000-4000-8000-000000007233', 'Graf lengkap (Complete Graph)', false, 3),
    ('e5000000-0000-4000-8000-000000072334', 'd4000000-0000-4000-8000-000000007233', 'Graf yang pasti memiliki siklus', false, 4),
    ('e5000000-0000-4000-8000-000000074411', 'd4000000-0000-4000-8000-000000007441', 'Karena memakan memori O(V³)', false, 1),
    ('e5000000-0000-4000-8000-000000074412', 'd4000000-0000-4000-8000-000000007441', 'Karena Dijkstra mengasumsikan jarak ke simpul yang sudah dikeluarkan dari Priority Queue tidak akan berkurang lagi', true, 2),
    ('e5000000-0000-4000-8000-000000074413', 'd4000000-0000-4000-8000-000000007441', 'Karena Dijkstra hanya bekerja pada Tree', false, 3),
    ('e5000000-0000-4000-8000-000000074414', 'd4000000-0000-4000-8000-000000007441', 'Karena tidak menggunakan Queue', false, 4),
    ('e5000000-0000-4000-8000-000000074421', 'd4000000-0000-4000-8000-000000007442', 'Adjacency Matrix', false, 1),
    ('e5000000-0000-4000-8000-000000074422', 'd4000000-0000-4000-8000-000000007442', 'Adjacency List', true, 2),
    ('e5000000-0000-4000-8000-000000074423', 'd4000000-0000-4000-8000-000000007442', 'Complete Matrix', false, 3),
    ('e5000000-0000-4000-8000-000000074424', 'd4000000-0000-4000-8000-000000007442', 'Incidence Matrix', false, 4),
    ('e5000000-0000-4000-8000-000000074431', 'd4000000-0000-4000-8000-000000007443', 'BFS', false, 1),
    ('e5000000-0000-4000-8000-000000074432', 'd4000000-0000-4000-8000-000000007443', 'Dijkstra', false, 2),
    ('e5000000-0000-4000-8000-000000074433', 'd4000000-0000-4000-8000-000000007443', 'Bellman-Ford', true, 3),
    ('e5000000-0000-4000-8000-000000074434', 'd4000000-0000-4000-8000-000000007443', 'Prim', false, 4),
    ('e5000000-0000-4000-8000-000000082311', 'd4000000-0000-4000-8000-000000008231', 'Durasi terpanjang terlebih dahulu', false, 1),
    ('e5000000-0000-4000-8000-000000082312', 'd4000000-0000-4000-8000-000000008231', 'Waktu mulai paling akhir', false, 2),
    ('e5000000-0000-4000-8000-000000082313', 'd4000000-0000-4000-8000-000000008231', 'Waktu selesai paling awal (earliest finish time)', true, 3),
    ('e5000000-0000-4000-8000-000000082314', 'd4000000-0000-4000-8000-000000008231', 'Acak berdasarkan nama aktivitas', false, 4),
    ('e5000000-0000-4000-8000-000000082321', 'd4000000-0000-4000-8000-000000008232', 'O(n)', false, 1),
    ('e5000000-0000-4000-8000-000000082322', 'd4000000-0000-4000-8000-000000008232', 'O(log n)', true, 2),
    ('e5000000-0000-4000-8000-000000082323', 'd4000000-0000-4000-8000-000000008232', 'O(n²)', false, 3),
    ('e5000000-0000-4000-8000-000000082324', 'd4000000-0000-4000-8000-000000008232', 'O(1)', false, 4),
    ('e5000000-0000-4000-8000-000000082331', 'd4000000-0000-4000-8000-000000008233', 'Enkripsi simetris', false, 1),
    ('e5000000-0000-4000-8000-000000082332', 'd4000000-0000-4000-8000-000000008233', 'Kompresi teks lossless dengan prefix code optimal', true, 2),
    ('e5000000-0000-4000-8000-000000082333', 'd4000000-0000-4000-8000-000000008233', 'Pencarian pola string', false, 3),
    ('e5000000-0000-4000-8000-000000082334', 'd4000000-0000-4000-8000-000000008233', 'Penyeimbangan AVL Tree', false, 4),
    ('e5000000-0000-4000-8000-000000084411', 'd4000000-0000-4000-8000-000000008441', 'V', false, 1),
    ('e5000000-0000-4000-8000-000000084412', 'd4000000-0000-4000-8000-000000008441', 'V - 1', true, 2),
    ('e5000000-0000-4000-8000-000000084413', 'd4000000-0000-4000-8000-000000008441', 'V + 1', false, 3),
    ('e5000000-0000-4000-8000-000000084414', 'd4000000-0000-4000-8000-000000008441', '2V', false, 4),
    ('e5000000-0000-4000-8000-000000084421', 'd4000000-0000-4000-8000-000000008442', 'Path Compression dan Union by Rank/Size', true, 1),
    ('e5000000-0000-4000-8000-000000084422', 'd4000000-0000-4000-8000-000000008442', 'Bubble Sort dan Binary Search', false, 2),
    ('e5000000-0000-4000-8000-000000084423', 'd4000000-0000-4000-8000-000000008442', 'Memoization dan Hashing', false, 3),
    ('e5000000-0000-4000-8000-000000084424', 'd4000000-0000-4000-8000-000000008442', 'Pre-Order dan Post-Order', false, 4),
    ('e5000000-0000-4000-8000-000000084431', 'd4000000-0000-4000-8000-000000008443', 'Fractional Knapsack', false, 1),
    ('e5000000-0000-4000-8000-000000084432', 'd4000000-0000-4000-8000-000000008443', 'Minimum Spanning Tree', false, 2),
    ('e5000000-0000-4000-8000-000000084433', 'd4000000-0000-4000-8000-000000008443', '0/1 Knapsack', true, 3),
    ('e5000000-0000-4000-8000-000000084434', 'd4000000-0000-4000-8000-000000008443', 'Activity Selection', false, 4),
    ('e5000000-0000-4000-8000-000000092311', 'd4000000-0000-4000-8000-000000009231', 'Randomness dan Uniqueness', false, 1),
    ('e5000000-0000-4000-8000-000000092312', 'd4000000-0000-4000-8000-000000009231', 'Optimal Substructure dan Overlapping Subproblems', true, 2),
    ('e5000000-0000-4000-8000-000000092313', 'd4000000-0000-4000-8000-000000009231', 'Sorting dan Hashing', false, 3),
    ('e5000000-0000-4000-8000-000000092314', 'd4000000-0000-4000-8000-000000009231', 'In-Place dan Unbounded', false, 4),
    ('e5000000-0000-4000-8000-000000092321', 'd4000000-0000-4000-8000-000000009232', 'Memoization memakai rekursi + cache, sedangkan Tabulation mengisi tabel secara iteratif dari base case', true, 1),
    ('e5000000-0000-4000-8000-000000092322', 'd4000000-0000-4000-8000-000000009232', 'Memoization selalu O(n²)', false, 2),
    ('e5000000-0000-4000-8000-000000092323', 'd4000000-0000-4000-8000-000000009232', 'Tabulation tidak bisa menggunakan array', false, 3),
    ('e5000000-0000-4000-8000-000000092324', 'd4000000-0000-4000-8000-000000009232', 'Keduanya selalu memakai Greedy', false, 4),
    ('e5000000-0000-4000-8000-000000092331', 'd4000000-0000-4000-8000-000000009233', 'Bubble Sort', false, 1),
    ('e5000000-0000-4000-8000-000000092332', 'd4000000-0000-4000-8000-000000009233', 'Dynamic Programming', true, 2),
    ('e5000000-0000-4000-8000-000000092333', 'd4000000-0000-4000-8000-000000009233', 'DFS tanpa visited', false, 3),
    ('e5000000-0000-4000-8000-000000092334', 'd4000000-0000-4000-8000-000000009233', 'Binary Search biasa', false, 4),
    ('e5000000-0000-4000-8000-000000094411', 'd4000000-0000-4000-8000-000000009441', 'Agar barang yang sama tidak dihitung lebih dari satu kali dalam iterasi baris yang sama', true, 1),
    ('e5000000-0000-4000-8000-000000094412', 'd4000000-0000-4000-8000-000000009441', 'Untuk mempercepat akses CPU cache menjadi O(1)', false, 2),
    ('e5000000-0000-4000-8000-000000094413', 'd4000000-0000-4000-8000-000000009441', 'Karena array 1D tidak bisa dibaca maju', false, 3),
    ('e5000000-0000-4000-8000-000000094414', 'd4000000-0000-4000-8000-000000009441', 'Agar menjadi Unbounded Knapsack', false, 4),
    ('e5000000-0000-4000-8000-000000094421', 'd4000000-0000-4000-8000-000000009442', 'O(m + n)', false, 1),
    ('e5000000-0000-4000-8000-000000094422', 'd4000000-0000-4000-8000-000000009442', 'O(m * n)', true, 2),
    ('e5000000-0000-4000-8000-000000094423', 'd4000000-0000-4000-8000-000000009442', 'O(2^(m+n))', false, 3),
    ('e5000000-0000-4000-8000-000000094424', 'd4000000-0000-4000-8000-000000009442', 'O(log(m * n))', false, 4),
    ('e5000000-0000-4000-8000-000000094431', 'd4000000-0000-4000-8000-000000009443', 'O(2^n)', false, 1),
    ('e5000000-0000-4000-8000-000000094432', 'd4000000-0000-4000-8000-000000009443', 'O(n)', true, 2),
    ('e5000000-0000-4000-8000-000000094433', 'd4000000-0000-4000-8000-000000009443', 'O(n²)', false, 3),
    ('e5000000-0000-4000-8000-000000094434', 'd4000000-0000-4000-8000-000000009443', 'O(n log n)', false, 4),
    ('e5000000-0000-4000-8000-000000102311', 'd4000000-0000-4000-8000-000000010231', 'O(N * M)', false, 1),
    ('e5000000-0000-4000-8000-000000102312', 'd4000000-0000-4000-8000-000000010231', 'O(N + M)', true, 2),
    ('e5000000-0000-4000-8000-000000102313', 'd4000000-0000-4000-8000-000000010231', 'O(N log M)', false, 3),
    ('e5000000-0000-4000-8000-000000102314', 'd4000000-0000-4000-8000-000000010231', 'O(M²)', false, 4),
    ('e5000000-0000-4000-8000-000000102321', 'd4000000-0000-4000-8000-000000010232', 'Mengurutkan karakter teks secara alfabetis', false, 1),
    ('e5000000-0000-4000-8000-000000102322', 'd4000000-0000-4000-8000-000000010232', 'Menentukan seberapa jauh indeks pola dapat digeser tanpa memundurkan pointer teks utama', true, 2),
    ('e5000000-0000-4000-8000-000000102323', 'd4000000-0000-4000-8000-000000010232', 'Menghapus spasi pada teks', false, 3),
    ('e5000000-0000-4000-8000-000000102324', 'd4000000-0000-4000-8000-000000010232', 'Mengompresi teks menjadi biner', false, 4),
    ('e5000000-0000-4000-8000-000000102331', 'd4000000-0000-4000-8000-000000010233', 'Untuk menghindari kesalahan akibat tabrakan hash (spurious hit)', true, 1),
    ('e5000000-0000-4000-8000-000000102332', 'd4000000-0000-4000-8000-000000010233', 'Karena Rolling Hash tidak akurat sama sekali', false, 2),
    ('e5000000-0000-4000-8000-000000102333', 'd4000000-0000-4000-8000-000000010233', 'Agar kompleksitas naik menjadi O(N*M)', false, 3),
    ('e5000000-0000-4000-8000-000000102334', 'd4000000-0000-4000-8000-000000010233', 'Untuk membalikkan string', false, 4),
    ('e5000000-0000-4000-8000-000000104411', 'd4000000-0000-4000-8000-000000010441', 'O(N)', false, 1),
    ('e5000000-0000-4000-8000-000000104412', 'd4000000-0000-4000-8000-000000010441', 'O(L)', true, 2),
    ('e5000000-0000-4000-8000-000000104413', 'd4000000-0000-4000-8000-000000010441', 'O(N * L)', false, 3),
    ('e5000000-0000-4000-8000-000000104414', 'd4000000-0000-4000-8000-000000010441', 'O(log N)', false, 4),
    ('e5000000-0000-4000-8000-000000104421', 'd4000000-0000-4000-8000-000000010442', 'Queue', false, 1),
    ('e5000000-0000-4000-8000-000000104422', 'd4000000-0000-4000-8000-000000010442', 'Trie (Prefix Tree)', true, 2),
    ('e5000000-0000-4000-8000-000000104423', 'd4000000-0000-4000-8000-000000010442', 'Bubble Sort Array', false, 3),
    ('e5000000-0000-4000-8000-000000104424', 'd4000000-0000-4000-8000-000000010442', 'Adjacency Matrix', false, 4),
    ('e5000000-0000-4000-8000-000000104431', 'd4000000-0000-4000-8000-000000010443', 'Menghitung hash substring jendela berikutnya dalam O(1) dari hash jendela sebelumnya', true, 1),
    ('e5000000-0000-4000-8000-000000104432', 'd4000000-0000-4000-8000-000000010443', 'Selalu bebas dari kolisi tanpa modulo', false, 2),
    ('e5000000-0000-4000-8000-000000104433', 'd4000000-0000-4000-8000-000000010443', 'Hanya membutuhkan 1 bit memori', false, 3),
    ('e5000000-0000-4000-8000-000000104434', 'd4000000-0000-4000-8000-000000010443', 'Tidak memerlukan panjang pola yang sama', false, 4)
  on conflict (id) do nothing;

  -- 6. Daftarkan seluruh siswa aktif ke 10 mata kuliah algoritma agar siap diakses
  for v_student_rec in select id from public.profiles where role = 'student' loop
    insert into public.course_members (course_id, student_id, status)
    select id, v_student_rec.id, 'active'
    from public.courses
    where code like 'NOC-ALG1%'
    on conflict (course_id, student_id) do nothing;
  end loop;
end $$;
