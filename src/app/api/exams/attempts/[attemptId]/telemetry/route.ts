import { NextRequest, NextResponse } from 'next/server';
import {
  formatMissingSupabaseEnvMessage,
  resolveRequestSupabase,
} from '@/lib/supabase/server';
import type { TelemetryEventType } from '@/types/exam';

export const dynamic = 'force-dynamic';

const ALLOWED_EVENTS = new Set<TelemetryEventType>([
  'tab_hidden',
  'window_blur',
  'fullscreen_exit',
  'copy_attempt',
  'paste_attempt',
  'context_menu',
  'devtools_resize',
  'heartbeat_miss',
  'seb_mismatch',
]);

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
    const body = await request.json();
    const eventType = String(body.eventType || '') as TelemetryEventType;

    if (!ALLOWED_EVENTS.has(eventType)) {
      return NextResponse.json(
        { error: 'eventType telemetri tidak valid.' },
        { status: 400 }
      );
    }

    const admin = ctx.db;
    const { data: attempt, error } = await admin
      .from('exam_attempts')
      .select('id, student_id, status')
      .eq('id', attemptId)
      .maybeSingle();

    if (error || !attempt) {
      return NextResponse.json({ error: 'Sesi ujian tidak ditemukan.' }, { status: 404 });
    }

    if (attempt.student_id !== ctx.user.id && ctx.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { data: rpcResult, error: rpcErr } = await admin.rpc(
      'record_exam_telemetry_atomic',
      {
        p_attempt_id: attemptId,
        p_event_type: eventType,
        p_metadata:
          body.metadata && typeof body.metadata === 'object' ? body.metadata : {},
      }
    );

    if (rpcErr || !rpcResult) {
      return NextResponse.json(
        { error: rpcErr?.message || 'Gagal mencatat event telemetri.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      attemptId: rpcResult.attempt_id,
      violationCount: rpcResult.violation_count,
      maxViolations: rpcResult.max_violations,
      autoSubmitted: Boolean(rpcResult.auto_submitted),
      summary: rpcResult.summary || null,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal memproses telemetri.' },
      { status: 500 }
    );
  }
}
