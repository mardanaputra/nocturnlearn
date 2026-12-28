-- ====================================================================
-- NocturnLearn - Safe Exam Browser-Style Proctored Exam Mode
-- & Informatics (Teknik Informatika) Question Bank Migration
-- Version: 1.4
-- ====================================================================

create extension if not exists pgcrypto;

-- 1. QUESTION BANK TABLE (Server-protected answer keys)
create table if not exists public.question_bank (
  id uuid primary key default gen_random_uuid(),
  created_by uuid references public.profiles(id) on delete set null,
  course_slug text not null,
  topic text not null check (
    topic in (
      'algorithms_ds',
      'dbms_sql',
      'os_concurrency',
      'computer_networks',
      'oop_system_design',
      'software_engineering'
    )
  ),
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  type text not null check (type in ('mcq', 'code_output', 'short_answer')),
  prompt_md text not null,
  code_snippet text,
  -- For MCQ: JSON array of {"id": "a", "label": "A", "text": "..."} (NEVER includes is_correct)
  options_json jsonb,
  -- Plain answer key or "sha256:<hex>" hash. Never exposed to student SELECT policies.
  correct_answer_hash_or_key text not null,
  explanation_md text,
  points numeric not null default 10 check (points > 0),
  tags text[] not null default '{}',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. EXAMS TABLE
create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  created_by uuid references public.profiles(id) on delete set null,
  title text not null,
  course_slug text not null,
  duration_minutes integer not null check (duration_minutes > 0),
  max_violations integer not null default 5 check (max_violations > 0),
  require_seb_header boolean not null default false,
  allow_fullscreen boolean not null default true,
  shuffle_questions boolean not null default true,
  shuffle_options boolean not null default true,
  require_entitlement boolean not null default false,
  starts_at timestamp with time zone,
  ends_at timestamp with time zone,
  is_published boolean not null default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  constraint chk_exam_window check (ends_at is null or starts_at is null or ends_at > starts_at)
);

-- 3. EXAM QUESTIONS MAPPING
create table if not exists public.exam_questions (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id) on delete cascade,
  question_id uuid not null references public.question_bank(id) on delete cascade,
  order_index integer not null default 0,
  points_override numeric check (points_override is null or points_override > 0),
  unique(exam_id, question_id)
);

-- 4. EXAM ATTEMPTS
create table if not exists public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  status text not null check (
    status in ('in_progress', 'submitted', 'auto_submitted', 'flagged')
  ) default 'in_progress',
  started_at timestamp with time zone default timezone('utc'::text, now()) not null,
  submitted_at timestamp with time zone,
  expires_at timestamp with time zone not null,
  violation_count integer not null default 0 check (violation_count >= 0),
  seb_verified boolean not null default false,
  score numeric,
  max_score numeric default 0,
  pending_review_count integer not null default 0,
  question_order uuid[],
  device_fingerprint_hash text,
  last_heartbeat_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(exam_id, student_id)
);

-- 5. EXAM TELEMETRY EVENTS
create table if not exists public.exam_telemetry_events (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.exam_attempts(id) on delete cascade,
  event_type text not null check (
    event_type in (
      'tab_hidden',
      'window_blur',
      'fullscreen_exit',
      'copy_attempt',
      'paste_attempt',
      'context_menu',
      'devtools_resize',
      'heartbeat_miss',
      'seb_mismatch'
    )
  ),
  metadata_json jsonb not null default '{}'::jsonb,
  occurred_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. EXAM ANSWERS
create table if not exists public.exam_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.exam_attempts(id) on delete cascade,
  question_id uuid not null references public.question_bank(id) on delete cascade,
  answer_payload jsonb not null default '{}'::jsonb,
  is_flagged_for_review boolean not null default false,
  is_correct boolean,
  points_awarded numeric default 0,
  needs_manual_review boolean not null default false,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(attempt_id, question_id)
);

-- 7. OPTIONAL ENTITLEMENT HOOK TABLE (Go / Redpanda Payment Events)
create table if not exists public.exam_entitlements (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  source_event_id text,
  status text not null check (status in ('active', 'revoked')) default 'active',
  granted_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(exam_id, student_id)
);

-- ====================================================================
-- FOREIGN KEY & QUERY PERFORMANCE INDEXES
-- ====================================================================
create index if not exists idx_question_bank_created_by on public.question_bank(created_by);
create index if not exists idx_question_bank_topic_diff on public.question_bank(topic, difficulty);
create index if not exists idx_question_bank_course_slug on public.question_bank(course_slug);

