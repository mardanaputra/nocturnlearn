import { NextRequest, NextResponse } from 'next/server';
import { resolveRequestSupabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function PUT(
  request: NextRequest,
  context: { params: { attemptId: string } }
) {
  try {
    const ctx = await resolveRequestSupabase(request);
    if (ctx.configError) {
      return NextResponse.json({ error: ctx.configError }, { status: 503 });
    }
    if (!ctx.user || !ctx.db) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { attemptId } = context.params;
    const body = await request.json();
    const { questionId, answerPayload, isFlaggedForReview } = body;

    if (!questionId) {
      return NextResponse.json({ error: 'questionId wajib diisi.' }, { status: 400 });
    }

    const db = ctx.db;
    const { data: attempt, error } = await db
      .from('exam_attempts')
      .select('id, student_id, status, expires_at')
      .eq('id', attemptId)
      .maybeSingle();

    if (error || !attempt) {
      return NextResponse.json({ error: 'Sesi ujian tidak ditemukan.' }, { status: 404 });
    }

    if (attempt.student_id !== ctx.user.id && ctx.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (attempt.status === 'submitted' || attempt.status === 'auto_submitted') {
      return NextResponse.json(
        { error: 'Ujian sudah dikumpulkan dan jawaban terkunci.' },
        { status: 409 }
      );
    }

    if (Date.now() > new Date(attempt.expires_at).getTime() + 5000) {
      return NextResponse.json(
        { error: 'Waktu ujian telah habis.' },
        { status: 409 }
      );
    }

    const { data: saved, error: upsertErr } = await db
      .from('exam_answers')
      .upsert(
        {
          attempt_id: attemptId,
          question_id: questionId,
          answer_payload:
            answerPayload && typeof answerPayload === 'object' ? answerPayload : {},
          is_flagged_for_review: Boolean(isFlaggedForReview),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'attempt_id,question_id' }
      )
      .select('question_id, answer_payload, is_flagged_for_review, updated_at')
      .single();

    if (upsertErr) {
      return NextResponse.json({ error: upsertErr.message }, { status: 500 });
    }

    return NextResponse.json({ saved });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal menyimpan jawaban.' },
      { status: 500 }
    );
  }
}
