import {
  UserProfile,
  Course,
  CourseMember,
  CourseSection,
  LearningItem,
  LearningItemType,
  Submission,
  AssessmentQuestion,
  AssessmentAttempt,
  Grade,
  MaterialRead,
  StudentActivityLog,
  MaterialActivity,
} from '@/types';
import algoCatalog from './algorithm-courses.json';

export const INITIAL_PROFILES: UserProfile[] = [
  {
    id: 'user-teacher-1',
    full_name: 'Budi Santoso, M.Kom',
    email: 'budi@nocturnlearn.id',
    role: 'teacher',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    bio: 'Dosen Teknik Informatika dengan fokus Software Engineering & Web Systems.',
    created_at: '2026-01-10T08:00:00Z',
  },
  {
    id: 'user-teacher-2',
    full_name: 'Dewi Lestari, S.T, M.T',
    email: 'dewi@nocturnlearn.id',
    role: 'teacher',
    avatar_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80',
    bio: 'Pengajar Rekayasa Perangkat Lunak dan Basis Data Relasional.',
    created_at: '2026-01-12T08:00:00Z',
  },
  {
    id: 'user-student-1',
    full_name: 'Siti Rahma',
    email: 'siti@nocturnlearn.id',
    role: 'student',
    avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    bio: 'Mahasiswa Teknik Informatika Semester 5.',
    created_at: '2026-02-01T08:00:00Z',
  },
  {
    id: 'user-student-2',
    full_name: 'Ahmad Fauzan',
    email: 'ahmad@nocturnlearn.id',
    role: 'student',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    bio: 'Mahasiswa antusias di bidang backend engineering.',
    created_at: '2026-02-02T08:00:00Z',
  },
  {
    id: 'user-student-3',
    full_name: 'Rizky Pratama',
    email: 'rizky@nocturnlearn.id',
    role: 'student',
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
    bio: 'Mahasiswa peminat UI/UX dan frontend performance.',
    created_at: '2026-02-05T08:00:00Z',
  },
  {
    id: 'user-admin-1',
    full_name: 'Administrator Nocturn',
    email: 'admin@nocturnlearn.id',
    role: 'admin',
    avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80',
    bio: 'Pengawas sistem dan pengelola hak akses NocturnLearn.',
    created_at: '2026-01-01T00:00:00Z',
  },
];

export const INITIAL_COURSES: Course[] = [
  {
    id: 'course-1',
    teacher_id: 'user-teacher-1',
    teacher_name: 'Budi Santoso, M.Kom',
    code: 'NOC-ALGO1',
    title: 'Algoritma & Struktur Data Lanjutan',
    description: 'Mendalami konsep Binary Search Tree, Red-Black Tree, Graph Traversal (DFS/BFS), Dynamic Programming, dan implementasi efisien.',
    status: 'published',
    created_at: '2026-02-10T09:00:00Z',
  },
  {
    id: 'course-2',
    teacher_id: 'user-teacher-1',
    teacher_name: 'Budi Santoso, M.Kom',
    code: 'NOC-WEB202',
    title: 'Pemrograman Web Modern (Next.js & Supabase)',
    description: 'Membangun aplikasi fullstack siap produksi dengan Next.js App Router, TypeScript, Tailwind CSS, PostgreSQL RLS, dan arsitektur modular.',
    status: 'published',
    created_at: '2026-02-15T10:00:00Z',
  },
  {
    id: 'course-3',
    teacher_id: 'user-teacher-2',
    teacher_name: 'Dewi Lestari, S.T, M.T',
    code: 'NOC-DB301',
    title: 'Desain Basis Data Relasional & Optimasi SQL',
    description: 'Normalisasi, skema indexer, partitioning, query plan profiling, dan penerapan Row Level Security untuk aplikasi berskala besar.',
    status: 'published',
    created_at: '2026-02-20T11:00:00Z',
  },
];