create index if not exists idx_exams_created_by on public.exams(created_by);
create index if not exists idx_exams_published_window on public.exams(is_published, starts_at, ends_at);

create index if not exists idx_exam_questions_exam on public.exam_questions(exam_id, order_index);
create index if not exists idx_exam_questions_question on public.exam_questions(question_id);

create index if not exists idx_exam_attempts_exam on public.exam_attempts(exam_id);
create index if not exists idx_exam_attempts_student on public.exam_attempts(student_id);
create index if not exists idx_exam_attempts_status on public.exam_attempts(status, expires_at);

create index if not exists idx_exam_telemetry_attempt_time on public.exam_telemetry_events(attempt_id, occurred_at desc);

create index if not exists idx_exam_answers_attempt on public.exam_answers(attempt_id);
create index if not exists idx_exam_answers_question on public.exam_answers(question_id);

create index if not exists idx_exam_entitlements_exam_student on public.exam_entitlements(exam_id, student_id);

-- ====================================================================
-- UPDATED_AT TRIGGERS
-- ====================================================================
drop trigger if exists trg_question_bank_updated_at on public.question_bank;
create trigger trg_question_bank_updated_at
  before update on public.question_bank
  for each row execute procedure public.set_updated_at();

drop trigger if exists trg_exams_updated_at on public.exams;
create trigger trg_exams_updated_at
  before update on public.exams
  for each row execute procedure public.set_updated_at();

drop trigger if exists trg_exam_answers_updated_at on public.exam_answers;
create trigger trg_exam_answers_updated_at
  before update on public.exam_answers
  for each row execute procedure public.set_updated_at();

-- ====================================================================
-- ROW LEVEL SECURITY (RLS) HELPERS & POLICIES
-- ====================================================================
create or replace function public.is_teacher_or_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role in ('teacher', 'admin')
  );
$$;

alter table public.question_bank enable row level security;
alter table public.exams enable row level security;
alter table public.exam_questions enable row level security;
alter table public.exam_attempts enable row level security;
alter table public.exam_telemetry_events enable row level security;
alter table public.exam_answers enable row level security;
alter table public.exam_entitlements enable row level security;

-- question_bank: ONLY teachers & admins can read/write directly (prevents answer key leaks!)
drop policy if exists "Teachers and admins manage question_bank" on public.question_bank;
create policy "Teachers and admins manage question_bank"
  on public.question_bank for all
  to authenticated
  using ((select public.is_teacher_or_admin()))
  with check ((select public.is_teacher_or_admin()));

-- exams: published exams visible to authenticated users; full access for teachers/admins
drop policy if exists "Published exams viewable by authenticated users" on public.exams;
create policy "Published exams viewable by authenticated users"
  on public.exams for select
  to authenticated
  using (is_published = true or (select public.is_teacher_or_admin()));

drop policy if exists "Teachers and admins manage exams" on public.exams;
create policy "Teachers and admins manage exams"
  on public.exams for all
  to authenticated
  using ((select public.is_teacher_or_admin()))
  with check ((select public.is_teacher_or_admin()));

-- exam_questions: mapping visible for published exams; managed by teachers/admins
drop policy if exists "Exam questions viewable for published exams" on public.exam_questions;
create policy "Exam questions viewable for published exams"
  on public.exam_questions for select
  to authenticated
  using (
    (select public.is_teacher_or_admin())
    or exists (
      select 1 from public.exams e
      where e.id = exam_id and e.is_published = true
    )
  );

drop policy if exists "Teachers and admins manage exam_questions" on public.exam_questions;
create policy "Teachers and admins manage exam_questions"
  on public.exam_questions for all
  to authenticated
  using ((select public.is_teacher_or_admin()))
  with check ((select public.is_teacher_or_admin()));

-- exam_attempts: students can only SELECT their own attempts (mutations go through server endpoints!)
drop policy if exists "Students view own exam attempts" on public.exam_attempts;
create policy "Students view own exam attempts"
  on public.exam_attempts for select
  to authenticated
  using (
    student_id = (select auth.uid())
    or (select public.is_teacher_or_admin())
  );

drop policy if exists "Teachers and admins manage exam_attempts" on public.exam_attempts;
create policy "Teachers and admins manage exam_attempts"
  on public.exam_attempts for all
  to authenticated
  using ((select public.is_teacher_or_admin()))
  with check ((select public.is_teacher_or_admin()));

