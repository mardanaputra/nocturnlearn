-- ====================================================================
-- NocturnLearn - Security Hardening, Auto-Timestamps & RPC Functions
-- Version: 1.1
-- ====================================================================

-- 1. EXTRA COLUMNS FOR PRD P1 FEATURES (EVA-05, ACT-06)
alter table public.learning_items
  add column if not exists max_attempts integer default 1,
  add column if not exists allow_resubmission boolean default false;

-- 2. AUTOMATIC updated_at TRIGGER FUNCTION
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

drop trigger if exists trg_courses_updated_at on public.courses;
create trigger trg_courses_updated_at
  before update on public.courses
  for each row execute procedure public.set_updated_at();

drop trigger if exists trg_learning_items_updated_at on public.learning_items;
create trigger trg_learning_items_updated_at
  before update on public.learning_items
  for each row execute procedure public.set_updated_at();

-- 3. HARDEN PROFILE SIGNUP & ROLE ESCALATION PROTECTION (PRD Sec 4 & 16)
-- Self-signup via client ALWAYS defaults to 'student'.
-- Only admins or service_role can elevate a profile to 'teacher' or 'admin'.
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    'student'
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

-- Prevent non-admin users from modifying their own role column via API
create or replace function public.prevent_role_self_escalation()
returns trigger as $$
begin
  if new.role is distinct from old.role then
    if current_setting('role', true) not in ('service_role', 'postgres') and not public.is_admin() then
      raise exception 'Hanya Admin yang diizinkan mengubah role pengguna.';
    end if;
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists trg_prevent_role_escalation on public.profiles;
create trigger trg_prevent_role_escalation
  before update on public.profiles
  for each row execute procedure public.prevent_role_self_escalation();

-- 4. SECURE ASSESSMENT OPTIONS & SERVER-SIDE QUIZ GRADING (PRD Sec 9.3 & 16)
-- View without is_correct for student client rendering
create or replace view public.assessment_options_public as
select
  id,
  question_id,
  option_text,
  position
from public.assessment_options;

grant select on public.assessment_options_public to authenticated;

-- Server-side RPC to grade multiple-choice quiz atomically without exposing answer keys
create or replace function public.submit_assessment_attempt(
  p_learning_item_id uuid,
  p_answers jsonb -- format: {"<question_id>": "<selected_option_id>", ...}
)
returns jsonb as $$
declare
  v_student_id uuid := auth.uid();
  v_course_id uuid;
  v_attempt_id uuid;
  v_total_score numeric := 0;
  v_max_score numeric := 0;
  v_question record;
  v_selected_opt_id uuid;
  v_is_correct boolean;
  v_points_awarded numeric;
begin
  if v_student_id is null then
    raise exception 'Autentikasi diperlukan.';
  end if;

  select course_id into v_course_id
  from public.learning_items
  where id = p_learning_item_id and type = 'assessment';

  if v_course_id is null then
    raise exception 'Evaluasi tidak ditemukan.';
  end if;

  if not public.is_member_of_course(v_course_id) and not public.is_teacher_of_course(v_course_id) and not public.is_admin() then
    raise exception 'Anda tidak terdaftar pada kelas ini.';
  end if;

  -- Create attempt record
  insert into public.assessment_attempts (learning_item_id, student_id, status)
  values (p_learning_item_id, v_student_id, 'in_progress')
  returning id into v_attempt_id;

  -- Evaluate each question server-side
  for v_question in
    select id, points
    from public.assessment_questions
    where learning_item_id = p_learning_item_id
    order by position asc
  loop
    v_max_score := v_max_score + coalesce(v_question.points, 0);
    v_selected_opt_id := null;
    v_is_correct := false;
    v_points_awarded := 0;

    if p_answers ? v_question.id::text then
      v_selected_opt_id := (p_answers ->> v_question.id::text)::uuid;

      select coalesce(o.is_correct, false) into v_is_correct
      from public.assessment_options o
      where o.id = v_selected_opt_id and o.question_id = v_question.id;

      if v_is_correct then
        v_points_awarded := coalesce(v_question.points, 0);
        v_total_score := v_total_score + v_points_awarded;
      end if;
    end if;

    insert into public.assessment_answers (
      attempt_id, question_id, selected_option_id, is_correct, points_awarded
    ) values (
      v_attempt_id, v_question.id, v_selected_opt_id, v_is_correct, v_points_awarded
    );
  end loop;

  -- Finalize attempt
  update public.assessment_attempts
  set
    score = v_total_score,
    max_score = v_max_score,
    submitted_at = timezone('utc'::text, now()),
    status = 'completed'
  where id = v_attempt_id;

  -- Upsert gradebook entry
  insert into public.grades (
    course_id, learning_item_id, student_id, attempt_id, score, max_score, feedback
  ) values (
    v_course_id,
    p_learning_item_id,
    v_student_id,
    v_attempt_id,
    v_total_score,
    v_max_score,
    format('Nilai evaluasi otomatis: %s dari %s poin.', v_total_score, v_max_score)
  )
  on conflict (learning_item_id, student_id) do update
  set
    attempt_id = excluded.attempt_id,
    score = excluded.score,
    max_score = excluded.max_score,
    feedback = excluded.feedback,
    graded_at = timezone('utc'::text, now());

  return jsonb_build_object(
    'attempt_id', v_attempt_id,
    'score', v_total_score,
    'max_score', v_max_score
  );
end;
$$ language plpgsql security definer;

-- 5. JOIN COURSE BY CODE RPC (CLS-04)
create or replace function public.join_course_by_code(p_code text)
returns jsonb as $$
declare
  v_student_id uuid := auth.uid();
  v_course record;
begin
  if v_student_id is null then
    raise exception 'Autentikasi diperlukan.';
  end if;

  select id, title, code, status into v_course
  from public.courses
  where upper(trim(code)) = upper(trim(p_code)) and status = 'published';

  if v_course.id is null then
    return jsonb_build_object('success', false, 'message', 'Kode kelas tidak ditemukan atau belum dipublikasi.');
  end if;

  insert into public.course_members (course_id, student_id, status)
  values (v_course.id, v_student_id, 'active')
  on conflict (course_id, student_id) do update
  set status = 'active';

  return jsonb_build_object(
    'success', true,
    'course_id', v_course.id,
    'title', v_course.title,
    'code', v_course.code,
    'message', format('Berhasil bergabung ke %s!', v_course.title)
  );
end;
$$ language plpgsql security definer;

-- 6. HARDEN STORAGE POLICIES (PRD Sec 9.3)
drop policy if exists "Teachers can upload materials" on storage.objects;
create policy "Teachers can upload materials"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'materials'
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role in ('teacher', 'admin')
    )
  );

drop policy if exists "Submissions viewable by owner and teachers" on storage.objects;
create policy "Submissions viewable by owner and teachers"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'submissions'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or exists (
        select 1 from public.profiles
        where id = auth.uid() and role in ('teacher', 'admin')
      )
    )
  );