export const INITIAL_MEMBERS: CourseMember[] = [
  {
    id: 'mem-1',
    course_id: 'course-1',
    student_id: 'user-student-1',
    student_name: 'Siti Rahma',
    student_email: 'siti@nocturnlearn.id',
    status: 'active',
    joined_at: '2026-02-11T10:00:00Z',
  },
  {
    id: 'mem-2',
    course_id: 'course-1',
    student_id: 'user-student-2',
    student_name: 'Ahmad Fauzan',
    student_email: 'ahmad@nocturnlearn.id',
    status: 'active',
    joined_at: '2026-02-11T11:00:00Z',
  },
  {
    id: 'mem-3',
    course_id: 'course-1',
    student_id: 'user-student-3',
    student_name: 'Rizky Pratama',
    student_email: 'rizky@nocturnlearn.id',
    status: 'active',
    joined_at: '2026-02-12T09:30:00Z',
  },
  {
    id: 'mem-4',
    course_id: 'course-2',
    student_id: 'user-student-1',
    student_name: 'Siti Rahma',
    student_email: 'siti@nocturnlearn.id',
    status: 'active',
    joined_at: '2026-02-16T08:15:00Z',
  },
];

export const INITIAL_SECTIONS: CourseSection[] = [
  {
    id: 'sec-1',
    course_id: 'course-1',
    title: 'Modul 1: Fondasi Tree & Traversal',
    position: 1,
    created_at: '2026-02-10T09:10:00Z',
  },
  {
    id: 'sec-2',
    course_id: 'course-1',
    title: 'Modul 2: Evaluasi & Proyek Implementasi',
    position: 2,
    created_at: '2026-02-10T09:15:00Z',
  },
  {
    id: 'sec-3',
    course_id: 'course-2',
    title: 'Modul 1: Next.js App Router & SSR',
    position: 1,
    created_at: '2026-02-15T10:05:00Z',
  },
];

