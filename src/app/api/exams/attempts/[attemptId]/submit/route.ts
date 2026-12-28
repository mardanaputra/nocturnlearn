import { NextRequest, NextResponse } from 'next/server';
import {
  createSupabaseAdminClient,
  getAuthenticatedRequestUser,
} from '@/lib/supabase/server';
import { finalizeAndSummarizeAttempt } from '@/lib/exam/grading';

export async function POST(
  request: NextRequest,
  context: { params: { attemptId: string } }
) {
  try {
    const authUser = await getAuthenticatedRequestUser(request);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { attemptId } = context.params;
    const admin = createSupabaseAdminClient();

    const { data: attempt, error } = await admin
      .from('exam_attempts')
      .select('id, student_id, status, expires_at')
      .eq('id', attemptId)
      .maybeSingle();

    if (error || !attempt) {
      return NextResponse.json({ error: 'Sesi ujian tidak ditemukan.' }, { status: 404 });
    }

    if (attempt.student_id !== authUser.id && authUser.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Flush any final answers sent in the submit payload while attempt is active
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
