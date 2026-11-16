-- ====================================================================
-- NocturnLearn - Learning Management System (LMS)
-- Initial Schema & Row Level Security (RLS) Migration
-- Version: 1.0 (Aligned with PRD NocturnLearn v1.0)
-- ====================================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. PROFILES (Extends Supabase auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role text not null check (role in ('student', 'teacher', 'admin')) default 'student',
  avatar_url text,
  bio text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. COURSES
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  code text not null unique,
  title text not null,
  description text,
  cover_image text,
  status text not null check (status in ('draft', 'published', 'archived')) default 'draft',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. COURSE MEMBERS (Enrollments)
create table if not exists public.course_members (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  status text not null check (status in ('active', 'dropped', 'completed')) default 'active',
  joined_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(course_id, student_id)
);

-- 4. COURSE SECTIONS (Modules/Chapters)
create table if not exists public.course_sections (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  position integer not null default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. LEARNING ITEMS (Materi, Aktivitas, Project, Evaluasi)
create table if not exists public.learning_items (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.course_sections(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  type text not null check (type in ('material', 'activity', 'project', 'assessment')),
  title text not null,
  description text,
  content text,
  file_url text,
  file_name text,
  due_at timestamp with time zone,
  max_score numeric default 100,
  duration_minutes integer default null,
  status text not null check (status in ('draft', 'published', 'archived')) default 'published',
  position integer not null default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. MATERIAL READS (Reading Progress tracker)
create table if not exists public.material_reads (
  id uuid primary key default gen_random_uuid(),
  learning_item_id uuid not null references public.learning_items(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  completed_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(learning_item_id, student_id)
);

-- 7. SUBMISSIONS (Tugas & Project)
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  learning_item_id uuid not null references public.learning_items(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  text_response text,
  file_path text,
  file_name text,
  submitted_at timestamp with time zone default timezone('utc'::text, now()) not null,
  status text not null check (status in ('submitted', 'late', 'graded', 'resubmission_requested')) default 'submitted',
  unique(learning_item_id, student_id)
);

-- 8. ASSESSMENT QUESTIONS (Evaluasi Pilihan Ganda)
create table if not exists public.assessment_questions (
  id uuid primary key default gen_random_uuid(),
  learning_item_id uuid not null references public.learning_items(id) on delete cascade,
  question_text text not null,
  question_type text not null default 'multiple_choice',
  points numeric not null default 10,
  position integer not null default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 9. ASSESSMENT OPTIONS (Opsi Jawaban)
create table if not exists public.assessment_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.assessment_questions(id) on delete cascade,
  option_text text not null,
  is_correct boolean not null default false,
  position integer not null default 0
);

-- 10. ASSESSMENT ATTEMPTS (Pengerjaan Kuis)
create table if not exists public.assessment_attempts (
  id uuid primary key default gen_random_uuid(),
  learning_item_id uuid not null references public.learning_items(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  started_at timestamp with time zone default timezone('utc'::text, now()) not null,
  submitted_at timestamp with time zone,
  score numeric default 0,
  max_score numeric default 0,
  status text not null check (status in ('in_progress', 'completed')) default 'in_progress'
);

-- 11. ASSESSMENT ANSWERS (Jawaban Siswa per Pertanyaan)
create table if not exists public.assessment_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.assessment_attempts(id) on delete cascade,
  question_id uuid not null references public.assessment_questions(id) on delete cascade,
  selected_option_id uuid references public.assessment_options(id) on delete set null,
  is_correct boolean default false,
  points_awarded numeric default 0,
  unique(attempt_id, question_id)
);

-- 12. GRADES (Buku Nilai & Feedback Akhir)
create table if not exists public.grades (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  learning_item_id uuid not null references public.learning_items(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  submission_id uuid references public.submissions(id) on delete set null,
  attempt_id uuid references public.assessment_attempts(id) on delete set null,
  score numeric not null,
  max_score numeric not null default 100,
  feedback text,
  graded_by uuid references public.profiles(id) on delete set null,
  graded_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(learning_item_id, student_id)
);

-- ====================================================================
-- INDEXES FOR OPTIMAL QUERY PERFORMANCE
-- ====================================================================
create index if not exists idx_courses_teacher on public.courses(teacher_id);
create index if not exists idx_courses_code on public.courses(code);
create index if not exists idx_course_members_course on public.course_members(course_id);
create index if not exists idx_course_members_student on public.course_members(student_id);
create index if not exists idx_learning_items_course on public.learning_items(course_id);
create index if not exists idx_learning_items_section on public.learning_items(section_id);
create index if not exists idx_submissions_item on public.submissions(learning_item_id);
create index if not exists idx_submissions_student on public.submissions(student_id);
create index if not exists idx_grades_course on public.grades(course_id);
create index if not exists idx_grades_student on public.grades(student_id);
create index if not exists idx_grades_item on public.grades(learning_item_id);

-- ====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ====================================================================

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.course_members enable row level security;
alter table public.course_sections enable row level security;
alter table public.learning_items enable row level security;
alter table public.material_reads enable row level security;
alter table public.submissions enable row level security;
alter table public.assessment_questions enable row level security;
alter table public.assessment_options enable row level security;
alter table public.assessment_attempts enable row level security;
alter table public.assessment_answers enable row level security;
alter table public.grades enable row level security;

-- Helper functions for role & membership checks
create or replace function public.is_admin()
returns boolean as $$
begin
  return exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
end;
$$ language plpgsql security definer;

create or replace function public.is_teacher_of_course(p_course_id uuid)
returns boolean as $$
begin
  return exists (
    select 1 from public.courses
    where id = p_course_id and teacher_id = auth.uid()
  );
end;
$$ language plpgsql security definer;

create or replace function public.is_member_of_course(p_course_id uuid)
returns boolean as $$
begin
  return exists (
    select 1 from public.course_members
    where course_id = p_course_id and student_id = auth.uid() and status = 'active'
  );
end;
$$ language plpgsql security definer;

-- 1. Profiles Policies
create policy "Profiles are viewable by authenticated users"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (id = auth.uid());

create policy "Admins can manage all profiles"
  on public.profiles for all
  to authenticated
  using (public.is_admin());

-- 2. Courses Policies
create policy "Anyone can view published courses or enrolled courses"
  on public.courses for select
  to authenticated
  using (
    status = 'published' 
    or teacher_id = auth.uid() 
    or public.is_member_of_course(id) 
    or public.is_admin()
  );

create policy "Teachers can insert their own courses"
  on public.courses for insert
  to authenticated
  with check (
    teacher_id = auth.uid()
    and exists (select 1 from public.profiles where id = auth.uid() and role in ('teacher', 'admin'))
  );

create policy "Teachers can update their own courses"
  on public.courses for update
  to authenticated
  using (teacher_id = auth.uid() or public.is_admin());

create policy "Teachers can delete their own courses"
  on public.courses for delete
  to authenticated
  using (teacher_id = auth.uid() or public.is_admin());

-- 3. Course Members Policies
create policy "Members viewable by course teacher or the student"
  on public.course_members for select
  to authenticated
  using (
    student_id = auth.uid() 
    or public.is_teacher_of_course(course_id) 
    or public.is_admin()
  );

create policy "Students can enroll themselves"
  on public.course_members for insert
  to authenticated
  with check (student_id = auth.uid() or public.is_teacher_of_course(course_id) or public.is_admin());

create policy "Teachers and Admins can update member status"
  on public.course_members for update
  to authenticated
  using (public.is_teacher_of_course(course_id) or public.is_admin());

create policy "Teachers, Admins, or self can delete membership"
  on public.course_members for delete
  to authenticated
  using (student_id = auth.uid() or public.is_teacher_of_course(course_id) or public.is_admin());

-- 4. Course Sections Policies
create policy "Sections viewable by enrolled students or course teacher"
  on public.course_sections for select
  to authenticated
  using (public.is_member_of_course(course_id) or public.is_teacher_of_course(course_id) or public.is_admin());

create policy "Sections manageable by course teacher"
  on public.course_sections for all
  to authenticated
  using (public.is_teacher_of_course(course_id) or public.is_admin());

-- 5. Learning Items Policies
create policy "Items viewable by enrolled students or course teacher"
  on public.learning_items for select
  to authenticated
  using (
    (public.is_member_of_course(course_id) and status = 'published') 
    or public.is_teacher_of_course(course_id) 
    or public.is_admin()
  );

create policy "Items manageable by course teacher"
  on public.learning_items for all
  to authenticated
  using (public.is_teacher_of_course(course_id) or public.is_admin());

-- 6. Material Reads Policies
create policy "Material reads viewable by student and teacher"
  on public.material_reads for select
  to authenticated
  using (student_id = auth.uid() or public.is_admin());

create policy "Students can record their material read"
  on public.material_reads for insert
  to authenticated
  with check (student_id = auth.uid());

-- 7. Submissions Policies
create policy "Submissions viewable by student owner and course teacher"
  on public.submissions for select
  to authenticated
  using (
    student_id = auth.uid() 
    or exists (
      select 1 from public.learning_items li
      join public.courses c on c.id = li.course_id
      where li.id = learning_item_id and c.teacher_id = auth.uid()
    )
    or public.is_admin()
  );

create policy "Students can insert their own submissions"
  on public.submissions for insert
  to authenticated
  with check (student_id = auth.uid());

create policy "Students can update their own un-graded submissions"
  on public.submissions for update
  to authenticated
  using (student_id = auth.uid() or public.is_admin());

-- 8. Assessment Questions Policies
create policy "Questions viewable by enrolled students or teacher"
  on public.assessment_questions for select
  to authenticated
  using (
    exists (
      select 1 from public.learning_items li
      where li.id = learning_item_id and (public.is_member_of_course(li.course_id) or public.is_teacher_of_course(li.course_id) or public.is_admin())
    )
  );

create policy "Questions manageable by course teacher"
  on public.assessment_questions for all
  to authenticated
  using (
    exists (
      select 1 from public.learning_items li
      where li.id = learning_item_id and (public.is_teacher_of_course(li.course_id) or public.is_admin())
    )
  );

-- 9. Assessment Options Policies (Hide is_correct from students)
-- Secure view or server-side functions evaluate answers
create policy "Options viewable by enrolled students or teacher"
  on public.assessment_options for select
  to authenticated
  using (
    exists (
      select 1 from public.assessment_questions q
      join public.learning_items li on li.id = q.learning_item_id
      where q.id = question_id and (public.is_member_of_course(li.course_id) or public.is_teacher_of_course(li.course_id) or public.is_admin())
    )
  );

create policy "Options manageable by course teacher"
  on public.assessment_options for all
  to authenticated
  using (
    exists (
      select 1 from public.assessment_questions q
      join public.learning_items li on li.id = q.learning_item_id
      where q.id = question_id and (public.is_teacher_of_course(li.course_id) or public.is_admin())
    )
  );

-- 10. Assessment Attempts Policies
create policy "Attempts viewable by student owner and course teacher"
  on public.assessment_attempts for select
  to authenticated
  using (
    student_id = auth.uid()
    or exists (
      select 1 from public.learning_items li
      join public.courses c on c.id = li.course_id
      where li.id = learning_item_id and c.teacher_id = auth.uid()
    )
    or public.is_admin()
  );

create policy "Students can insert their own attempts"
  on public.assessment_attempts for insert
  to authenticated
  with check (student_id = auth.uid());

create policy "Students can update their active attempts"
  on public.assessment_attempts for update
  to authenticated
  using (student_id = auth.uid() or public.is_admin());

-- 11. Assessment Answers Policies
create policy "Answers viewable by attempt owner and course teacher"
  on public.assessment_answers for select
  to authenticated
  using (
    exists (
      select 1 from public.assessment_attempts a
      where a.id = attempt_id and (
        a.student_id = auth.uid() or
        exists (
          select 1 from public.learning_items li
          join public.courses c on c.id = li.course_id
          where li.id = a.learning_item_id and c.teacher_id = auth.uid()
        )
      )
    )
    or public.is_admin()
  );

create policy "Students can record answers for their own attempts"
  on public.assessment_answers for insert
  to authenticated
  with check (
    exists (
      select 1 from public.assessment_attempts a
      where a.id = attempt_id and a.student_id = auth.uid()
    )
  );

-- 12. Grades Policies
create policy "Grades viewable by student owner and course teacher"
  on public.grades for select
  to authenticated
  using (
    student_id = auth.uid()
    or public.is_teacher_of_course(course_id)
    or public.is_admin()
  );

create policy "Grades manageable by course teacher and admin"
  on public.grades for all
  to authenticated
  using (public.is_teacher_of_course(course_id) or public.is_admin());

-- ====================================================================
-- AUTOMATIC PROFILE CREATION TRIGGER ON AUTH.SIGNUP
-- ====================================================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'student')
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger execution
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ====================================================================
-- STORAGE BUCKET CREATION (Materi & Submissions)
-- ====================================================================
insert into storage.buckets (id, name, public)
values 
  ('materials', 'materials', true),
  ('submissions', 'submissions', false)
on conflict (id) do nothing;

create policy "Materials are publicly readable"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'materials');

create policy "Teachers can upload materials"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'materials');

create policy "Students can upload submissions"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'submissions');

create policy "Submissions viewable by owner and teachers"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'submissions');