-- exam_telemetry_events: viewable by owner student & teachers/admins
drop policy if exists "Telemetry viewable by attempt owner or teachers" on public.exam_telemetry_events;
create policy "Telemetry viewable by attempt owner or teachers"
  on public.exam_telemetry_events for select
  to authenticated
  using (
    (select public.is_teacher_or_admin())
    or exists (
      select 1 from public.exam_attempts a
      where a.id = attempt_id and a.student_id = (select auth.uid())
    )
  );

drop policy if exists "Teachers and admins manage telemetry" on public.exam_telemetry_events;
create policy "Teachers and admins manage telemetry"
  on public.exam_telemetry_events for all
  to authenticated
  using ((select public.is_teacher_or_admin()))
  with check ((select public.is_teacher_or_admin()));

-- exam_answers: students can SELECT own answers and upsert while attempt is active
drop policy if exists "Students select own exam answers" on public.exam_answers;
create policy "Students select own exam answers"
  on public.exam_answers for select
  to authenticated
  using (
    (select public.is_teacher_or_admin())
    or exists (
      select 1 from public.exam_attempts a
      where a.id = attempt_id and a.student_id = (select auth.uid())
    )
  );

drop policy if exists "Students insert own answers during active attempt" on public.exam_answers;
create policy "Students insert own answers during active attempt"
  on public.exam_answers for insert
  to authenticated
  with check (
    exists (
      select 1 from public.exam_attempts a
      where a.id = attempt_id
        and a.student_id = (select auth.uid())
        and a.status = 'in_progress'
        and a.expires_at > timezone('utc'::text, now())
    )
  );

drop policy if exists "Students update own answers during active attempt" on public.exam_answers;
create policy "Students update own answers during active attempt"
  on public.exam_answers for update
  to authenticated
  using (
    exists (
      select 1 from public.exam_attempts a
      where a.id = attempt_id
        and a.student_id = (select auth.uid())
        and a.status = 'in_progress'
        and a.expires_at > timezone('utc'::text, now())
    )
  );

drop policy if exists "Teachers and admins manage exam_answers" on public.exam_answers;
create policy "Teachers and admins manage exam_answers"
  on public.exam_answers for all
  to authenticated
  using ((select public.is_teacher_or_admin()))
  with check ((select public.is_teacher_or_admin()));

-- exam_entitlements
drop policy if exists "Students view own entitlements" on public.exam_entitlements;
create policy "Students view own entitlements"
  on public.exam_entitlements for select
  to authenticated
  using (
    student_id = (select auth.uid())
    or (select public.is_teacher_or_admin())
  );

drop policy if exists "Teachers and admins manage entitlements" on public.exam_entitlements;
create policy "Teachers and admins manage entitlements"
  on public.exam_entitlements for all
  to authenticated
  using ((select public.is_teacher_or_admin()))
  with check ((select public.is_teacher_or_admin()));

-- ====================================================================
-- SERVER-ONLY ATOMIC RPCs (SECURITY DEFINER, service_role ONLY)
-- ====================================================================

