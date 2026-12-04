-- ====================================================================
-- NocturnLearn - Comprehensive Seed Data (SQL Editor / psql)
-- Mengisi data dummy untuk seluruh tabel LMS:
-- courses, course_members, course_sections, learning_items,
-- material_reads, submissions, assessment_questions,
-- assessment_options, assessment_attempts, assessment_answers, grades
-- ====================================================================

-- Prasyarat: Pastikan sudah ada minimal 1 user 'teacher' dan 1 user 'student'
-- di Supabase Auth / public.profiles (atau jalankan `npm run db:seed` untuk
-- otomatis membuat 6 akun Auth + seluruh data dummy sekaligus).

do $$
declare
  v_teacher_1 uuid;
  v_teacher_2 uuid;
  v_student_1 uuid;
  v_student_2 uuid;

  -- Fixed valid UUIDs (idempotent)
  c_algo uuid := '11111111-1111-4111-8111-111111111101';
  c_web  uuid := '11111111-1111-4111-8111-111111111102';
  c_db   uuid := '11111111-1111-4111-8111-111111111103';

  s_algo_1 uuid := '22222222-2222-4222-8222-222222222201';
  s_algo_2 uuid := '22222222-2222-4222-8222-222222222202';
  s_web_1  uuid := '22222222-2222-4222-8222-222222222203';
  s_db_1   uuid := '22222222-2222-4222-8222-222222222204';

  i_mat_1  uuid := '33333333-3333-4333-8333-333333333301';
  i_act_1  uuid := '33333333-3333-4333-8333-333333333302';
  i_quiz_1 uuid := '33333333-3333-4333-8333-333333333303';
  i_proj_1 uuid := '33333333-3333-4333-8333-333333333304';
  i_mat_2  uuid := '33333333-3333-4333-8333-333333333305';
  i_act_2  uuid := '33333333-3333-4333-8333-333333333306';
  i_mat_3  uuid := '33333333-3333-4333-8333-333333333307';

  q_1 uuid := '44444444-4444-4444-8444-444444444401';
  q_2 uuid := '44444444-4444-4444-8444-444444444402';
  q_3 uuid := '44444444-4444-4444-8444-444444444403';

  o_11 uuid := '55555555-5555-4555-8555-555555555101';
  o_12 uuid := '55555555-5555-4555-8555-555555555102';
  o_13 uuid := '55555555-5555-4555-8555-555555555103';
  o_14 uuid := '55555555-5555-4555-8555-555555555104';

  o_21 uuid := '55555555-5555-4555-8555-555555555201';
  o_22 uuid := '55555555-5555-4555-8555-555555555202';
  o_23 uuid := '55555555-5555-4555-8555-555555555203';
  o_24 uuid := '55555555-5555-4555-8555-555555555204';

  o_31 uuid := '55555555-5555-4555-8555-555555555301';
  o_32 uuid := '55555555-5555-4555-8555-555555555302';
  o_33 uuid := '55555555-5555-4555-8555-555555555303';
  o_34 uuid := '55555555-5555-4555-8555-555555555304';

  sub_1 uuid := '66666666-6666-4666-8666-666666666601';
  sub_2 uuid := '66666666-6666-4666-8666-666666666602';
  att_1 uuid := '77777777-7777-4777-8777-777777777701';
