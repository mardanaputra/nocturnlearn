-- ====================================================================
-- NocturnLearn - Seed Data for Supabase (Optional)
-- Menambahkan contoh data kelas, modul, materi, tugas, dan evaluasi
-- ====================================================================

-- Catatan: Pastikan Anda telah membuat minimal 1 user di menu Authentication Supabase
-- sebelum menjalankan seed ini jika ingin mengaitkannya dengan akun auth Anda.

-- Contoh Kursus / Kelas
INSERT INTO public.courses (id, teacher_id, code, title, description, status)
SELECT 
  'c1111111-1111-1111-1111-111111111111',
  id,
  'NOC-ALGO1',
  'Algoritma & Struktur Data Lanjutan',
  'Mendalami konsep Binary Search Tree, Red-Black Tree, Graph Traversal (DFS/BFS), Dynamic Programming, dan implementasi efisien.',
  'published'
FROM public.profiles
WHERE role = 'teacher'
LIMIT 1
ON CONFLICT (code) DO NOTHING;

-- Modul / Sections
INSERT INTO public.course_sections (id, course_id, title, position)
VALUES 
  ('s1111111-1111-1111-1111-111111111111', 'c1111111-1111-1111-1111-111111111111', 'Modul 1: Fondasi Tree & Traversal', 1),
  ('s2222222-2222-2222-2222-222222222222', 'c1111111-1111-1111-1111-111111111111', 'Modul 2: Evaluasi & Proyek Implementasi', 2)
ON CONFLICT (id) DO NOTHING;

-- Learning Items (Materi & Tugas)
INSERT INTO public.learning_items (id, section_id, course_id, type, title, description, content, max_score, status, position)
VALUES
  (
    'i1111111-1111-1111-1111-111111111111',
    's1111111-1111-1111-1111-111111111111',
    'c1111111-1111-1111-1111-111111111111',
    'material',
    'Pengantar Binary Search Tree (BST) & Algoritma Penyeimbangan',
    'Memahami karakteristik BST, kompleksitas pencarian O(log n), serta rotasi pada AVL dan Red-Black Tree.',
    'Binary Search Tree (BST) adalah struktur data pohon biner di mana setiap node memenuhi kriteria: subtree kiri berisi nilai lebih kecil, dan subtree kanan lebih besar. Kompleksitas pencarian rata-rata adalah O(log n).',
    0,
    'published',
    1
  ),
  (
    'i2222222-2222-2222-2222-222222222222',
    's1111111-1111-1111-1111-111111111111',
    'c1111111-1111-1111-1111-111111111111',
    'activity',
    'Tugas Praktikum 1: Implementasi BST Traversal',
    'Implementasikan fungsi validasi BST dan 3 algoritma traversal (In-Order, Pre-Order, Post-Order).',
    'Instruksi: Buat class TreeNode, implementasikan fungsi isValidBST(root), serta lakukan traversal in-order secara rekursif.',
    100,
    'published',
    2
  ),
  (
    'i3333333-3333-3333-3333-333333333333',
    's2222222-2222-2222-2222-222222222222',
    'c1111111-1111-1111-1111-111111111111',
    'assessment',
    'Evaluasi 1: Uji Pemahaman Teori & Kompleksitas Algoritma',
    'Kuis pilihan ganda untuk menguji pemahaman konsep BST, Traversal, dan Kompleksitas Algoritma.',
    'Pilihlah salah satu jawaban yang paling tepat. Waktu pengerjaan adalah 20 menit.',
    30,
    'published',
    1
  )
ON CONFLICT (id) DO NOTHING;

-- Pertanyaan Kuis
INSERT INTO public.assessment_questions (id, learning_item_id, question_text, question_type, points, position)
VALUES
  ('q1111111-1111-1111-1111-111111111111', 'i3333333-3333-3333-3333-333333333333', 'Berapa kompleksitas waktu pencarian (search) terburuk (worst case) pada BST yang tidak seimbang?', 'multiple_choice', 10, 1),
  ('q2222222-2222-2222-2222-222222222222', 'i3333333-3333-3333-3333-333333333333', 'Jenis traversal mana yang menghasilkan urutan elemen terurut menaik (ascending) pada BST?', 'multiple_choice', 10, 2),
  ('q3333333-3333-3333-3333-333333333333', 'i3333333-3333-3333-3333-333333333333', 'Apa tujuan utama dari operasi rotasi pada AVL Tree?', 'multiple_choice', 10, 3)
ON CONFLICT (id) DO NOTHING;

-- Opsi Jawaban Pertanyaan 1
INSERT INTO public.assessment_options (id, question_id, option_text, is_correct, position)
VALUES
  ('o11', 'q1111111-1111-1111-1111-111111111111', 'O(1)', false, 1),
  ('o12', 'q1111111-1111-1111-1111-111111111111', 'O(log n)', false, 2),
  ('o13', 'q1111111-1111-1111-1111-111111111111', 'O(n)', true, 3),
  ('o14', 'q1111111-1111-1111-1111-111111111111', 'O(n log n)', false, 4)
ON CONFLICT (id) DO NOTHING;

-- Opsi Jawaban Pertanyaan 2
INSERT INTO public.assessment_options (id, question_id, option_text, is_correct, position)
VALUES
  ('o21', 'q2222222-2222-2222-2222-222222222222', 'Pre-Order Traversal', false, 1),
  ('o22', 'q2222222-2222-2222-2222-222222222222', 'In-Order Traversal', true, 2),
  ('o23', 'q2222222-2222-2222-2222-222222222222', 'Post-Order Traversal', false, 3),
  ('o24', 'q2222222-2222-2222-2222-222222222222', 'Level-Order Traversal', false, 4)
ON CONFLICT (id) DO NOTHING;

-- Opsi Jawaban Pertanyaan 3
INSERT INTO public.assessment_options (id, question_id, option_text, is_correct, position)
VALUES
  ('o31', 'q3333333-3333-3333-3333-333333333333', 'Mempertahankan perbedaan tinggi antarsubtree maksimal 1 sehingga operasi tetap O(log n)', true, 1),
  ('o32', 'q3333333-3333-3333-3333-333333333333', 'Mengubah BST menjadi B-Tree untuk keperluan penyimpanan disk', false, 2),
  ('o33', 'q3333333-3333-3333-3333-333333333333', 'Menghapus node duplikat secara otomatis', false, 3),
  ('o34', 'q3333333-3333-3333-3333-333333333333', 'Mengurangi pemakaian memori pointer node', false, 4)
ON CONFLICT (id) DO NOTHING;