export const INITIAL_ITEMS: LearningItem[] = [
  {
    id: 'item-video-sejarah-algo',
    section_id: 'sec-1',
    course_id: 'course-1',
    type: 'material',
    title: 'Video Pembelajaran: Sejarah Algoritma',
    description: 'Mengenal asal-usul kata algoritma dari Muhammad ibn Musa al-Khwarizmi hingga perannya dalam komputasi modern.',
    content: `## Sejarah Singkat Algoritma

Tonton video pengantar di atas untuk memahami bagaimana istilah **algoritma** lahir dari nama ilmuwan matematika **Muhammad ibn Musa al-Khwarizmi** pada abad ke-9 dan berkembang menjadi fondasi seluruh perangkat lunak serta struktur data modern.

### Poin Penting:
- Asal-usul istilah *Algorismi* / *Algorithm* dari karya al-Khwarizmi tentang sistem desimal dan langkah penyelesaian sistematis.
- Evolusi algoritma dari perhitungan matematis manual hingga instruksi terstruktur pada komputer modern.
- Mengapa efisiensi algoritma menjadi kunci sebelum mempelajari struktur data seperti Binary Search Tree.`,
    video_url: 'https://youtube.com/shorts/QT3ZDNoObpc',
    max_score: 0,
    status: 'published',
    position: 0,
    created_at: '2026-02-10T09:45:00Z',
  },
  {
    id: 'item-1',
    section_id: 'sec-1',
    course_id: 'course-1',
    type: 'material',
    title: 'Pengantar Binary Search Tree (BST) & Algoritma Penyeimbangan',
    description: 'Memahami karakteristik BST, kompleksitas pencarian O(log n), serta rotasi pada AVL dan Red-Black Tree.',
    content: `## Ringkasan Konsep

Binary Search Tree (BST) adalah struktur data pohon biner di mana setiap node memenuhi kriteria:
1. Subtree kiri hanya berisi nilai yang lebih kecil dari node induk.
2. Subtree kanan hanya berisi nilai yang lebih besar dari node induk.
3. Kedua subtree kiri dan kanan juga harus merupakan Binary Search Tree.

### Kompleksitas Waktu:
- **Best / Average Case:** O(log n) untuk operasi insert, search, dan delete.
- **Worst Case (Degenerate Tree):** O(n), misal ketika data dimasukkan dalam keadaan terurut.

Oleh karena itu, pohon seimbang (*Self-balancing trees*) seperti AVL Tree atau Red-Black Tree digunakan untuk menjamin performa tetap O(log n).

### Bacaan Tambahan:
- Silakan pelajari visualisasi interaktif pada [Visualgo Binary Search Tree](https://visualgo.net/en/bst).`,
    file_url: 'https://example.com/assets/handout-bst-nocturn.pdf',
    file_name: 'handout-bst-nocturn.pdf',
    max_score: 0,
    status: 'published',
    position: 1,
    created_at: '2026-02-10T10:00:00Z',
  },
  {
    id: 'item-2',
    section_id: 'sec-1',
    course_id: 'course-1',
    type: 'activity',
    title: 'Tugas Praktikum 1: Implementasi BST Traversal & Validasi',
    description: 'Implementasikan fungsi validasi BST dan 3 algoritma traversal (In-Order, Pre-Order, Post-Order) dalam bahasa pilihan.',
    content: `### Instruksi Tugas:
1. Buat class atau struktur data TreeNode.
2. Implementasikan fungsi \`isValidBST(root)\` yang mengembalikan boolean.
3. Implementasikan traversal In-Order secara rekursif atau iteratif.
4. Lampirkan berkas kode sumber (.zip/.py/.ts/.cpp) dan tuliskan penjelasan singkat pada kolom teks respon.
5. Perhatikan tenggat waktu pengumpulan. Keterlambatan akan ditandai oleh sistem.`,
    due_at: '2026-12-01T23:59:59Z',
    max_score: 100,
    status: 'published',
    position: 2,
    created_at: '2026-02-10T10:30:00Z',
  },
  {
    id: 'item-3',
    section_id: 'sec-2',
    course_id: 'course-1',
    type: 'assessment',
    title: 'Evaluasi 1: Uji Pemahaman Teori & Kompleksitas Algoritma',
    description: 'Kuis pilihan ganda untuk menguji pemahaman konsep BST, Traversal, dan Kompleksitas Algoritma.',
    content: 'Kerjakan soal pilihan ganda berikut. Waktu pengerjaan adalah 20 menit. Nilai akan dihitung secara otomatis saat pengumpulan.',
    due_at: '2026-12-05T23:59:59Z',
    max_score: 30,
    duration_minutes: 20,
    status: 'published',
    position: 1,
    created_at: '2026-02-10T11:00:00Z',
  },
  {
    id: 'item-4',
    section_id: 'sec-2',
    course_id: 'course-1',
    type: 'project',
    title: 'Proyek Capstone: Mini Search Indexer dengan Inverted Index & Trie',
    description: 'Bangun sistem pengindeks dokumen teks berbasis Trie dan Inverted Index untuk pencarian kata kunci cepat.',
    content: `### Spesifikasi Proyek:
- Membaca sekumpulan dokumen teks (.txt/markdown).
- Tokenisasi, case folding, dan stemming sederhana.
- Membangun Inverted Index dengan pointer baris dan frekuensi term.
- Evaluasi kecepatan query pencarian multi-kata.
- Kumpulkan repositori Git atau berkas proyek beserta laporan PDF pengujian.`,
    due_at: '2026-12-20T23:59:59Z',
    max_score: 100,
    status: 'published',
    position: 2,
    created_at: '2026-02-10T11:30:00Z',
  },
];

