import { NextRequest, NextResponse } from 'next/server';
import { resolveRequestSupabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  context: { params: { examId: string } }
) {
  try {
    const ctx = await resolveRequestSupabase(request);
    if (ctx.configError) {
      return NextResponse.json({ error: ctx.configError }, { status: 503 });
    }
    if (!ctx.user || !ctx.db) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (ctx.user.role !== 'teacher' && ctx.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { examId } = context.params;
    const db = ctx.db;

    const { data: exam } = await db
      .from('exams')
      .select('*')
      .eq('id', examId)
      .maybeSingle();

    if (!exam) {
      return NextResponse.json({ error: 'Ujian tidak ditemukan.' }, { status: 404 });
    }

    const { data: attempts, error } = await db
      .from('exam_attempts')
      .select(
        '*, student:profiles!exam_attempts_student_id_fkey(id, full_name, email)'
      )
      .eq('exam_id', examId)
      .order('started_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const attemptIds = (attempts || []).map((a) => a.id);

    const { data: telemetry } = attemptIds.length
      ? await db
          .from('exam_telemetry_events')
          .select('*')
          .in('attempt_id', attemptIds)
          .order('occurred_at', { ascending: false })
          .limit(300)
      : { data: [] };

    const { data: pendingAnswers } = attemptIds.length
      ? await db
          .from('exam_answers')
          .select(
            'id, attempt_id, question_id, answer_payload, points_awarded, needs_manual_review, question:question_bank(prompt_md, points, explanation_md)'
          )
          .in('attempt_id', attemptIds)
          .eq('needs_manual_review', true)
      : { data: [] };

    return NextResponse.json({
      exam,
      attempts: attempts || [],
      telemetry: telemetry || [],
      pendingAnswers: pendingAnswers || [],
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal memuat monitor ujian.' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: { examId: string } }
) {
  try {
    const ctx = await resolveRequestSupabase(request);
    if (ctx.configError) {
      return NextResponse.json({ error: ctx.configError }, { status: 503 });
    }
    if (!ctx.user || !ctx.db) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (ctx.user.role !== 'teacher' && ctx.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { examId } = context.params;
    const body = await request.json();
    const { answerId, pointsAwarded } = body;

    if (!answerId || typeof pointsAwarded !== 'number') {
      return NextResponse.json(
        { error: 'answerId dan pointsAwarded wajib diisi.' },
        { status: 400 }
      );
    }

    const db = ctx.db;

    const { data: answerRow, error: ansErr } = await db
      .from('exam_answers')
      .select('id, attempt_id, question_id, attempt:exam_attempts(exam_id)')
      .eq('id', answerId)
      .maybeSingle();

    const attemptRel = Array.isArray(answerRow?.attempt)
      ? answerRow?.attempt[0]
      : answerRow?.attempt;

    if (ansErr || !answerRow || attemptRel?.exam_id !== examId) {
      return NextResponse.json({ error: 'Jawaban tidak ditemukan.' }, { status: 404 });
    }

    const safePoints = Math.max(0, pointsAwarded);
    await db
      .from('exam_answers')
      .update({
        points_awarded: safePoints,
        is_correct: safePoints > 0,
        needs_manual_review: false,
      })
      .eq('id', answerId);

    const { data: allAns } = await db
      .from('exam_answers')
      .select('points_awarded, needs_manual_review')
      .eq('attempt_id', answerRow.attempt_id);

    const totalScore = (allAns || []).reduce(
      (sum, a) => sum + Number(a.points_awarded || 0),
      0
    );
    const pendingCount = (allAns || []).filter((a) => a.needs_manual_review).length;

    await db
      .from('exam_attempts')
      .update({
        score: totalScore,
        pending_review_count: pendingCount,
      })
      .eq('id', answerRow.attempt_id);

    return NextResponse.json({
      updated: true,
      attemptId: answerRow.attempt_id,
      score: totalScore,
      pendingReviewCount: pendingCount,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal menyimpan penilaian esai.' },
      { status: 500 }
    );
  }
}
