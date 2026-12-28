import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { NextRequest } from 'next/server';
import type { UserRole } from '@/types';

export interface ServerAuthUser {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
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
      'NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib dikonfigurasi di server.'
    );
  }
  return createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/**
 * Resolves the authenticated Supabase user from either:
 * 1. `Authorization: Bearer <access_token>` header (used by browser Supabase client), OR
 * 2. Supabase SSR auth cookies (`@supabase/ssr`).
 */
export async function getAuthenticatedRequestUser(
  request: NextRequest
): Promise<ServerAuthUser | null> {
  if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceRoleKey) {
    return null;
  }

  const admin = createSupabaseAdminClient();
  let authUserId: string | null = null;
  let authEmail = '';
  let fallbackName = 'Pengguna';

  const authHeader = request.headers.get('authorization');
  const bearerToken = authHeader?.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : '';

  if (bearerToken) {
    const { data, error } = await admin.auth.getUser(bearerToken);
    if (!error && data.user) {
      authUserId = data.user.id;
      authEmail = data.user.email || '';
      fallbackName =
        (data.user.user_metadata?.full_name as string) ||
        authEmail.split('@')[0] ||
        'Pengguna';
    }
  }

  if (!authUserId) {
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
      const { data, error } = await ssrClient.auth.getUser();
      if (!error && data.user) {
        authUserId = data.user.id;
        authEmail = data.user.email || '';
        fallbackName =
          (data.user.user_metadata?.full_name as string) ||
          authEmail.split('@')[0] ||
          'Pengguna';
      }
    } catch {
      // Ignore cookie parse fallback errors
    }
  }

  if (!authUserId) {
    return null;
  }

  const { data: profile } = await admin
    .from('profiles')
    .select('id, email, full_name, role')
    .eq('id', authUserId)
    .maybeSingle();

  return {
    id: authUserId,
    email: profile?.email || authEmail,
    full_name: profile?.full_name || fallbackName,
    role: ((profile?.role as UserRole) || 'student'),
  };
}