begin
  select id into v_teacher_1 from public.profiles where role = 'teacher' order by created_at asc limit 1;
  select id into v_teacher_2 from public.profiles where role = 'teacher' and id <> v_teacher_1 order by created_at asc limit 1;
  if v_teacher_2 is null then v_teacher_2 := v_teacher_1; end if;

  select id into v_student_1 from public.profiles where role = 'student' order by created_at asc limit 1;
  select id into v_student_2 from public.profiles where role = 'student' and id <> v_student_1 order by created_at asc limit 1;

  if v_teacher_1 is null then
    raise notice 'Tidak ditemukan akun pengajar di public.profiles. Buat user terlebih dahulu atau jalankan npm run db:seed.';
    return;
  end if;

  -- 1. Courses
  insert into public.courses (id, teacher_id, code, title, description, status)
  values
    (c_algo, v_teacher_1, 'NOC-ALGO1', 'Algoritma & Struktur Data Lanjutan', 'Mendalami konsep Binary Search Tree, Red-Black Tree, Graph Traversal (DFS/BFS), Dynamic Programming, dan implementasi efisien.', 'published'),
    (c_web,  v_teacher_1, 'NOC-WEB202', 'Pemrograman Web Modern (Next.js & Supabase)', 'Membangun aplikasi fullstack siap produksi dengan Next.js App Router, TypeScript, Tailwind CSS, dan PostgreSQL RLS.', 'published'),
    (c_db,   v_teacher_2, 'NOC-DB301', 'Desain Basis Data Relasional & Optimasi SQL', 'Normalisasi, indeks B-Tree, query plan profiling, dan penerapan Row Level Security untuk aplikasi multi-peran.', 'published')
  on conflict (code) do nothing;

  -- Resolve actual course IDs in case code already existed
  select id into c_algo from public.courses where code = 'NOC-ALGO1';
  select id into c_web  from public.courses where code = 'NOC-WEB202';
  select id into c_db   from public.courses where code = 'NOC-DB301';

  -- 2. Course Sections
  insert into public.course_sections (id, course_id, title, position)
  values
    (s_algo_1, c_algo, 'Modul 1: Fondasi Tree & Traversal', 1),
    (s_algo_2, c_algo, 'Modul 2: Evaluasi & Proyek Implementasi', 2),
    (s_web_1,  c_web,  'Modul 1: Next.js App Router & Autentikasi', 1),
    (s_db_1,   c_db,   'Modul 1: Arsitektur Relasional & RLS', 1)
  on conflict (id) do nothing;

  -- 3. Learning Items (Material, Activity, Project, Assessment)
  insert into public.learning_items (id, section_id, course_id, type, title, description, content, due_at, max_score, duration_minutes, status, position)
  values
    (i_mat_1, s_algo_1, c_algo, 'material', 'Pengantar Binary Search Tree (BST) & Algoritma Penyeimbangan', 'Memahami karakteristik BST, kompleksitas pencarian O(log n), serta rotasi pada AVL dan Red-Black Tree.', 'Binary Search Tree (BST) adalah struktur data pohon biner di mana setiap node memenuhi kriteria: subtree kiri berisi nilai lebih kecil, dan subtree kanan lebih besar. Kompleksitas pencarian rata-rata adalah O(log n).', null, 0, null, 'published', 1),
    (i_act_1, s_algo_1, c_algo, 'activity', 'Tugas Praktikum 1: Implementasi BST Traversal & Validasi', 'Implementasikan fungsi validasi BST dan 3 algoritma traversal (In-Order, Pre-Order, Post-Order).', 'Instruksi: Buat class TreeNode, implementasikan fungsi isValidBST(root), serta lakukan traversal in-order secara rekursif atau iteratif.', now() + interval '14 days', 100, null, 'published', 2),
    (i_quiz_1, s_algo_2, c_algo, 'assessment', 'Evaluasi 1: Uji Pemahaman Teori & Kompleksitas Algoritma', 'Kuis pilihan ganda untuk menguji pemahaman konsep BST, Traversal, dan Kompleksitas Algoritma.', 'Pilihlah salah satu jawaban yang paling tepat. Nilai dihitung otomatis saat pengumpulan.', now() + interval '21 days', 30, 20, 'published', 1),
    (i_proj_1, s_algo_2, c_algo, 'project', 'Proyek Capstone: Mini Search Indexer dengan Inverted Index & Trie', 'Bangun sistem pengindeks dokumen teks berbasis Trie dan Inverted Index.', 'Spesifikasi Proyek: baca sekumpulan file teks, lakukan tokenisasi, bangun Inverted Index, dan laporkan performa pencarian.', now() + interval '30 days', 100, null, 'published', 2),
    (i_mat_2, s_web_1, c_web, 'material', 'Arsitektur Server & Client Components di Next.js', 'Membedakan kapan menggunakan React Server Components dan Client Components secara optimal.', 'Gunakan Server Components untuk akses data awal dan Client Components untuk interaktivitas state dan event handler.', null, 0, null, 'published', 1),
    (i_act_2, s_web_1, c_web, 'activity', 'Tugas 1: Integrasi Autentikasi Supabase Auth', 'Implementasikan halaman login, registrasi siswa, dan proteksi dashboard berdasarkan role.', 'Lampirkan tautan repositori atau arsip kode proyek yang telah terhubung ke Supabase Auth.', now() + interval '10 days', 100, null, 'published', 2),
    (i_mat_3, s_db_1, c_db, 'material', 'Penerapan Row Level Security (RLS) pada PostgreSQL', 'Mengamankan data per baris agar siswa hanya mengakses submission dan nilainya sendiri.', 'Aktifkan RLS pada setiap tabel publik dan definisikan policy SELECT/INSERT/UPDATE berbasis auth.uid().', null, 0, null, 'published', 1)
  on conflict (id) do nothing;

  -- 4. Assessment Questions & Options (Total 30 poin)
  insert into public.assessment_questions (id, learning_item_id, question_text, question_type, points, position)
  values
    (q_1, i_quiz_1, 'Berapa kompleksitas waktu pencarian (search) terburuk (worst case) pada BST biasa yang tidak seimbang?', 'multiple_choice', 10, 1),
    (q_2, i_quiz_1, 'Jenis traversal pohon biner mana yang menghasilkan urutan elemen terurut menaik (ascending) pada BST?', 'multiple_choice', 10, 2),
    (q_3, i_quiz_1, 'Apa tujuan utama dari operasi rotasi pada AVL Tree?', 'multiple_choice', 10, 3)
  on conflict (id) do nothing;

  insert into public.assessment_options (id, question_id, option_text, is_correct, position)
  values
    (o_11, q_1, 'O(1)', false, 1),
    (o_12, q_1, 'O(log n)', false, 2),
    (o_13, q_1, 'O(n)', true, 3),
    (o_14, q_1, 'O(n log n)', false, 4),

    (o_21, q_2, 'Pre-Order Traversal', false, 1),
    (o_22, q_2, 'In-Order Traversal', true, 2),
    (o_23, q_2, 'Post-Order Traversal', false, 3),
    (o_24, q_2, 'Level-Order Traversal', false, 4),

    (o_31, q_3, 'Mempertahankan perbedaan tinggi antarsubtree maksimal 1 sehingga operasi tetap O(log n)', true, 1),
    (o_32, q_3, 'Mengubah BST menjadi B-Tree untuk keperluan penyimpanan disk', false, 2),
    (o_33, q_3, 'Menghapus node duplikat secara otomatis', false, 3),
    (o_34, q_3, 'Mengurangi pemakaian memori pointer node', false, 4)
  on conflict (id) do nothing;

  -- 5. Enrollments, Reads, Submissions, Attempts & Grades (if students exist)
  if v_student_1 is not null then
    insert into public.course_members (course_id, student_id, status)
    values
      (c_algo, v_student_1, 'active'),
      (c_web,  v_student_1, 'active'),
      (c_db,   v_student_1, 'active')
    on conflict (course_id, student_id) do nothing;

    insert into public.material_reads (learning_item_id, student_id)
    values (i_mat_1, v_student_1)
    on conflict (learning_item_id, student_id) do nothing;

    insert into public.submissions (id, learning_item_id, student_id, text_response, file_path, file_name, status)
    values (
      sub_1,
      i_act_1,
      v_student_1,
      'Berikut adalah implementasi BST Traversal dan Validasi menggunakan TypeScript beserta unit test untuk 10 edge case.',
      v_student_1::text || '/bst-traversal-siti.zip',
      'bst-traversal-siti.zip',
      'graded'
    )
    on conflict (learning_item_id, student_id) do nothing;

    insert into public.assessment_attempts (id, learning_item_id, student_id, started_at, submitted_at, score, max_score, status)
    values (att_1, i_quiz_1, v_student_1, now() - interval '1 day', now() - interval '23 hours', 30, 30, 'completed')
    on conflict (id) do nothing;

    insert into public.assessment_answers (attempt_id, question_id, selected_option_id, is_correct, points_awarded)
    values
      (att_1, q_1, o_13, true, 10),
      (att_1, q_2, o_22, true, 10),
      (att_1, q_3, o_31, true, 10)
    on conflict (attempt_id, question_id) do nothing;

    insert into public.grades (course_id, learning_item_id, student_id, submission_id, score, max_score, feedback, graded_by)
    values (
      c_algo, i_act_1, v_student_1, sub_1, 95, 100,
      'Implementasi sangat rapi, penanganan kasus boundary tree kosong dan satu node sangat baik.',
      v_teacher_1
    )
    on conflict (learning_item_id, student_id) do nothing;

    insert into public.grades (course_id, learning_item_id, student_id, attempt_id, score, max_score, feedback, graded_by)
    values (
      c_algo, i_quiz_1, v_student_1, att_1, 30, 30,
      'Skor sempurna dari evaluasi otomatis pilihan ganda.',
      v_teacher_1
    )
    on conflict (learning_item_id, student_id) do nothing;
  end if;

  if v_student_2 is not null then
    insert into public.course_members (course_id, student_id, status)
    values (c_algo, v_student_2, 'active')
    on conflict (course_id, student_id) do nothing;

    insert into public.submissions (id, learning_item_id, student_id, text_response, file_path, file_name, status)
    values (
      sub_2,
      i_act_1,
      v_student_2,
      'Telah mengimplementasikan BST dalam Python dengan modul unittest.',
      v_student_2::text || '/bst_ahmad.py',
      'bst_ahmad.py',
      'submitted'
    )
    on conflict (learning_item_id, student_id) do nothing;
  end if;
end $$;
