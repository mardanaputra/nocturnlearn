const { createClient } = require('@supabase/supabase-js');
const algoCatalog = require('../src/lib/store/algorithm-courses.json');

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error('❌ Kredensial NEXT_PUBLIC_SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY tidak ditemukan di .env.local');
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// Deterministic UUIDs so repeated runs are 100% idempotent (no duplicate rows)
const IDS = {
  courses: {
    algo: '11111111-1111-4111-8111-111111111101',
    web: '11111111-1111-4111-8111-111111111102',
    db: '11111111-1111-4111-8111-111111111103',
  },
  sections: {
    algo1: '22222222-2222-4222-8222-222222222201',
    algo2: '22222222-2222-4222-8222-222222222202',
    web1: '22222222-2222-4222-8222-222222222203',
    db1: '22222222-2222-4222-8222-222222222204',
  },
  items: {
    algoVideoSejarah: '33333333-3333-4333-8333-333333333000',
    algoMat1: '33333333-3333-4333-8333-333333333301',
    algoAct1: '33333333-3333-4333-8333-333333333302',
    algoQuiz1: '33333333-3333-4333-8333-333333333303',
    algoProj1: '33333333-3333-4333-8333-333333333304',
    webMat1: '33333333-3333-4333-8333-333333333305',
    webAct1: '33333333-3333-4333-8333-333333333306',
    webQuiz1: '33333333-3333-4333-8333-333333333307',
    dbMat1: '33333333-3333-4333-8333-333333333308',
    dbProj1: '33333333-3333-4333-8333-333333333309',
  },
  questions: {
    q1: '44444444-4444-4444-8444-444444444401',
    q2: '44444444-4444-4444-8444-444444444402',
    q3: '44444444-4444-4444-8444-444444444403',
    q4: '44444444-4444-4444-8444-444444444404',
    q5: '44444444-4444-4444-8444-444444444405',
  },
  options: {
    o11: '55555555-5555-4555-8555-555555555101',
    o12: '55555555-5555-4555-8555-555555555102',
    o13: '55555555-5555-4555-8555-555555555103',
    o14: '55555555-5555-4555-8555-555555555104',
    o21: '55555555-5555-4555-8555-555555555201',
    o22: '55555555-5555-4555-8555-555555555202',
    o23: '55555555-5555-4555-8555-555555555203',
    o24: '55555555-5555-4555-8555-555555555204',
    o31: '55555555-5555-4555-8555-555555555301',
    o32: '55555555-5555-4555-8555-555555555302',
    o33: '55555555-5555-4555-8555-555555555303',
    o34: '55555555-5555-4555-8555-555555555304',
    o41: '55555555-5555-4555-8555-555555555401',
    o42: '55555555-5555-4555-8555-555555555402',
    o43: '55555555-5555-4555-8555-555555555403',
    o44: '55555555-5555-4555-8555-555555555404',
    o51: '55555555-5555-4555-8555-555555555501',
    o52: '55555555-5555-4555-8555-555555555502',
    o53: '55555555-5555-4555-8555-555555555503',
    o54: '55555555-5555-4555-8555-555555555504',
  },
  attempts: {
    sitiQuiz1: '77777777-7777-4777-8777-777777777701',
  },
};

const DEMO_USERS = [
  {
    key: 'admin',
    email: 'admin@nocturnlearn.id',
    password: 'Password123!',
    full_name: 'Administrator Nocturn',
    role: 'admin',
    avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80',
    bio: 'Pengawas sistem dan pengelola hak akses NocturnLearn.',
  },
  {
    key: 'teacher1',
    email: 'budi@nocturnlearn.id',
    password: 'Password123!',
    full_name: 'Budi Santoso, M.Kom',
    role: 'teacher',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    bio: 'Dosen Teknik Informatika dengan fokus Software Engineering & Web Systems.',
  },
  {
    key: 'teacher2',
    email: 'dewi@nocturnlearn.id',
    password: 'Password123!',
    full_name: 'Dewi Lestari, S.T, M.T',
    role: 'teacher',
    avatar_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80',
    bio: 'Pengajar Rekayasa Perangkat Lunak dan Basis Data Relasional.',
  },
  {
    key: 'student1',
    email: 'siti@nocturnlearn.id',
    password: 'Password123!',
    full_name: 'Siti Rahma',
    role: 'student',
    avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    bio: 'Mahasiswa Teknik Informatika Semester 5.',
  },
  {
    key: 'student2',
    email: 'ahmad@nocturnlearn.id',
    password: 'Password123!',
    full_name: 'Ahmad Fauzan',
    role: 'student',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    bio: 'Mahasiswa antusias di bidang backend engineering.',
  },
  {
    key: 'student3',
    email: 'rizky@nocturnlearn.id',
    password: 'Password123!',
    full_name: 'Rizky Pratama',
    role: 'student',
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
    bio: 'Mahasiswa peminat UI/UX dan frontend performance.',
  },
];

