import { supabase } from '@/lib/supabase/client';

async function resolveAccessToken(forceRefresh = false): Promise<string | null> {
  if (!supabase) return null;

  if (forceRefresh) {
    const { data } = await supabase.auth.refreshSession();
    return data.session?.access_token || null;
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) return null;

  const expiresAtMs = session.expires_at ? session.expires_at * 1000 : 0;
  if (expiresAtMs && expiresAtMs < Date.now() + 60_000) {
    const { data: refreshed } = await supabase.auth.refreshSession();
    return refreshed.session?.access_token || session.access_token;
  }

  return session.access_token;
}

/**
 * Performs an authenticated fetch to Next.js Route Handlers by attaching
 * the active Supabase access token in `Authorization: Bearer <token>`.
 * Automatically refreshes expired tokens and retries once on HTTP 401.
 */
export async function examApiFetch(
  input: string,
  init: RequestInit = {}
): Promise<Response> {
  const buildHeaders = (token: string | null) => {
    const headers = new Headers(init.headers);
    if (!headers.has('Content-Type') && init.body) {
      headers.set('Content-Type', 'application/json');
    }
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    if (
      process.env.NEXT_PUBLIC_SEB_DEV_MOCK === 'true' &&
      !headers.has('x-safeexambrowser-requesthash')
    ) {
      headers.set('x-safeexambrowser-requesthash', 'dev-mock-seb');
    }
    return headers;
  };

  const token = await resolveAccessToken(false);
  const response = await fetch(input, {
    ...init,
    headers: buildHeaders(token),
  });

  if (response.status === 401 && supabase) {
    const freshToken = await resolveAccessToken(true);
    if (freshToken && freshToken !== token) {
      return fetch(input, {
        ...init,
        headers: buildHeaders(freshToken),
      });
    }
  }

  return response;
}
