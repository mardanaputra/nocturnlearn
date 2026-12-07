-- ====================================================================
-- NocturnLearn - Migration: Tambah Dukungan Video Embed & Konten Sejarah Algoritma
-- ====================================================================

-- 1. Tambah kolom video_url pada tabel learning_items
alter table public.learning_items
  add column if not exists video_url text;

-- 2. Tambahkan konten video embed "Sejarah Algoritma" ke Modul 1 kelas NOC-ALGO1
do $$
declare
  v_course_id uuid;
  v_section_id uuid;
  v_item_id uuid := '33333333-3333-4333-8333-333333333000';
begin
  select id into v_course_id
  from public.courses
  where code = 'NOC-ALGO1'
  limit 1;

  if v_course_id is null then
    raise notice 'Kelas NOC-ALGO1 tidak ditemukan. Lewati penambahan item video.';
    return;
  end if;

  select id into v_section_id
  from public.course_sections
  where course_id = v_course_id
  order by position asc
  limit 1;

  if v_section_id is null then
    raise notice 'Modul 1 pada kelas NOC-ALGO1 tidak ditemukan.';
    return;
  end if;

  insert into public.learning_items (
    id,
    section_id,
    course_id,
    type,
    title,
    description,
    content,
    video_url,
    file_url,
    max_score,
    status,
    position
  ) values (
    v_item_id,
    v_section_id,
    v_course_id,
    'material',
    'Video Pembelajaran: Sejarah Algoritma',
    'Mengenal asal-usul kata algoritma dari Muhammad ibn Musa al-Khwarizmi hingga perannya dalam komputasi modern.',
    E'## Sejarah Singkat Algoritma\n\nTonton video pengantar di atas untuk memahami bagaimana istilah **algoritma** lahir dari nama ilmuwan matematika **Muhammad ibn Musa al-Khwarizmi** pada abad ke-9 dan berkembang menjadi fondasi seluruh perangkat lunak modern.',
    'https://youtube.com/shorts/QT3ZDNoObpc',
    'https://youtube.com/shorts/QT3ZDNoObpc',
    0,
    'published',
    0
  )
  on conflict (id) do update
  set
    video_url = excluded.video_url,
    file_url = excluded.file_url,
    title = excluded.title,
    description = excluded.description,
    content = excluded.content,
    position = excluded.position;
end $$;