export const INITIAL_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 'q-1',
    learning_item_id: 'item-3',
    question_text: 'Berapa kompleksitas waktu pencarian (search) terburuk (worst case) pada Binary Search Tree biasa yang tidak seimbang?',
    question_type: 'multiple_choice',
    points: 10,
    position: 1,
    options: [
      { id: 'opt-1-1', question_id: 'q-1', option_text: 'O(1)', is_correct: false, position: 1 },
      { id: 'opt-1-2', question_id: 'q-1', option_text: 'O(log n)', is_correct: false, position: 2 },
      { id: 'opt-1-3', question_id: 'q-1', option_text: 'O(n)', is_correct: true, position: 3 },
      { id: 'opt-1-4', question_id: 'q-1', option_text: 'O(n log n)', is_correct: false, position: 4 },
    ],
  },
  {
    id: 'q-2',
    learning_item_id: 'item-3',
    question_text: 'Jenis penelusuran (traversal) pohon biner mana yang menghasilkan urutan elemen terurut menaik (ascending) pada BST?',
    question_type: 'multiple_choice',
    points: 10,
    position: 2,
    options: [
      { id: 'opt-2-1', question_id: 'q-2', option_text: 'Pre-Order Traversal', is_correct: false, position: 1 },
      { id: 'opt-2-2', question_id: 'q-2', option_text: 'In-Order Traversal', is_correct: true, position: 2 },
      { id: 'opt-2-3', question_id: 'q-2', option_text: 'Post-Order Traversal', is_correct: false, position: 3 },
      { id: 'opt-2-4', question_id: 'q-2', option_text: 'Level-Order Traversal', is_correct: false, position: 4 },
    ],
  },
  {
    id: 'q-3',
    learning_item_id: 'item-3',
    question_text: 'Apa tujuan utama dari operasi penyeimbangan (rotasi) pada AVL Tree?',
    question_type: 'multiple_choice',
    points: 10,
    position: 3,
    options: [
      { id: 'opt-3-1', question_id: 'q-3', option_text: 'Mempertahankan perbedaan tinggi antarsubtree maksimal 1 sehingga operasi tetap O(log n)', is_correct: true, position: 1 },
      { id: 'opt-3-2', question_id: 'q-3', option_text: 'Mengubah BST menjadi B-Tree untuk keperluan penyimpanan disk', is_correct: false, position: 2 },
      { id: 'opt-3-3', question_id: 'q-3', option_text: 'Menghapus node duplikat secara otomatis', is_correct: false, position: 3 },
      { id: 'opt-3-4', question_id: 'q-3', option_text: 'Mengurangi pemakaian memori pointer node', is_correct: false, position: 4 },
    ],
  },
];

export const INITIAL_SUBMISSIONS: Submission[] = [
  {
    id: 'sub-1',
    learning_item_id: 'item-2',
    student_id: 'user-student-1',
    student_name: 'Siti Rahma',
    text_response: 'Berikut adalah implementasi BST Traversal dan Validasi menggunakan TypeScript. Kode telah diuji terhadap 10 edge case termasuk duplikat dan single-node.',
    file_path: '/uploads/bst-traversal-siti.zip',
    file_name: 'bst-traversal-siti.zip',
    submitted_at: '2026-11-14T14:30:00Z',
    status: 'graded',
  },
  {
    id: 'sub-2',
    learning_item_id: 'item-2',
    student_id: 'user-student-2',
    student_name: 'Ahmad Fauzan',
    text_response: 'Telah mengimplementasikan BST dalam Python dengan test suite unittest.',
    file_path: '/uploads/bst_ahmad.py',
    file_name: 'bst_ahmad.py',
    submitted_at: '2026-11-15T18:10:00Z',
    status: 'submitted',
  },
];

export const INITIAL_ATTEMPTS: AssessmentAttempt[] = [
  {
    id: 'att-1',
    learning_item_id: 'item-3',
    student_id: 'user-student-1',
    student_name: 'Siti Rahma',
    started_at: '2026-11-15T09:00:00Z',
    submitted_at: '2026-11-15T09:12:30Z',
    score: 30,
    max_score: 30,
    status: 'completed',
  },
];

