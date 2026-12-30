import { NextRequest, NextResponse } from 'next/server';
import {
  formatMissingSupabaseEnvMessage,
  resolveRequestSupabase,
} from '@/lib/supabase/server';
import { verifySebHeaders } from '@/lib/exam/seb-verify';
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

    const authUser = ctx.user;
    const admin = ctx.db;
    const { attemptId } = context.params;

    const { data: attempt, error } = await admin
      .from('exam_attempts')
      .select('*, exam:exams(id, max_violations, require_seb_header)')
      .eq('id', attemptId)
      .maybeSingle();

    if (error || !attempt) {
      return NextResponse.json({ error: 'Sesi ujian tidak ditemukan.' }, { status: 404 });
    }

    if (attempt.student_id !== authUser.id && authUser.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (attempt.status === 'submitted' || attempt.status === 'auto_submitted') {
      const summary = await finalizeAndSummarizeAttempt(admin, attemptId, attempt.status);
      return NextResponse.json({
        status: attempt.status,
        autoSubmitted: true,
        remainingSeconds: 0,
        violationCount: attempt.violation_count,
        maxViolations: attempt.exam?.max_violations ?? 5,
        summary,
      });
    }

    const nowMs = Date.now();
    const expiresMs = new Date(attempt.expires_at).getTime();

    if (nowMs >= expiresMs) {
      const summary = await finalizeAndSummarizeAttempt(admin, attemptId, 'auto_submitted');
      return NextResponse.json({
        status: 'auto_submitted',
        autoSubmitted: true,
        reason: 'TIME_EXPIRED',
        remainingSeconds: 0,
        violationCount: attempt.violation_count,
        maxViolations: attempt.exam?.max_violations ?? 5,
        summary,
      });
    }

    if (attempt.exam?.require_seb_header) {
      const sebCheck = await verifySebHeaders(request.headers, request.url);
      if (!sebCheck.verified) {
        const { data: telRes } = await admin.rpc('record_exam_telemetry_atomic', {
          p_attempt_id: attemptId,
          p_event_type: 'seb_mismatch',
          p_metadata: { source: 'heartbeat', reason: sebCheck.reason },
        });
        if (telRes?.auto_submitted) {
          return NextResponse.json({
            status: 'auto_submitted',
            autoSubmitted: true,
            reason: 'SEB_MISMATCH',
            remainingSeconds: 0,
            violationCount: telRes.violation_count,
            maxViolations: telRes.max_violations,
            summary: telRes.summary,
          });
        }
      }
    }

    const lastPingMs = new Date(attempt.last_heartbeat_at).getTime();
    if (nowMs - lastPingMs > 60_000) {
      await admin.rpc('record_exam_telemetry_atomic', {
        p_attempt_id: attemptId,
        p_event_type: 'heartbeat_miss',
        p_metadata: { gapSeconds: Math.round((nowMs - lastPingMs) / 1000) },
      });
    }

    await admin
      .from('exam_attempts')
      .update({ last_heartbeat_at: new Date(nowMs).toISOString() })
      .eq('id', attemptId);

    const remainingSeconds = Math.max(0, Math.floor((expiresMs - nowMs) / 1000));

    return NextResponse.json({
      status: attempt.status,
      autoSubmitted: false,
      serverNow: new Date(nowMs).toISOString(),
      expiresAt: attempt.expires_at,
      remainingSeconds,
      violationCount: attempt.violation_count,
      maxViolations: attempt.exam?.max_violations ?? 5,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Heartbeat gagal.' },
      { status: 500 }
    );
  }
}
