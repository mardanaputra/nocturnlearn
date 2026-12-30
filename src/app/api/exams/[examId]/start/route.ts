import { NextRequest, NextResponse } from 'next/server';
import { resolveRequestSupabase } from '@/lib/supabase/server';
import { verifySebHeaders } from '@/lib/exam/seb-verify';
import { verifyExamEntitlement } from '@/lib/exam/entitlement';
import {
  finalizeAndSummarizeAttempt,
  seededShuffle,
  toStudentExamQuestion,
} from '@/lib/exam/grading';
import type { QuestionBankItem } from '@/types/exam';

export const dynamic = 'force-dynamic';

export async function POST(
  request: NextRequest,
  context: { params: { examId: string } }
) {
  try {
    const ctx = await resolveRequestSupabase(request);
    if (ctx.configError) {
      return NextResponse.json({ error: ctx.configError }, { status: 503 });
    }
    if (!ctx.user) {
      return NextResponse.json({ error: 'Autentikasi diperlukan.' }, { status: 401 });
    }
    if (!ctx.hasServiceRole || !ctx.db) {
      return NextResponse.json(
        {
          error:
            'SUPABASE_SERVICE_ROLE_KEY belum diatur di Environment Variables server (Vercel / .env.local). Diperlukan untuk memulai ujian proctored secara aman.',
        },
        { status: 503 }
      );
    }

    const authUser = ctx.user;
    const admin = ctx.db;
    const { examId } = context.params;

    const { data: exam, error: examErr } = await admin
      .from('exams')
      .select('*')
      .eq('id', examId)
      .maybeSingle();

    if (examErr || !exam) {
      return NextResponse.json({ error: 'Ujian tidak ditemukan.' }, { status: 404 });
    }

    const isStaff = authUser.role === 'teacher' || authUser.role === 'admin';
    if (!exam.is_published && !isStaff) {
      return NextResponse.json({ error: 'Ujian belum dipublikasikan.' }, { status: 403 });
    }

    const nowMs = Date.now();
    if (exam.starts_at && nowMs < new Date(exam.starts_at).getTime() && !isStaff) {
      return NextResponse.json(
        { error: 'Ujian belum dibuka sesuai jadwal mulai.' },
        { status: 403 }
      );
    }
    if (exam.ends_at && nowMs > new Date(exam.ends_at).getTime() && !isStaff) {
      return NextResponse.json(
        { error: 'Jendela waktu ujian sudah berakhir.' },
        { status: 403 }
      );
    }

    const sebCheck = await verifySebHeaders(request.headers, request.url);
    if (exam.require_seb_header && !sebCheck.verified) {
      const { data: existingAttempt } = await admin
        .from('exam_attempts')
        .select('id')
        .eq('exam_id', examId)
        .eq('student_id', authUser.id)
        .maybeSingle();

      if (existingAttempt?.id) {
        await admin.rpc('record_exam_telemetry_atomic', {
          p_attempt_id: existingAttempt.id,
          p_event_type: 'seb_mismatch',
          p_metadata: { reason: sebCheck.reason, mode: sebCheck.mode },
        });
      }

      return NextResponse.json(
        {
          error: 'SEB_REQUIRED',
          message:
            sebCheck.reason ||
            'Ujian ini mewajibkan Safe Exam Browser dengan Request Hash valid.',
        },
        { status: 403 }
      );
    }

    const entitlement = await verifyExamEntitlement({
      supabaseAdmin: admin,
      examId,
      studentId: authUser.id,
      requireEntitlement: Boolean(exam.require_entitlement) && !isStaff,
      entitlementHeader: request.headers.get('x-exam-entitlement-token'),
    });
    if (!entitlement.allowed) {
      return NextResponse.json(
        {
          error: 'ENTITLEMENT_REQUIRED',
          message: entitlement.reason,
        },
        { status: 402 }
      );
    }

    let body: { deviceFingerprintHash?: string } = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    let { data: attempt } = await admin
      .from('exam_attempts')
      .select('*')
      .eq('exam_id', examId)
      .eq('student_id', authUser.id)
      .maybeSingle();

    if (attempt && ['submitted', 'auto_submitted'].includes(attempt.status)) {
      const summary = await finalizeAndSummarizeAttempt(admin, attempt.id, attempt.status);
      return NextResponse.json({
        exam,
        attempt,
        alreadySubmitted: true,
        summary,
      });
    }

    if (attempt && new Date(attempt.expires_at).getTime() <= nowMs) {
      const summary = await finalizeAndSummarizeAttempt(admin, attempt.id, 'auto_submitted');
      return NextResponse.json({
        exam,
        attempt: { ...attempt, status: 'auto_submitted' },
        alreadySubmitted: true,
        summary,
      });
    }

    const { data: eqRows, error: qErr } = await admin
      .from('exam_questions')
      .select(
        'question_id, order_index, points_override, question:question_bank(id, course_slug, topic, difficulty, type, prompt_md, code_snippet, options_json, points, tags)'
      )
      .eq('exam_id', examId)
      .order('order_index', { ascending: true });

    if (qErr || !eqRows || eqRows.length === 0) {
      return NextResponse.json(
        { error: 'Ujian belum memiliki daftar soal.' },
        { status: 400 }
      );
    }

    type QuestionRow = {
      id: string;
      course_slug: string;
      topic: QuestionBankItem['topic'];
      difficulty: QuestionBankItem['difficulty'];
      type: QuestionBankItem['type'];
      prompt_md: string;
      code_snippet: string | null;
      options_json: unknown;
      points: number;
      tags: string[];
    };

    const normalizedRows = eqRows
      .map((eq) => {
        const q = (Array.isArray(eq.question) ? eq.question[0] : eq.question) as QuestionRow | null;
        if (!q) return null;
        return {
          question_id: q.id,
          order_index: eq.order_index,
          effective_points: Number(eq.points_override ?? q.points ?? 10),
          question: q,
        };
      })
      .filter((r): r is NonNullable<typeof r> => r !== null);

    if (!attempt) {
      const durationMs = Number(exam.duration_minutes) * 60 * 1000;
      let expiresAtMs = nowMs + durationMs;
      if (exam.ends_at) {
        expiresAtMs = Math.min(expiresAtMs, new Date(exam.ends_at).getTime());
      }
      const expiresAtIso = new Date(expiresAtMs).toISOString();

      const orderedIds = exam.shuffle_questions
        ? seededShuffle(
            normalizedRows.map((r) => r.question_id),
            `${examId}:${authUser.id}:${nowMs}`
          )
        : normalizedRows.map((r) => r.question_id);

      const { data: insertedAttempt, error: insertErr } = await admin
        .from('exam_attempts')
        .insert({
          exam_id: examId,
          student_id: authUser.id,
          status: 'in_progress',
          started_at: new Date(nowMs).toISOString(),
          expires_at: expiresAtIso,
          violation_count: 0,
          seb_verified: sebCheck.verified,
          question_order: orderedIds,
          device_fingerprint_hash: body.deviceFingerprintHash || null,
          last_heartbeat_at: new Date(nowMs).toISOString(),
        })
        .select('*')
        .single();

      if (insertErr || !insertedAttempt) {
        return NextResponse.json(
          { error: insertErr?.message || 'Gagal memulai sesi ujian.' },
          { status: 500 }
        );
      }
      attempt = insertedAttempt;
    } else {
      await admin
        .from('exam_attempts')
        .update({
          last_heartbeat_at: new Date(nowMs).toISOString(),
          ...(sebCheck.verified ? { seb_verified: true } : {}),
        })
        .eq('id', attempt.id);
    }

    const rowMap = new Map(normalizedRows.map((r) => [r.question_id, r]));
    const orderList: string[] = Array.isArray(attempt.question_order) && attempt.question_order.length > 0
      ? attempt.question_order
      : normalizedRows.map((r) => r.question_id);

    const questions = orderList
      .map((qid, idx) => {
        const entry = rowMap.get(qid);
        if (!entry) return null;
        return toStudentExamQuestion(
          entry.question,
          idx + 1,
          entry.effective_points,
          Boolean(exam.shuffle_options),
          attempt.id
        );
      })
      .filter((q): q is NonNullable<typeof q> => q !== null);

    const { data: savedAnswers } = await admin
      .from('exam_answers')
      .select('question_id, answer_payload, is_flagged_for_review, updated_at')
      .eq('attempt_id', attempt.id);

    return NextResponse.json({
      exam,
      attempt,
      alreadySubmitted: false,
      questions,
      savedAnswers: savedAnswers || [],
      serverNow: new Date(nowMs).toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal memulai ujian.' },
      { status: 500 }
    );
  }
}
