import { supabase } from '@/lib/supabase/client';

/**
 * Performs an authenticated fetch to Next.js Route Handlers by attaching
 * the active Supabase access token in `Authorization: Bearer <token>`.
 */
export async function examApiFetch(
  input: string,
  init: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(init.headers);

  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }

  if (supabase) {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session?.access_token) {
      headers.set('Authorization', `Bearer ${session.access_token}`);
    }
  }

  // Optional dev SEB mock header when developer explicitly enables local mock testing
  if (
    process.env.NEXT_PUBLIC_SEB_DEV_MOCK === 'true' &&
    !headers.has('x-safeexambrowser-requesthash')
  ) {
    headers.set('x-safeexambrowser-requesthash', 'dev-mock-seb');
  }

  return fetch(input, {
    ...init,
    headers,
  });
}
