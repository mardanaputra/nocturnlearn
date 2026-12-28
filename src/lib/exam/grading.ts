import type { SupabaseClient } from '@supabase/supabase-js';
import type { ExamAttemptSummary, McqOption, StudentExamQuestion } from '@/types/exam';

/**
 * Deterministic PRNG (Mulberry32) so question/option shuffle order stays
 * consistent if a student refreshes and resumes an in-progress attempt.
 */
function hashSeed(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seededShuffle<T>(items: T[], seedKey: string): T[] {
  const arr = [...items];
  let state = hashSeed(seedKey);
  const nextRand = () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(nextRand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function sanitizeOptionsForStudent(
  rawOptions: unknown,
  shuffleOptions: boolean,
  seedKey: string
): McqOption[] | null {
  if (!Array.isArray(rawOptions)) return null;
  const cleaned: McqOption[] = rawOptions
    .filter((o): o is Record<string, unknown> => Boolean(o && typeof o === 'object'))
    .map((o, idx) => ({
      id: String(o.id ?? String.fromCharCode(97 + idx)),
      label: String(o.label ?? String.fromCharCode(65 + idx)),
      text: String(o.text ?? ''),
    }));

  if (!shuffleOptions) return cleaned;
  return seededShuffle(cleaned, seedKey);
}

export function toStudentExamQuestion(
  row: {
    id: string;
    course_slug: string;
    topic: StudentExamQuestion['topic'];
    difficulty: StudentExamQuestion['difficulty'];
    type: StudentExamQuestion['type'];
    prompt_md: string;
    code_snippet?: string | null;
    options_json?: unknown;
    points: number;
    tags?: string[] | null;
  },
  orderIndex: number,
  effectivePoints: number,
  shuffleOptions: boolean,
  attemptId: string
): StudentExamQuestion {
  return {
    id: row.id,
    order_index: orderIndex,
    course_slug: row.course_slug,
    topic: row.topic,
    difficulty: row.difficulty,
    type: row.type,
    prompt_md: row.prompt_md,
    code_snippet: row.code_snippet ?? null,
    options_json:
      row.type === 'mcq'
        ? sanitizeOptionsForStudent(row.options_json, shuffleOptions, `${attemptId}:${row.id}`)
        : null,
    points: effectivePoints,
    tags: Array.isArray(row.tags) ? row.tags : [],
  };
}

/**
 * Invokes the atomic PostgreSQL RPC `grade_exam_attempt_server` and hydrates
 * post-submission explanation/breakdown ONLY AFTER the attempt is finalized.
 */
export async function finalizeAndSummarizeAttempt(
  supabaseAdmin: SupabaseClient,
  attemptId: string,
  finalStatus: 'submitted' | 'auto_submitted' = 'submitted'
): Promise<ExamAttemptSummary> {
  const { data: rpcResult, error: rpcErr } = await supabaseAdmin.rpc(
    'grade_exam_attempt_server',
    {
      p_attempt_id: attemptId,
      p_final_status: finalStatus,
    }
  );

  if (rpcErr || !rpcResult) {
    throw new Error(rpcErr?.message || 'Gagal memproses penilaian ujian di server.');
  }

  const { data: attemptRow } = await supabaseAdmin
    .from('exam_attempts')
    .select('id, exam_id, status, score, max_score, pending_review_count, violation_count, submitted_at')
    .eq('id', attemptId)
    .single();

  if (!attemptRow || !['submitted', 'auto_submitted'].includes(attemptRow.status)) {
    throw new Error('Attempt belum selesai dinilai.');
  }

  const { data: examQuestions } = await supabaseAdmin
    .from('exam_questions')
    .select(
      'order_index, points_override, question:question_bank(id, prompt_md, type, points, explanation_md)'
    )
    .eq('exam_id', attemptRow.exam_id)
    .order('order_index', { ascending: true });

  const { data: answers } = await supabaseAdmin
    .from('exam_answers')
    .select('question_id, answer_payload, is_correct, points_awarded, needs_manual_review')
    .eq('attempt_id', attemptId);

  const answerMap = new Map(
    (answers || []).map((a) => [a.question_id as string, a])
  );

  const breakdown = (examQuestions || [])
    .map((eq) => {
      const q = Array.isArray(eq.question) ? eq.question[0] : eq.question;
      if (!q) return null;
      const ans = answerMap.get(q.id);
      const payload = (ans?.answer_payload as Record<string, unknown>) || {};
      const studentAnswer = String(
        payload.selectedOptionId ?? payload.text ?? ''
      );

      return {
        question_id: q.id as string,
        prompt_md: q.prompt_md as string,
        type: q.type as ExamAttemptSummary['breakdown'] extends Array<infer U> ? U extends { type: infer T } ? T : never : never,
        points: Number(eq.points_override ?? q.points ?? 10),
        points_awarded: Number(ans?.points_awarded ?? 0),
        is_correct: ans?.is_correct ?? null,
        needs_manual_review: Boolean(ans?.needs_manual_review ?? q.type === 'short_answer'),
        student_answer: studentAnswer,
        explanation_md: (q.explanation_md as string | null) ?? null,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return {
    attempt_id: attemptRow.id,
    status: attemptRow.status,
    score: Number(attemptRow.score ?? 0),
    max_score: Number(attemptRow.max_score ?? 0),
    pending_review_count: Number(attemptRow.pending_review_count ?? 0),
    violation_count: Number(attemptRow.violation_count ?? 0),
    submitted_at: attemptRow.submitted_at,
    breakdown,
  };
}
