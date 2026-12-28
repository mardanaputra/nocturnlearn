import { NextRequest, NextResponse } from 'next/server';
import {
  createSupabaseAdminClient,
  getAuthenticatedRequestUser,
} from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedRequestUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: 'Autentikasi Supabase diperlukan.' },
        { status: 401 }
      );
    }

    const admin = createSupabaseAdminClient();
    const isStaff = authUser.role === 'teacher' || authUser.role === 'admin';

    let query = admin
      .from('exams')
      .select('*')
      .order('created_at', { ascending: false });

    if (!isStaff) {
      query = query.eq('is_published', true);
    }

    const { data: exams, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const examIds = (exams || []).map((e) => e.id);
    const { data: eqRows } = examIds.length
      ? await admin
          .from('exam_questions')
          .select('exam_id, points_override, question:question_bank(points)')
          .in('exam_id', examIds)
      : { data: [] };

    const { data: attempts } = examIds.length
      ? await admin
          .from('exam_attempts')
          .select('id, exam_id, status, score, max_score, violation_count, started_at, submitted_at, expires_at')
          .eq('student_id', authUser.id)
          .in('exam_id', examIds)
      : { data: [] };

    const statsMap = new Map<string, { count: number; totalPoints: number }>();
    (eqRows || []).forEach((row) => {
      const q = Array.isArray(row.question) ? row.question[0] : row.question;
      const pts = Number(row.points_override ?? q?.points ?? 10);
      const cur = statsMap.get(row.exam_id) || { count: 0, totalPoints: 0 };
      cur.count += 1;
      cur.totalPoints += pts;
      statsMap.set(row.exam_id, cur);
    });

    const attemptMap = new Map((attempts || []).map((a) => [a.exam_id, a]));

    const enriched = (exams || []).map((exam) => {
      const stats = statsMap.get(exam.id) || { count: 0, totalPoints: 0 };
      return {
        ...exam,
        question_count: stats.count,
        total_points: stats.totalPoints,
        my_attempt: attemptMap.get(exam.id) || null,
      };
    });

    return NextResponse.json({ exams: enriched });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal memuat daftar ujian.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedRequestUser(request);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (authUser.role !== 'teacher' && authUser.role !== 'admin') {
      return NextResponse.json(
        { error: 'Hanya pengajar atau admin yang dapat membuat ujian proctored.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      title,
      course_slug,
      duration_minutes,
      max_violations,
      require_seb_header,
      allow_fullscreen,
      shuffle_questions,
      shuffle_options,
      require_entitlement,
      starts_at,
      ends_at,
      is_published,
      question_ids,
    } = body;

    if (!title?.trim() || !course_slug?.trim() || !Array.isArray(question_ids) || question_ids.length === 0) {
      return NextResponse.json(
        { error: 'Judul ujian, kode kelas, dan minimal 1 soal dari Bank Soal wajib diisi.' },
        { status: 400 }
      );
    }

    const admin = createSupabaseAdminClient();
    const { data: createdExam, error: examErr } = await admin
      .from('exams')
      .insert({
        created_by: authUser.id,
        title: String(title).trim(),
        course_slug: String(course_slug).trim().toUpperCase(),
        duration_minutes: Math.max(5, Number(duration_minutes) || 45),
        max_violations: Math.max(1, Number(max_violations) || 5),
        require_seb_header: Boolean(require_seb_header),
        allow_fullscreen: allow_fullscreen !== false,
        shuffle_questions: shuffle_questions !== false,
        shuffle_options: shuffle_options !== false,
        require_entitlement: Boolean(require_entitlement),
        starts_at: starts_at || new Date().toISOString(),
        ends_at: ends_at || null,
        is_published: is_published !== false,
      })
      .select('*')
      .single();

    if (examErr || !createdExam) {
      return NextResponse.json(
        { error: examErr?.message || 'Gagal membuat ujian.' },
        { status: 500 }
      );
    }

    const mappings = (question_ids as string[]).map((qid, index) => ({
      exam_id: createdExam.id,
      question_id: qid,
      order_index: index + 1,
    }));

    const { error: mapErr } = await admin.from('exam_questions').insert(mappings);
    if (mapErr) {
      return NextResponse.json({ error: mapErr.message }, { status: 500 });
    }

    return NextResponse.json({ exam: createdExam }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal membuat ujian.' },
      { status: 500 }
    );
  }
}