export const INITIAL_GRADES: Grade[] = [
  {
    id: 'grd-1',
    course_id: 'course-1',
    learning_item_id: 'item-2',
    item_title: 'Tugas Praktikum 1: Implementasi BST Traversal & Validasi',
    item_type: 'activity',
    student_id: 'user-student-1',
    student_name: 'Siti Rahma',
    student_email: 'siti@nocturnlearn.id',
    submission_id: 'sub-1',
    score: 95,
    max_score: 100,
    feedback: 'Implementasi sangat rapi, penanganan kasus boundary tree kosong dan satu node sangat baik. Teruskan kualitas kode yang terstruktur!',
    graded_by: 'user-teacher-1',
    graded_at: '2026-11-15T10:00:00Z',
  },
  {
    id: 'grd-2',
    course_id: 'course-1',
    learning_item_id: 'item-3',
    item_title: 'Evaluasi 1: Uji Pemahaman Teori & Kompleksitas Algoritma',
    item_type: 'assessment',
    student_id: 'user-student-1',
    student_name: 'Siti Rahma',
    student_email: 'siti@nocturnlearn.id',
    attempt_id: 'att-1',
    score: 30,
    max_score: 30,
    feedback: 'Skor sempurna dari evaluasi otomatis pilihan ganda.',
    graded_by: 'system',
    graded_at: '2026-11-15T09:12:30Z',
  },
];

export const INITIAL_READS: MaterialRead[] = [
  {
    id: 'read-1',
    learning_item_id: 'item-1',
    student_id: 'user-student-1',
    completed_at: '2026-11-14T10:00:00Z',
  },
  {
    id: 'read-2',
    learning_item_id: 'item-video-sejarah-algo',
    student_id: 'user-student-1',
    completed_at: '2026-11-14T09:15:00Z',
  },
];

export const INITIAL_ACTIVITY_LOGS: StudentActivityLog[] = [
  {
    id: 'act-global-siti',
    student_id: 'user-student-1',
    login_count: 8,
    login_seconds: 2640,
    last_login_at: '2026-12-07T08:30:00Z',
    last_active_at: '2026-12-07T09:14:00Z',
  },
  {
    id: 'act-c1-siti',
    student_id: 'user-student-1',
    course_id: 'course-1',
    login_count: 5,
    login_seconds: 1320,
    last_login_at: '2026-12-07T08:30:00Z',
    last_active_at: '2026-12-07T08:52:00Z',
  },
  {
    id: 'act-global-ahmad',
    student_id: 'user-student-2',
    login_count: 4,
    login_seconds: 960,
    last_login_at: '2026-12-06T19:10:00Z',
    last_active_at: '2026-12-06T19:26:00Z',
  },
  {
    id: 'act-c1-ahmad',
    student_id: 'user-student-2',
    course_id: 'course-1',
    login_count: 3,
    login_seconds: 450,
    last_login_at: '2026-12-06T19:10:00Z',
    last_active_at: '2026-12-06T19:18:00Z',
  },
  {
    id: 'act-global-rizky',
    student_id: 'user-student-3',
    login_count: 2,
    login_seconds: 240,
    last_login_at: '2026-12-05T14:05:00Z',
    last_active_at: '2026-12-05T14:09:00Z',
  },
  {
    id: 'act-c1-rizky',
    student_id: 'user-student-3',
    course_id: 'course-1',
    login_count: 1,
    login_seconds: 95,
    last_login_at: '2026-12-05T14:05:00Z',
    last_active_at: '2026-12-05T14:06:35Z',
  },
];

