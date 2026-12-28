import type { SupabaseClient } from '@supabase/supabase-js';

export interface EntitlementCheckResult {
  allowed: boolean;
  reason?: string;
  sourceEventId?: string;
}

/**
 * Optional integration hook for payment/access entitlement events published by
 * external microservices (e.g., Go / Redpanda billing consumer).
 *
 * When `exam.require_entitlement` is true:
 * 1. Checks `public.exam_entitlements` for an `active` record for (examId, studentId).
 * 2. Alternatively accepts a verified HMAC/shared-secret entitlement token in
 *    `x-exam-entitlement-token` when `EXAM_ENTITLEMENT_SECRET` is configured.
 */
export async function verifyExamEntitlement(params: {
  supabaseAdmin: SupabaseClient;
  examId: string;
  studentId: string;
  requireEntitlement?: boolean;
  entitlementHeader?: string | null;
}): Promise<EntitlementCheckResult> {
  if (!params.requireEntitlement) {
    return { allowed: true };
  }

  const { data: entitlement, error } = await params.supabaseAdmin
    .from('exam_entitlements')
    .select('id, status, source_event_id')
    .eq('exam_id', params.examId)
    .eq('student_id', params.studentId)
    .eq('status', 'active')
    .maybeSingle();

  if (!error && entitlement) {
    return {
      allowed: true,
      sourceEventId: entitlement.source_event_id || entitlement.id,
    };
  }

  // Optional direct signed/shared token hook for microservice smoke tests
  const expectedSecret = process.env.EXAM_ENTITLEMENT_SECRET?.trim();
  if (expectedSecret && params.entitlementHeader?.trim() === expectedSecret) {
    return { allowed: true, sourceEventId: 'header-hook-verified' };
  }

  return {
    allowed: false,
    reason:
      'Ujian ini membutuhkan entitlement pembayaran aktif (event Go/Redpanda `exam_entitlements`) sebelum sesi dapat dimulai.',
  };
}
