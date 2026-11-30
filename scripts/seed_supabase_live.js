const { createClient } = require('@supabase/supabase-js');

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error('Kredensial URL atau Service Key tidak ditemukan di .env.local');
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function seed() {
  console.log('🚀 Memulai inisialisasi akun dan data ke Supabase...');

  // 1. Buat Akun Pengajar (Budi Santoso)
  console.log('1. Membuat akun Pengajar (budi@nocturnlearn.id)...');
  let teacherId = null;
  const { data: teacherData, error: teacherErr } = await supabase.auth.admin.createUser({
    email: 'budi@nocturnlearn.id',
    password: 'Password123!',
    email_confirm: true,
    user_metadata: {
      full_name: 'Budi Santoso, M.Kom',
      role: 'teacher',
    },
  });

  if (teacherErr) {
    if (teacherErr.message.includes('already registered') || teacherErr.message.includes('already exists')) {
      const { data: users } = await supabase.auth.admin.listUsers();
      const existing = users.users.find((u) => u.email === 'budi@nocturnlearn.id');
      if (existing) teacherId = existing.id;
    } else {
      console.error('Error membuat pengajar:', teacherErr);
    }
  } else {
    teacherId = teacherData.user.id;
  }

  // Update profile role explicitly
  if (teacherId) {
    await supabase.from('profiles').upsert({
      id: teacherId,
      full_name: 'Budi Santoso, M.Kom',
      email: 'budi@nocturnlearn.id',
      role: 'teacher',
      avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      bio: 'Dosen Teknik Informatika dengan fokus Software Engineering & Web Systems.',
    });
    console.log('   ✅ Profil Pengajar terverifikasi (ID:', teacherId, ')');
  }

  // 2. Buat Akun Siswa (Siti Rahma)
  console.log('2. Membuat akun Siswa (siti@nocturnlearn.id)...');
  let studentId = null;
  const { data: studentData, error: studentErr } = await supabase.auth.admin.createUser({
    email: 'siti@nocturnlearn.id',
    password: 'Password123!',
    email_confirm: true,
    user_metadata: {
      full_name: 'Siti Rahma',
      role: 'student',
    },
  });

  if (studentErr) {
    if (studentErr.message.includes('already registered') || studentErr.message.includes('already exists')) {
      const { data: users } = await supabase.auth.admin.listUsers();
      const existing = users.users.find((u) => u.email === 'siti@nocturnlearn.id');
      if (existing) studentId = existing.id;
    } else {
      console.error('Error membuat siswa:', studentErr);
    }
  } else {
    studentId = studentData.user.id;
  }

  if (studentId) {
    await supabase.from('profiles').upsert({
      id: studentId,
      full_name: 'Siti Rahma',
      email: 'siti@nocturnlearn.id',
      role: 'student',
      avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      bio: 'Mahasiswa Teknik Informatika Semester 5.',
    });
    console.log('   ✅ Profil Siswa terverifikasi (ID:', studentId, ')');
  }

  // 3. Buat Kelas / Course
  console.log('3. Membuat kelas pembelajaran...');
  const { data: course, error: courseErr } = await supabase
    .from('courses')
    .upsert({
      code: 'NOC-ALGO1',
      teacher_id: teacherId,
      title: 'Algoritma & Struktur Data Lanjutan',
      description: 'Mendalami konsep Binary Search Tree, Red-Black Tree, Graph Traversal (DFS/BFS), Dynamic Programming, dan implementasi efisien.',
      status: 'published',
    }, { onConflict: 'code' })
    .select()
    .single();

  if (courseErr) {
    console.error('Error membuat kelas:', courseErr);
    return;
  }
  console.log('   ✅ Kelas dibuat: [', course.code, ']', course.title);

  // 4. Daftarkan Siswa ke Kelas
  console.log('4. Mendaftarkan siswa ke kelas...');
  await supabase.from('course_members').upsert({
    course_id: course.id,
    student_id: studentId,
    status: 'active',
  }, { onConflict: 'course_id,student_id' });
  console.log('   ✅ Siswa Siti Rahma terdaftar sebagai peserta kelas.');

  // 5. Buat Modul / Sections
  console.log('5. Membuat modul pembelajaran...');
  const { data: sec1 } = await supabase
    .from('course_sections')
    .insert({
      course_id: course.id,
      title: 'Modul 1: Fondasi Tree & Traversal',
      position: 1,
    })
    .select()
    .single();

  const { data: sec2 } = await supabase
    .from('course_sections')
    .insert({
      course_id: course.id,
      title: 'Modul 2: Evaluasi & Proyek Implementasi',
      position: 2,
    })
    .select()
    .single();
  console.log('   ✅ 2 Modul berhasil dibuat.');

  // 6. Buat Materi & Tugas di Modul 1
  console.log('6. Menerbitkan materi dan tugas...');
  await supabase.from('learning_items').insert([
    {
      course_id: course.id,
      section_id: sec1.id,
      type: 'material',
      title: 'Pengantar Binary Search Tree (BST) & Algoritma Penyeimbangan',
      description: 'Memahami karakteristik BST, kompleksitas pencarian O(log n), serta rotasi pada AVL dan Red-Black Tree.',
      content: 'Binary Search Tree (BST) adalah struktur data pohon biner di mana setiap node memenuhi kriteria: subtree kiri berisi nilai lebih kecil, dan subtree kanan lebih besar.',
      max_score: 0,
      status: 'published',
      position: 1,
    },
    {
      course_id: course.id,
      section_id: sec1.id,
      type: 'activity',
      title: 'Tugas Praktikum 1: Implementasi BST Traversal',
      description: 'Implementasikan fungsi validasi BST dan 3 algoritma traversal (In-Order, Pre-Order, Post-Order).',
      content: 'Instruksi: Buat class TreeNode, implementasikan fungsi isValidBST(root), serta lakukan traversal in-order secara rekursif.',
      max_score: 100,
      status: 'published',
      position: 2,
    },
  ]);

  // 7. Buat Kuis Evaluasi di Modul 2
  console.log('7. Menerbitkan kuis pilihan ganda...');
  const { data: quizItem } = await supabase
    .from('learning_items')
    .insert({
      course_id: course.id,
      section_id: sec2.id,
      type: 'assessment',
      title: 'Evaluasi 1: Uji Pemahaman Teori & Kompleksitas Algoritma',
      description: 'Kuis pilihan ganda untuk menguji pemahaman konsep BST, Traversal, dan Kompleksitas Algoritma.',
      content: 'Pilihlah salah satu jawaban yang paling tepat. Waktu pengerjaan adalah 20 menit.',
      max_score: 30,
      duration_minutes: 20,
      status: 'published',
      position: 1,
    })
    .select()
    .single();

  // Pertanyaan 1
  const { data: q1 } = await supabase
    .from('assessment_questions')
    .insert({
      learning_item_id: quizItem.id,
      question_text: 'Berapa kompleksitas waktu pencarian (search) terburuk (worst case) pada Binary Search Tree yang tidak seimbang?',
      question_type: 'multiple_choice',
      points: 10,
      position: 1,
    })
    .select()
    .single();

  await supabase.from('assessment_options').insert([
    { question_id: q1.id, option_text: 'O(1)', is_correct: false, position: 1 },
    { question_id: q1.id, option_text: 'O(log n)', is_correct: false, position: 2 },
    { question_id: q1.id, option_text: 'O(n)', is_correct: true, position: 3 },
    { question_id: q1.id, option_text: 'O(n log n)', is_correct: false, position: 4 },
  ]);

  // Pertanyaan 2
  const { data: q2 } = await supabase
    .from('assessment_questions')
    .insert({
      learning_item_id: quizItem.id,
      question_text: 'Jenis traversal mana yang menghasilkan urutan elemen terurut menaik (ascending) pada BST?',
      question_type: 'multiple_choice',
      points: 10,
      position: 2,
    })
    .select()
    .single();

  await supabase.from('assessment_options').insert([
    { question_id: q2.id, option_text: 'Pre-Order Traversal', is_correct: false, position: 1 },
    { question_id: q2.id, option_text: 'In-Order Traversal', is_correct: true, position: 2 },
    { question_id: q2.id, option_text: 'Post-Order Traversal', is_correct: false, position: 3 },
    { question_id: q2.id, option_text: 'Level-Order Traversal', is_correct: false, position: 4 },
  ]);

  console.log('🎉 SELURUH DATA BERHASIL DISIMPAN KE SUPABASE!');
}

seed().catch(console.error);
