import { NextRequest, NextResponse } from 'next/server';
import {
  formatMissingSupabaseEnvMessage,
  resolveRequestSupabase,
} from '@/lib/supabase/server';
import { finalizeAndSummarizeAttempt } from '@/lib/exam/grading';

export const dynamic = 'force-dynamic';

export async function POST(
  request: NextRequest,
  context: { params: { attemptId: string } }
) {
  try {
    const ctx = await resolveRequestSupabase(request);
    if (ctx.configError) {
      return NextResponse.json({ error: ctx.configError }, { status: 503 });
    }
    if (!ctx.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!ctx.hasServiceRole || !ctx.db) {
      return NextResponse.json(
        {
          error:
            formatMissingSupabaseEnvMessage(true) ||
            'SUPABASE_SERVICE_ROLE_KEY belum diatur di server.',
        },
        { status: 503 }
      );
    }

    const { attemptId } = context.params;
    const admin = ctx.db;

    const { data: attempt, error } = await admin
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

    let finalAnswers: {
      question_id: string;
      answer_payload: Record<string, unknown>;
      is_flagged_for_review?: boolean;
    }[] = [];

    try {
      const body = await request.json();
      if (Array.isArray(body?.answers)) {
        finalAnswers = body.answers;
      }
    } catch {
      finalAnswers = [];
    }

    if (
      finalAnswers.length > 0 &&
      !['submitted', 'auto_submitted'].includes(attempt.status)
    ) {
      const nowIso = new Date().toISOString();
      await admin.from('exam_answers').upsert(
        finalAnswers.map((a) => ({
          attempt_id: attemptId,
          question_id: a.question_id,
          answer_payload: a.answer_payload || {},
          is_flagged_for_review: Boolean(a.is_flagged_for_review),
          updated_at: nowIso,
        })),
        { onConflict: 'attempt_id,question_id' }
      );
    }

    const targetStatus: 'submitted' | 'auto_submitted' =
      attempt.status === 'auto_submitted' ||
      Date.now() > new Date(attempt.expires_at).getTime() + 10_000
        ? 'auto_submitted'
        : 'submitted';

    const summary = await finalizeAndSummarizeAttempt(admin, attemptId, targetStatus);

    return NextResponse.json({ summary });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal mengumpulkan ujian.' },
      { status: 500 }
    );
  }
}
