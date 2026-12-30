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

function cleanEnv(value?: string): string {
  return (value || '').trim().replace(/^['"]|['"]$/g, '');
}

export function getServerSupabaseEnv() {
  const url = cleanEnv(
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
  );
  const publicKey = cleanEnv(
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.SUPABASE_PUBLISHABLE_KEY ||
      process.env.SUPABASE_ANON_KEY
  );
  const serviceRoleKey = cleanEnv(
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY
  );

  return {
    url,
    publicKey,
    serviceRoleKey,
  };
}

export function formatMissingSupabaseEnvMessage(requireServiceRole = false): string {
  const { url, publicKey, serviceRoleKey } = getServerSupabaseEnv();
  const missing: string[] = [];

  if (!url) {
    missing.push('NEXT_PUBLIC_SUPABASE_URL');
  }
  if (!publicKey) {
    missing.push('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (atau NEXT_PUBLIC_SUPABASE_ANON_KEY)');
  }
  if (requireServiceRole && !serviceRoleKey) {
    missing.push('SUPABASE_SERVICE_ROLE_KEY');
  }

  if (missing.length === 0) {
    return '';
  }

  return `Konfigurasi Supabase server belum lengkap. Variabel kosong/tidak terbaca: ${missing.join(
    ', '
  )}. Pastikan seluruh variabel tersebut diset di Vercel Project Settings → Environment Variables (Production & Preview) lalu lakukan Redeploy (karena variabel NEXT_PUBLIC_* dibaca saat build).`;
}

export function isServerSupabaseReady(): boolean {
  const { url, serviceRoleKey } = getServerSupabaseEnv();
  return Boolean(url && serviceRoleKey);
}

/**
 * Service-role Supabase client for server-only enforcement (RLS bypass strictly
 * inside audited Next.js Route Handlers — never exposed to the browser).
 */
export function createSupabaseAdminClient(): SupabaseClient {
  const { url, serviceRoleKey } = getServerSupabaseEnv();
  if (!url || !serviceRoleKey) {
    throw new Error(
      formatMissingSupabaseEnvMessage(true) ||
        'NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diatur di server.'
    );
  }
  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function createUserScopedClient(
  url: string,
  publicKey: string,
  accessToken: string
): SupabaseClient {
  return createClient(url, publicKey, {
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
 * Supports `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
 * and `SUPABASE_SERVICE_ROLE_KEY`.
 */
export async function resolveRequestSupabase(
  request: NextRequest
): Promise<RequestSupabaseContext> {
  const { url, publicKey, serviceRoleKey } = getServerSupabaseEnv();
  const hasServiceRole = Boolean(serviceRoleKey);

  if (!url || (!publicKey && !serviceRoleKey)) {
    return {
      user: null,
      db: null,
      hasServiceRole,
      configError: formatMissingSupabaseEnvMessage(!serviceRoleKey),
    };
  }

  const authVerifierKey = publicKey || serviceRoleKey;
  const authClient = createClient(url, authVerifierKey, {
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

  if (!authUserId && publicKey) {
    try {
      const ssrClient = createServerClient(url, publicKey, {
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
    : accessToken && publicKey
    ? createUserScopedClient(url, publicKey, accessToken)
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