create or replace function public.grade_exam_attempt_server(
  p_attempt_id uuid,
  p_final_status text default 'submitted'
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_attempt record;
  v_row record;
  v_total_score numeric := 0;
  v_max_score numeric := 0;
  v_pending_count integer := 0;
  v_raw_answer text;
  v_normalized_answer text;
  v_key text;
  v_is_correct boolean;
  v_points numeric;
  v_awarded numeric;
  v_resolved_status text;
begin
  select * into v_attempt
  from public.exam_attempts
  where id = p_attempt_id
  for update;

  if v_attempt.id is null then
    raise exception 'Exam attempt not found: %', p_attempt_id;
  end if;

  if v_attempt.status in ('submitted', 'auto_submitted') then
    return jsonb_build_object(
      'attempt_id', v_attempt.id,
      'status', v_attempt.status,
      'score', coalesce(v_attempt.score, 0),
      'max_score', coalesce(v_attempt.max_score, 0),
      'pending_review_count', coalesce(v_attempt.pending_review_count, 0),
      'violation_count', v_attempt.violation_count,
      'submitted_at', v_attempt.submitted_at
    );
  end if;

  for v_row in
    select
      eq.question_id,
      coalesce(eq.points_override, qb.points) as effective_points,
      qb.type as q_type,
      qb.correct_answer_hash_or_key as answer_key,
      ea.id as answer_id,
      ea.answer_payload
    from public.exam_questions eq
    join public.question_bank qb on qb.id = eq.question_id
    left join public.exam_answers ea
      on ea.attempt_id = p_attempt_id and ea.question_id = eq.question_id
    where eq.exam_id = v_attempt.exam_id
  loop
    v_points := coalesce(v_row.effective_points, 10);
    v_max_score := v_max_score + v_points;
    v_is_correct := false;
    v_awarded := 0;

    if v_row.q_type = 'short_answer' then
      v_pending_count := v_pending_count + 1;
      if v_row.answer_id is not null then
        update public.exam_answers
        set is_correct = null, points_awarded = 0, needs_manual_review = true
        where id = v_row.answer_id;
      end if;
    else
      v_raw_answer := coalesce(
        v_row.answer_payload ->> 'selectedOptionId',
        v_row.answer_payload ->> 'text',
        ''
      );
      v_normalized_answer := lower(regexp_replace(trim(v_raw_answer), '\s+', ' ', 'g'));
      v_key := trim(coalesce(v_row.answer_key, ''));

      if v_normalized_answer <> '' then
        if v_key like 'sha256:%' then
          v_is_correct := encode(sha256(convert_to(v_normalized_answer, 'UTF8')), 'hex') = substring(v_key from 8);
        else
          v_is_correct := v_normalized_answer = lower(regexp_replace(v_key, '\s+', ' ', 'g'));
        end if;
      end if;

      if v_is_correct then
        v_awarded := v_points;
        v_total_score := v_total_score + v_awarded;
      end if;

      if v_row.answer_id is not null then
        update public.exam_answers
        set
          is_correct = v_is_correct,
          points_awarded = v_awarded,
          needs_manual_review = false
        where id = v_row.answer_id;
      end if;
    end if;
  end loop;

  v_resolved_status := case
    when p_final_status in ('submitted', 'auto_submitted') then p_final_status
    else 'submitted'
  end;

  update public.exam_attempts
  set
    status = v_resolved_status,
    submitted_at = coalesce(submitted_at, timezone('utc'::text, now())),
    score = v_total_score,
    max_score = v_max_score,
    pending_review_count = v_pending_count
  where id = p_attempt_id;

  return jsonb_build_object(
    'attempt_id', p_attempt_id,
    'status', v_resolved_status,
    'score', v_total_score,
    'max_score', v_max_score,
    'pending_review_count', v_pending_count,
    'violation_count', v_attempt.violation_count,
    'submitted_at', timezone('utc'::text, now())
  );
end;
$$;

create or replace function public.record_exam_telemetry_atomic(
  p_attempt_id uuid,
  p_event_type text,
  p_metadata jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_attempt record;
  v_max_violations integer;
  v_new_violations integer;
  v_counts_as_violation boolean;
  v_auto_submitted boolean := false;
  v_grade_result jsonb := null;
begin
  select a.*, e.max_violations into v_attempt
  from public.exam_attempts a
  join public.exams e on e.id = a.exam_id
  where a.id = p_attempt_id
  for update of a;

  if v_attempt.id is null then
    raise exception 'Exam attempt not found: %', p_attempt_id;
  end if;

  insert into public.exam_telemetry_events (attempt_id, event_type, metadata_json)
  values (p_attempt_id, p_event_type, coalesce(p_metadata, '{}'::jsonb));

  v_counts_as_violation := p_event_type <> 'heartbeat_miss';
  v_max_violations := coalesce(v_attempt.max_violations, 5);

  if v_attempt.status in ('in_progress', 'flagged') and v_counts_as_violation then
    update public.exam_attempts
    set violation_count = violation_count + 1
    where id = p_attempt_id
    returning violation_count into v_new_violations;

    if v_new_violations >= v_max_violations then
      v_auto_submitted := true;
      v_grade_result := public.grade_exam_attempt_server(p_attempt_id, 'auto_submitted');
    elsif v_new_violations >= greatest(1, v_max_violations - 1) then
      update public.exam_attempts
      set status = 'flagged'
      where id = p_attempt_id and status = 'in_progress';
    end if;
  else
    v_new_violations := v_attempt.violation_count;
  end if;

  return jsonb_build_object(
    'attempt_id', p_attempt_id,
    'violation_count', v_new_violations,
    'max_violations', v_max_violations,
    'auto_submitted', v_auto_submitted,
    'summary', v_grade_result
  );
end;
$$;

-- Restrict RPC execution strictly to service_role (Next.js server API handlers)
revoke execute on function public.grade_exam_attempt_server(uuid, text) from PUBLIC, anon, authenticated;
grant execute on function public.grade_exam_attempt_server(uuid, text) to service_role;

revoke execute on function public.record_exam_telemetry_atomic(uuid, text, jsonb) from PUBLIC, anon, authenticated;
grant execute on function public.record_exam_telemetry_atomic(uuid, text, jsonb) to service_role;
