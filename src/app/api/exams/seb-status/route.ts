import { NextRequest, NextResponse } from 'next/server';
import { verifySebHeaders } from '@/lib/exam/seb-verify';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const seb = await verifySebHeaders(request.headers, request.url);
  return NextResponse.json({
    seb,
    devRelaxedMode: process.env.NEXT_PUBLIC_EXAM_DEV_RELAXED === 'true',
    serverTime: new Date().toISOString(),
  });
}