export const INITIAL_MATERIAL_ACTIVITIES: MaterialActivity[] = [
  {
    id: 'mat-act-1',
    course_id: 'course-1',
    learning_item_id: 'item-video-sejarah-algo',
    student_id: 'user-student-1',
    opened_count: 3,
    checked: true,
    open_seconds: 185,
    video_watch_seconds: 145,
    last_opened_at: '2026-12-07T08:40:00Z',
  },
  {
    id: 'mat-act-2',
    course_id: 'course-1',
    learning_item_id: 'item-1',
    student_id: 'user-student-1',
    opened_count: 4,
    checked: true,
    open_seconds: 420,
    video_watch_seconds: 0,
    last_opened_at: '2026-12-07T08:50:00Z',
  },
  {
    id: 'mat-act-3',
    course_id: 'course-1',
    learning_item_id: 'item-video-sejarah-algo',
    student_id: 'user-student-2',
    opened_count: 1,
    checked: true,
    open_seconds: 90,
    video_watch_seconds: 55,
    last_opened_at: '2026-12-06T19:15:00Z',
  },
  {
    id: 'mat-act-4',
    course_id: 'course-1',
    learning_item_id: 'item-1',
    student_id: 'user-student-2',
    opened_count: 1,
    checked: true,
    open_seconds: 110,
    video_watch_seconds: 0,
    last_opened_at: '2026-12-06T19:17:00Z',
  },
];

// Merge 10 Algorithm Courses Catalog into INITIAL_* exports
const ALGO_COURSES: Course[] = algoCatalog.courses.map((c) => ({
  id: c.id,
  teacher_id: c.teacher_id_mock,
  teacher_name: c.teacher_name,
  code: c.code,
  title: c.title,
  description: c.description,
  status: 'published',
  created_at: '2026-03-01T09:00:00Z',
}));

const ALGO_SECTIONS: CourseSection[] = algoCatalog.sections.map((s) => ({
  id: s.id,
  course_id: s.course_id,
  title: s.title,
  position: s.position,
  created_at: '2026-03-01T09:05:00Z',
}));

const ALGO_ITEMS: LearningItem[] = algoCatalog.items.map((it) => ({
  id: it.id,
  section_id: it.section_id,
  course_id: it.course_id,
  type: it.type as LearningItemType,
  title: it.title,
  description: it.description,
  content: it.content,
  due_at: it.due_days
    ? new Date(Date.now() + it.due_days * 24 * 60 * 60 * 1000).toISOString()
    : undefined,
  max_score: it.max_score,
  duration_minutes: it.duration_minutes ?? undefined,
  status: 'published',
  position: it.position,
  created_at: '2026-03-01T09:10:00Z',
}));

const ALGO_QUESTIONS: AssessmentQuestion[] = algoCatalog.questions.map((q) => ({
  id: q.id,
  learning_item_id: q.learning_item_id,
  question_text: q.question_text,
  question_type: 'multiple_choice',
  points: q.points,
  position: q.position,
  options: algoCatalog.options
    .filter((o) => o.question_id === q.id)
    .map((o) => ({
      id: o.id,
      question_id: o.question_id,
      option_text: o.option_text,
      is_correct: o.is_correct,
      position: o.position,
    })),
}));

const ALGO_MEMBERS: CourseMember[] = ALGO_COURSES.flatMap((c, idx) => [
  {
    id: `mem-algo-siti-${idx + 1}`,
    course_id: c.id,
    student_id: 'user-student-1',
    student_name: 'Siti Rahma',
    student_email: 'siti@nocturnlearn.id',
    status: 'active',
    joined_at: '2026-03-02T08:00:00Z',
  },
  {
    id: `mem-algo-ahmad-${idx + 1}`,
    course_id: c.id,
    student_id: 'user-student-2',
    student_name: 'Ahmad Fauzan',
    student_email: 'ahmad@nocturnlearn.id',
    status: 'active',
    joined_at: '2026-03-02T09:00:00Z',
  },
]);

INITIAL_COURSES.push(...ALGO_COURSES);
INITIAL_SECTIONS.push(...ALGO_SECTIONS);
INITIAL_ITEMS.push(...ALGO_ITEMS);
INITIAL_QUESTIONS.push(...ALGO_QUESTIONS);
INITIAL_MEMBERS.push(...ALGO_MEMBERS);