async function ensureUser(u, existingUsers) {
  let userId = null;
  const found = existingUsers.find((eu) => eu.email?.toLowerCase() === u.email.toLowerCase());

  if (found) {
    userId = found.id;
  } else {
    const { data, error } = await supabase.auth.admin.createUser({
      email: u.email,
      password: u.password,
      email_confirm: true,
      user_metadata: {
        full_name: u.full_name,
        role: u.role,
      },
    });
    if (error) {
      throw new Error(`Gagal membuat user ${u.email}: ${error.message}`);
    }
    userId = data.user.id;
  }

  const { error: profErr } = await supabase.from('profiles').upsert({
    id: userId,
    full_name: u.full_name,
    email: u.email,
    role: u.role,
    avatar_url: u.avatar_url,
    bio: u.bio,
  });

  if (profErr) {
    throw new Error(`Gagal upsert profile ${u.email}: ${profErr.message}`);
  }

  return userId;
}

async function seed() {
  console.log('🚀 Memulai seeding lengkap NocturnLearn ke Supabase...\n');

  // 1. Users & Profiles
  console.log('1️⃣  Menyiapkan 6 akun (Admin, 2 Pengajar, 3 Siswa)...');
  const { data: listData, error: listErr } = await supabase.auth.admin.listUsers();
  if (listErr) throw listErr;

  const userIds = {};
  for (const u of DEMO_USERS) {
    userIds[u.key] = await ensureUser(u, listData.users || []);
    console.log(`   ✅ [${u.role.toUpperCase()}] ${u.full_name} (${u.email})`);
  }

  // 2. Upload sample material file to Storage bucket 'materials'
  console.log('\n2️⃣  Mengunggah lampiran materi contoh ke Storage...');
  const sampleMaterialContent = Buffer.from(
    'NocturnLearn Handout - Binary Search Tree (BST)\n\n1. Left subtree < Node < Right subtree\n2. Average search complexity: O(log n)\n3. Worst case (skewed): O(n)\n',
    'utf-8'
  );
  const { error: uploadErr } = await supabase.storage
    .from('materials')
    .upload('handout-bst-nocturn.txt', sampleMaterialContent, {
      contentType: 'text/plain',
      upsert: true,
    });

  const { data: publicUrlData } = supabase.storage
    .from('materials')
    .getPublicUrl('handout-bst-nocturn.txt');

  if (uploadErr) {
    console.log(`   ⚠️ Storage upload dilewati: ${uploadErr.message}`);
  } else {
    console.log(`   ✅ Lampiran materi tersimpan di bucket 'materials'`);
  }

  // 3. Courses (3 kelas)
  console.log('\n3️⃣  Menyiapkan 3 kelas pembelajaran...');
  const coursesPayload = [
    {
      id: IDS.courses.algo,
      teacher_id: userIds.teacher1,
      code: 'NOC-ALGO1',
      title: 'Algoritma & Struktur Data Lanjutan',
      description: 'Mendalami konsep Binary Search Tree, Red-Black Tree, Graph Traversal (DFS/BFS), Dynamic Programming, dan implementasi efisien.',
      status: 'published',
    },
    {
      id: IDS.courses.web,
      teacher_id: userIds.teacher1,
      code: 'NOC-WEB202',
      title: 'Pemrograman Web Modern (Next.js & Supabase)',
      description: 'Membangun aplikasi fullstack siap produksi dengan Next.js App Router, TypeScript, Tailwind CSS, PostgreSQL RLS, dan arsitektur modular.',
      status: 'published',
    },
    {
      id: IDS.courses.db,
      teacher_id: userIds.teacher2,
      code: 'NOC-DB301',
      title: 'Desain Basis Data Relasional & Optimasi SQL',
      description: 'Normalisasi, skema indexer, partitioning, query plan profiling, dan penerapan Row Level Security untuk aplikasi berskala besar.',
      status: 'published',
    },
  ];

  // Resolve existing courses by code if already created earlier with different UUID
  const resolvedCourseIds = { ...IDS.courses };
  for (const c of coursesPayload) {
    const { data: existingCourse } = await supabase
      .from('courses')
      .select('id, code')
      .eq('code', c.code)
      .maybeSingle();

    if (existingCourse) {
      resolvedCourseIds[
        c.code === 'NOC-ALGO1' ? 'algo' : c.code === 'NOC-WEB202' ? 'web' : 'db'
      ] = existingCourse.id;
      await supabase
        .from('courses')
        .update({
          teacher_id: c.teacher_id,
          title: c.title,
          description: c.description,
          status: c.status,
        })
        .eq('id', existingCourse.id);
    } else {
      const { error: cErr } = await supabase.from('courses').insert(c);
      if (cErr) throw new Error(`Gagal insert course ${c.code}: ${cErr.message}`);
    }
    console.log(`   ✅ [${c.code}] ${c.title}`);
  }

  // Clean up previously un-ID'd sections if any duplicate sections exist for NOC-ALGO1 without deterministic IDs
  await supabase
    .from('course_sections')
    .delete()
    .eq('course_id', resolvedCourseIds.algo)
    .not('id', 'in', `(${IDS.sections.algo1},${IDS.sections.algo2})`);

  // 4. Course Members
  console.log('\n4️⃣  Mendaftarkan peserta kelas...');
  const membersPayload = [
    { course_id: resolvedCourseIds.algo, student_id: userIds.student1, status: 'active' },
    { course_id: resolvedCourseIds.algo, student_id: userIds.student2, status: 'active' },
    { course_id: resolvedCourseIds.algo, student_id: userIds.student3, status: 'active' },
    { course_id: resolvedCourseIds.web, student_id: userIds.student1, status: 'active' },
    { course_id: resolvedCourseIds.web, student_id: userIds.student3, status: 'active' },
    { course_id: resolvedCourseIds.db, student_id: userIds.student2, status: 'active' },
  ];
  const { error: memErr } = await supabase
    .from('course_members')
    .upsert(membersPayload, { onConflict: 'course_id,student_id' });
  if (memErr) throw memErr;
  console.log(`   ✅ ${membersPayload.length} keanggotaan kelas aktif tersimpan.`);

  // 5. Course Sections
  console.log('\n5️⃣  Menyiapkan modul pembelajaran...');
  const sectionsPayload = [
    { id: IDS.sections.algo1, course_id: resolvedCourseIds.algo, title: 'Modul 1: Fondasi Tree & Traversal', position: 1 },
    { id: IDS.sections.algo2, course_id: resolvedCourseIds.algo, title: 'Modul 2: Evaluasi & Proyek Implementasi', position: 2 },
    { id: IDS.sections.web1, course_id: resolvedCourseIds.web, title: 'Modul 1: Next.js App Router & Autentikasi', position: 1 },
    { id: IDS.sections.db1, course_id: resolvedCourseIds.db, title: 'Modul 1: Arsitektur Relasional & RLS', position: 1 },
  ];
  const { error: secErr } = await supabase.from('course_sections').upsert(sectionsPayload);
  if (secErr) throw secErr;
  console.log(`   ✅ ${sectionsPayload.length} modul tersimpan.`);

  // 6. Learning Items (Material, Activity, Project, Assessment)
  console.log('\n6️⃣  Menyiapkan materi, aktivitas, project, dan kuis...');
  const futureDate = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

  const { error: videoColErr } = await supabase
    .from('learning_items')
    .select('video_url')
    .limit(1);
  const hasVideoUrlColumn = !videoColErr;

  const itemsPayload = [
    {
      id: IDS.items.algoVideoSejarah,
      section_id: IDS.sections.algo1,
      course_id: resolvedCourseIds.algo,
      type: 'material',
      title: 'Video Pembelajaran: Sejarah Algoritma',
      description: 'Video singkat mengenai asal-usul kata algoritma dari Muhammad ibn Musa al-Khwarizmi dan perkembangannya hingga era komputasi modern.',
      content: 'Tonton video pembelajaran berikut untuk memahami sejarah lahirnya konsep algoritma dari karya ilmuwan Muhammad ibn Musa al-Khwarizmi hingga menjadi fondasi ilmu komputer modern.',
      ...(hasVideoUrlColumn
        ? { video_url: 'https://youtube.com/shorts/QT3ZDNoObpc', file_url: null }
        : { file_url: 'https://youtube.com/shorts/QT3ZDNoObpc' }),
      file_name: null,
      max_score: 0,
      status: 'published',
      position: 0,
    },
    {
      id: IDS.items.algoMat1,
      section_id: IDS.sections.algo1,
      course_id: resolvedCourseIds.algo,
      type: 'material',
      title: 'Pengantar Binary Search Tree (BST) & Algoritma Penyeimbangan',
      description: 'Memahami karakteristik BST, kompleksitas pencarian O(log n), serta rotasi pada AVL dan Red-Black Tree.',
      content: 'Binary Search Tree (BST) adalah struktur data pohon biner di mana subtree kiri hanya berisi nilai lebih kecil dan subtree kanan lebih besar. Kompleksitas rata-rata adalah O(log n), sedangkan worst-case pada tree miring adalah O(n).',
      file_url: publicUrlData?.publicUrl || null,
      file_name: 'handout-bst-nocturn.txt',
      max_score: 0,
      status: 'published',
      position: 1,
    },
    {
      id: IDS.items.algoAct1,
      section_id: IDS.sections.algo1,
      course_id: resolvedCourseIds.algo,
      type: 'activity',
      title: 'Tugas Praktikum 1: Implementasi BST Traversal & Validasi',
      description: 'Implementasikan fungsi validasi BST dan 3 algoritma traversal (In-Order, Pre-Order, Post-Order).',
      content: 'Instruksi: Buat class TreeNode, implementasikan fungsi isValidBST(root), serta lakukan traversal In-Order, Pre-Order, dan Post-Order.',
      due_at: futureDate(14),
      max_score: 100,
      status: 'published',
      position: 2,
    },
    {
      id: IDS.items.algoQuiz1,
      section_id: IDS.sections.algo2,
      course_id: resolvedCourseIds.algo,
      type: 'assessment',
      title: 'Evaluasi 1: Uji Pemahaman Teori & Kompleksitas Algoritma',
      description: 'Kuis pilihan ganda untuk menguji pemahaman konsep BST, Traversal, dan Kompleksitas Algoritma.',
      content: 'Kerjakan soal pilihan ganda berikut. Nilai dihitung otomatis saat pengumpulan.',
      due_at: futureDate(21),
      max_score: 30,
      duration_minutes: 20,
      status: 'published',
      position: 1,
    },
    {
      id: IDS.items.algoProj1,
      section_id: IDS.sections.algo2,
      course_id: resolvedCourseIds.algo,
      type: 'project',
      title: 'Proyek Capstone: Mini Search Indexer dengan Inverted Index & Trie',
      description: 'Bangun sistem pengindeks dokumen teks berbasis Trie dan Inverted Index untuk pencarian kata kunci cepat.',
      content: 'Spesifikasi Proyek: baca dokumen teks, lakukan tokenisasi, bangun Inverted Index, dan laporkan benchmark kecepatan query.',
      due_at: futureDate(30),
      max_score: 100,
      status: 'published',
      position: 2,
    },
    {
      id: IDS.items.webMat1,
      section_id: IDS.sections.web1,
      course_id: resolvedCourseIds.web,
      type: 'material',
      title: 'Arsitektur Server & Client Components di Next.js 14',
      description: 'Memahami batas Server/Client Components dan manajemen sesi autentikasi.',
      content: 'Gunakan Server Components untuk rendering awal dan Client Components untuk form interaktif, hooks, serta state lokal.',
      max_score: 0,
      status: 'published',
      position: 1,
    },
    {
      id: IDS.items.webAct1,
      section_id: IDS.sections.web1,
      course_id: resolvedCourseIds.web,
      type: 'activity',
      title: 'Tugas 1: Autentikasi Supabase Auth & Proteksi Route',
      description: 'Implementasikan halaman login, registrasi siswa, dan proteksi dashboard berdasarkan peran.',
      content: 'Kirim tautan repositori atau arsip kode beserta tangkapan layar alur login dan logout.',
      due_at: futureDate(10),
      max_score: 100,
      status: 'published',
      position: 2,
    },
    {
      id: IDS.items.webQuiz1,
      section_id: IDS.sections.web1,
      course_id: resolvedCourseIds.web,
      type: 'assessment',
      title: 'Kuis Singkat: Keamanan Auth & RLS Next.js',
      description: 'Uji pemahaman mengenai role authorization dan proteksi endpoint.',
      content: 'Pilih jawaban terbaik untuk setiap pertanyaan.',
      due_at: futureDate(15),
      max_score: 20,
      duration_minutes: 10,
      status: 'published',
      position: 3,
    },
    {
      id: IDS.items.dbMat1,
      section_id: IDS.sections.db1,
      course_id: resolvedCourseIds.db,
      type: 'material',
      title: 'Penerapan Row Level Security (RLS) pada PostgreSQL',
      description: 'Memastikan setiap siswa hanya dapat melihat submission dan nilainya sendiri.',
      content: 'RLS memvalidasi kebijakan SQL di level baris database menggunakan fungsi auth.uid().',
      max_score: 0,
      status: 'published',
      position: 1,
    },
    {
      id: IDS.items.dbProj1,
      section_id: IDS.sections.db1,
      course_id: resolvedCourseIds.db,
      type: 'project',
      title: 'Proyek Desain Skema LMS Multi-Peran & Indeks SQL',
      description: 'Rancang skema relasional lengkap beserta indeks dan policy RLS untuk 3 peran pengguna.',
      content: 'Sertakan file migrasi .sql dan bukti pengujian query antar-peran.',
      due_at: futureDate(25),
      max_score: 100,
      status: 'published',
      position: 2,
    },
  ];

  const { error: itemErr } = await supabase.from('learning_items').upsert(itemsPayload);
  if (itemErr) throw itemErr;
  console.log(`   ✅ ${itemsPayload.length} item pembelajaran tersimpan.`);

  // 7. Assessment Questions & Options
  console.log('\n7️⃣  Menyiapkan soal & opsi evaluasi pilihan ganda...');
  const questionsPayload = [
    {
      id: IDS.questions.q1,
      learning_item_id: IDS.items.algoQuiz1,
      question_text: 'Berapa kompleksitas waktu pencarian (search) terburuk (worst case) pada Binary Search Tree biasa yang tidak seimbang?',
      question_type: 'multiple_choice',
      points: 10,
      position: 1,
    },
    {
      id: IDS.questions.q2,
      learning_item_id: IDS.items.algoQuiz1,
      question_text: 'Jenis penelusuran (traversal) pohon biner mana yang menghasilkan urutan elemen terurut menaik (ascending) pada BST?',
      question_type: 'multiple_choice',
      points: 10,
      position: 2,
    },
    {
      id: IDS.questions.q3,
      learning_item_id: IDS.items.algoQuiz1,
      question_text: 'Apa tujuan utama dari operasi penyeimbangan (rotasi) pada AVL Tree?',
      question_type: 'multiple_choice',
      points: 10,
      position: 3,
    },
    {
      id: IDS.questions.q4,
      learning_item_id: IDS.items.webQuiz1,
      question_text: 'Mengapa peran (role) pengguna harus dibaca dari database setelah login, bukan dari input formulir client?',
      question_type: 'multiple_choice',
      points: 10,
      position: 1,
    },
    {
      id: IDS.questions.q5,
      learning_item_id: IDS.items.webQuiz1,
      question_text: 'Di mana seharusnya `SUPABASE_SERVICE_ROLE_KEY` disimpan?',
      question_type: 'multiple_choice',
      points: 10,
      position: 2,
    },
  ];
  const { error: qErr } = await supabase.from('assessment_questions').upsert(questionsPayload);
  if (qErr) throw qErr;

  const optionsPayload = [
    { id: IDS.options.o11, question_id: IDS.questions.q1, option_text: 'O(1)', is_correct: false, position: 1 },
    { id: IDS.options.o12, question_id: IDS.questions.q1, option_text: 'O(log n)', is_correct: false, position: 2 },
    { id: IDS.options.o13, question_id: IDS.questions.q1, option_text: 'O(n)', is_correct: true, position: 3 },
    { id: IDS.options.o14, question_id: IDS.questions.q1, option_text: 'O(n log n)', is_correct: false, position: 4 },

    { id: IDS.options.o21, question_id: IDS.questions.q2, option_text: 'Pre-Order Traversal', is_correct: false, position: 1 },
    { id: IDS.options.o22, question_id: IDS.questions.q2, option_text: 'In-Order Traversal', is_correct: true, position: 2 },
    { id: IDS.options.o23, question_id: IDS.questions.q2, option_text: 'Post-Order Traversal', is_correct: false, position: 3 },
    { id: IDS.options.o24, question_id: IDS.questions.q2, option_text: 'Level-Order Traversal', is_correct: false, position: 4 },

    { id: IDS.options.o31, question_id: IDS.questions.q3, option_text: 'Mempertahankan selisih tinggi antarsubtree maksimal 1 agar operasi tetap O(log n)', is_correct: true, position: 1 },
    { id: IDS.options.o32, question_id: IDS.questions.q3, option_text: 'Mengubah BST menjadi B-Tree untuk penyimpanan disk', is_correct: false, position: 2 },
    { id: IDS.options.o33, question_id: IDS.questions.q3, option_text: 'Menghapus node duplikat otomatis', is_correct: false, position: 3 },
    { id: IDS.options.o34, question_id: IDS.questions.q3, option_text: 'Mengurangi pemakaian memori pointer', is_correct: false, position: 4 },

    { id: IDS.options.o41, question_id: IDS.questions.q4, option_text: 'Agar form login lebih pendek', is_correct: false, position: 1 },
    { id: IDS.options.o42, question_id: IDS.questions.q4, option_text: 'Mencegah pengguna memalsukan/menaikkan hak akses sendiri dari sisi browser', is_correct: true, position: 2 },
    { id: IDS.options.o43, question_id: IDS.questions.q4, option_text: 'Karena database tidak mendukung kolom teks', is_correct: false, position: 3 },
    { id: IDS.options.o44, question_id: IDS.questions.q4, option_text: 'Supaya token JWT tidak perlu dibuat', is_correct: false, position: 4 },

    { id: IDS.options.o51, question_id: IDS.questions.q5, option_text: 'Di localStorage browser agar mudah diakses', is_correct: false, position: 1 },
    { id: IDS.options.o52, question_id: IDS.questions.q5, option_text: 'Di kode React komponen login', is_correct: false, position: 2 },
    { id: IDS.options.o53, question_id: IDS.questions.q5, option_text: 'Hanya di server / secret manager, tidak pernah dikirim ke browser', is_correct: true, position: 3 },
    { id: IDS.options.o54, question_id: IDS.questions.q5, option_text: 'Di query string URL halaman dashboard', is_correct: false, position: 4 },
  ];
  const { error: oErr } = await supabase.from('assessment_options').upsert(optionsPayload);
  if (oErr) throw oErr;
  console.log(`   ✅ ${questionsPayload.length} soal & ${optionsPayload.length} opsi jawaban tersimpan.`);

  // 8. Material Reads
  console.log('\n8️⃣  Menyiapkan progress baca materi...');
  const readsPayload = [
    { learning_item_id: IDS.items.algoMat1, student_id: userIds.student1 },
    { learning_item_id: IDS.items.webMat1, student_id: userIds.student1 },
    { learning_item_id: IDS.items.algoMat1, student_id: userIds.student2 },
  ];
  const { error: readErr } = await supabase
    .from('material_reads')
    .upsert(readsPayload, { onConflict: 'learning_item_id,student_id' });
  if (readErr) throw readErr;
  console.log(`   ✅ ${readsPayload.length} catatan materi dibaca tersimpan.`);

  // 9. Submissions
  console.log('\n9️⃣  Menyiapkan data submission tugas & project...');
  const submissionsPayload = [
    {
      learning_item_id: IDS.items.algoAct1,
      student_id: userIds.student1,
      text_response: 'Berikut adalah implementasi BST Traversal dan Validasi menggunakan TypeScript. Kode telah diuji terhadap 10 edge case.',
      file_path: `${userIds.student1}/bst-traversal-siti.zip`,
      file_name: 'bst-traversal-siti.zip',
      status: 'graded',
    },
    {
      learning_item_id: IDS.items.algoAct1,
      student_id: userIds.student2,
      text_response: 'Telah mengimplementasikan BST dalam Python dengan test suite unittest.',
      file_path: `${userIds.student2}/bst_ahmad.py`,
      file_name: 'bst_ahmad.py',
      status: 'submitted',
    },
    {
      learning_item_id: IDS.items.algoProj1,
      student_id: userIds.student3,
      text_response: 'Repositori proyek Inverted Index & Trie sudah selesai beserta laporan performa query.',
      file_path: `${userIds.student3}/search-indexer-rizky.zip`,
      file_name: 'search-indexer-rizky.zip',
      status: 'submitted',
    },
  ];
  const { data: savedSubs, error: subErr } = await supabase
    .from('submissions')
    .upsert(submissionsPayload, { onConflict: 'learning_item_id,student_id' })
    .select();
  if (subErr) throw subErr;
  console.log(`   ✅ ${savedSubs.length} submission tugas/project tersimpan.`);

  const sitiTaskSub = savedSubs.find(
    (s) => s.learning_item_id === IDS.items.algoAct1 && s.student_id === userIds.student1
  );

  // 10. Assessment Attempts & Answers
  console.log('\n🔟 Menyiapkan percobaan kuis & jawaban siswa...');
  const { error: attErr } = await supabase.from('assessment_attempts').upsert({
    id: IDS.attempts.sitiQuiz1,
    learning_item_id: IDS.items.algoQuiz1,
    student_id: userIds.student1,
    started_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    submitted_at: new Date(Date.now() - 1000 * 60 * 60 * 23).toISOString(),
    score: 30,
    max_score: 30,
    status: 'completed',
  });
  if (attErr) throw attErr;

  const answersPayload = [
    { attempt_id: IDS.attempts.sitiQuiz1, question_id: IDS.questions.q1, selected_option_id: IDS.options.o13, is_correct: true, points_awarded: 10 },
    { attempt_id: IDS.attempts.sitiQuiz1, question_id: IDS.questions.q2, selected_option_id: IDS.options.o22, is_correct: true, points_awarded: 10 },
    { attempt_id: IDS.attempts.sitiQuiz1, question_id: IDS.questions.q3, selected_option_id: IDS.options.o31, is_correct: true, points_awarded: 10 },
  ];
  const { error: ansErr } = await supabase
    .from('assessment_answers')
    .upsert(answersPayload, { onConflict: 'attempt_id,question_id' });
  if (ansErr) throw ansErr;
  console.log(`   ✅ 1 attempt kuis & ${answersPayload.length} jawaban tersimpan.`);

  // 11. Grades
  console.log('\n1️⃣1️⃣ Menyiapkan buku nilai & feedback pengajar...');
  const gradesPayload = [
    {
      course_id: resolvedCourseIds.algo,
      learning_item_id: IDS.items.algoAct1,
      student_id: userIds.student1,
      submission_id: sitiTaskSub?.id || null,
      attempt_id: null,
      score: 95,
      max_score: 100,
      feedback: 'Implementasi sangat rapi, penanganan kasus boundary tree kosong dan satu node sangat baik.',
      graded_by: userIds.teacher1,
    },
    {
      course_id: resolvedCourseIds.algo,
      learning_item_id: IDS.items.algoQuiz1,
      student_id: userIds.student1,
      submission_id: null,
      attempt_id: IDS.attempts.sitiQuiz1,
      score: 30,
      max_score: 30,
      feedback: 'Skor sempurna dari evaluasi otomatis pilihan ganda.',
      graded_by: userIds.teacher1,
    },
  ];
  const { error: grdErr } = await supabase
    .from('grades')
    .upsert(gradesPayload, { onConflict: 'learning_item_id,student_id' });
  if (grdErr) throw grdErr;
  console.log(`   ✅ ${gradesPayload.length} nilai & feedback tersimpan.`);

  // 12. 10 Mata Kuliah Algoritma Lengkap (NOC-ALG101 s/d NOC-ALG110)
  console.log('\n1️⃣2️⃣ Menyiapkan 10 mata kuliah algoritma beserta modul lengkapnya...');
  const algoCoursesPayload = algoCatalog.courses.map((c) => ({
    id: c.id,
    teacher_id: userIds[c.teacher_key],
    code: c.code,
    title: c.title,
    description: c.description,
    status: 'published',
  }));
  const { error: acErr } = await supabase
    .from('courses')
    .upsert(algoCoursesPayload, { onConflict: 'code' });
  if (acErr) throw acErr;

  const algoSectionsPayload = algoCatalog.sections.map((s) => ({
    id: s.id,
    course_id: s.course_id,
    title: s.title,
    position: s.position,
  }));
  const { error: asErr } = await supabase.from('course_sections').upsert(algoSectionsPayload);
  if (asErr) throw asErr;

  const algoItemsPayload = algoCatalog.items.map((it) => ({
    id: it.id,
    section_id: it.section_id,
    course_id: it.course_id,
    type: it.type,
    title: it.title,
    description: it.description,
    content: it.content,
    due_at: it.due_days ? futureDate(it.due_days) : null,
    max_score: it.max_score,
    duration_minutes: it.duration_minutes,
    status: 'published',
    position: it.position,
  }));
  const { error: aiErr } = await supabase.from('learning_items').upsert(algoItemsPayload);
  if (aiErr) throw aiErr;

  const algoQuestionsPayload = algoCatalog.questions.map((q) => ({
    id: q.id,
    learning_item_id: q.learning_item_id,
    question_text: q.question_text,
    question_type: q.question_type,
    points: q.points,
    position: q.position,
  }));
  const { error: aqErr } = await supabase.from('assessment_questions').upsert(algoQuestionsPayload);
  if (aqErr) throw aqErr;

  const algoOptionsPayload = algoCatalog.options.map((o) => ({
    id: o.id,
    question_id: o.question_id,
    option_text: o.option_text,
    is_correct: o.is_correct,
    position: o.position,
  }));
  const { error: aoErr } = await supabase.from('assessment_options').upsert(algoOptionsPayload);
  if (aoErr) throw aoErr;

  const algoMembersPayload = algoCatalog.courses.flatMap((c) => [
    { course_id: c.id, student_id: userIds.student1, status: 'active' },
    { course_id: c.id, student_id: userIds.student2, status: 'active' },
    { course_id: c.id, student_id: userIds.student3, status: 'active' },
  ]);
  const { error: amErr } = await supabase
    .from('course_members')
    .upsert(algoMembersPayload, { onConflict: 'course_id,student_id' });
  if (amErr) throw amErr;

  console.log(
    `   ✅ ${algoCoursesPayload.length} mata kuliah algoritma, ${algoSectionsPayload.length} modul, ${algoItemsPayload.length} learning items, ${algoQuestionsPayload.length} soal kuis, dan ${algoMembersPayload.length} enrollment tersimpan!`
  );

  console.log('\n🎉 SEMUA DATA DUMMY (12 TABEL + STORAGE) BERHASIL DISEED KE SUPABASE!');
}

seed().catch((err) => {
  console.error('\n❌ Seeding gagal:', err);
  process.exit(1);
});
