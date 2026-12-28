import { NextRequest, NextResponse } from 'next/server';
import { verifySebHeaders } from '@/lib/exam/seb-verify';

export async function middleware(request: NextRequest) {
  const response = NextResponse.next();

  // Annotate hybrid exam guard presence & inspect optional SEB headers
  const sebCheck = await verifySebHeaders(request.headers, request.url);
  response.headers.set('x-exam-guard-proxy', 'hybrid-v1');
  response.headers.set('x-seb-header-present', sebCheck.headerPresent ? 'true' : 'false');
  response.headers.set('x-seb-verified', sebCheck.verified ? 'true' : 'false');

  // If global strict SEB enforcement is toggled at the edge, block unverified exam API requests
  if (
    process.env.SEB_ENFORCE_MIDDLEWARE === 'true' &&
    request.nextUrl.pathname.startsWith('/api/exams') &&
    !sebCheck.verified
  ) {
    return NextResponse.json(
      {
        error: 'SEB_HEADER_REQUIRED',
        message: sebCheck.reason,
      },
      { status: 403 }
    );
  }

  return response;
}

export const config = {
  matcher: ['/api/exams/:path*', '/exams/:path*'],
};
