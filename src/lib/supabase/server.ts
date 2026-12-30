import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { NextRequest } from 'next/server';
import type { UserRole } from '@/types';

export interface ServerAuthUser {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  accessToken?: string;
}

export interface RequestSupabaseContext {
  user: ServerAuthUser | null;
  /** Service-role client when SUPABASE_SERVICE_ROLE_KEY is set, otherwise user-scoped RLS client. */
  db: SupabaseClient | null;
  hasServiceRole: boolean;
  configError?: string;
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  '';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export function isServerSupabaseReady(): boolean {
  return Boolean(supabaseUrl && supabaseServiceRoleKey);
}

/**
 * Service-role Supabase client for server-only enforcement (RLS bypass strictly
 * inside audited Next.js Route Handlers — never exposed to the browser).
 */
export function createSupabaseAdminClient(): SupabaseClient {
  if (!supabaseUrl || !supabaseServiceRoleKey) {
    throw new Error(
      'Konfigurasi server belum lengkap: NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diatur di Environment Variables (Vercel / .env.local).'
    );
  }
  return createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function createUserScopedClient(accessToken: string): SupabaseClient {
  return createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/**
 * Resolves the authenticated Supabase user + appropriate server Supabase client.
 * Verifies JWT with `SUPABASE_SERVICE_ROLE_KEY` if available, OR `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` / `ANON_KEY`
 * so routes like `/api/exams` and `/api/question-bank` never falsely fail with 401 when service key isn't set on Vercel.
 */
export async function resolveRequestSupabase(
  request: NextRequest
): Promise<RequestSupabaseContext> {
  if (!supabaseUrl || (!supabaseAnonKey && !supabaseServiceRoleKey)) {
    return {
      user: null,
      db: null,
      hasServiceRole: false,
      configError: 'NEXT_PUBLIC_SUPABASE_URL atau key Supabase belum dikonfigurasi di server.',
    };
  }

  const hasServiceRole = Boolean(supabaseServiceRoleKey);
  const authVerifierKey = supabaseAnonKey || supabaseServiceRoleKey;
  const authClient = createClient(supabaseUrl, authVerifierKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  let authUserId: string | null = null;
  let authEmail = '';
  let fallbackName = 'Pengguna';
  let accessToken = '';

  const authHeader = request.headers.get('authorization');
  const bearerToken = authHeader?.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : '';

  if (bearerToken) {
    const { data, error } = await authClient.auth.getUser(bearerToken);
    if (!error && data.user) {
      authUserId = data.user.id;
      authEmail = data.user.email || '';
      fallbackName =
        (data.user.user_metadata?.full_name as string) ||
        authEmail.split('@')[0] ||
        'Pengguna';
      accessToken = bearerToken;
    }
  }

  if (!authUserId && supabaseAnonKey) {
    try {
      const ssrClient = createServerClient(supabaseUrl, supabaseAnonKey, {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll() {
            // Route handler read-only cookie lookup
          },
        },
      });
      const [{ data: userData, error }, { data: sessionData }] = await Promise.all([
        ssrClient.auth.getUser(),
        ssrClient.auth.getSession(),
      ]);
      if (!error && userData.user) {
        authUserId = userData.user.id;
        authEmail = userData.user.email || '';
        fallbackName =
          (userData.user.user_metadata?.full_name as string) ||
          authEmail.split('@')[0] ||
          'Pengguna';
        accessToken = sessionData?.session?.access_token || '';
      }
    } catch {
      // Ignore cookie parse fallback errors
    }
  }

  if (!authUserId) {
    return {
      user: null,
      db: null,
      hasServiceRole,
    };
  }

  const db = hasServiceRole
    ? createSupabaseAdminClient()
    : accessToken && supabaseAnonKey
    ? createUserScopedClient(accessToken)
    : null;

  let profile: { id: string; email: string; full_name: string; role: string } | null = null;
  if (db) {
    const { data } = await db
      .from('profiles')
      .select('id, email, full_name, role')
      .eq('id', authUserId)
      .maybeSingle();
    profile = data;
  }

  return {
    user: {
      id: authUserId,
      email: profile?.email || authEmail,
      full_name: profile?.full_name || fallbackName,
      role: (profile?.role as UserRole) || 'student',
      accessToken: accessToken || undefined,
    },
    db,
    hasServiceRole,
  };
}

export async function getAuthenticatedRequestUser(
  request: NextRequest
): Promise<ServerAuthUser | null> {
  const ctx = await resolveRequestSupabase(request);
  return ctx.user;
}
