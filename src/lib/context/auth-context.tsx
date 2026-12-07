'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { UserProfile, UserRole } from '@/types';
import { LMSStore } from '@/lib/store/lms-store';
import { INITIAL_PROFILES } from '@/lib/store/mock-data';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';
import type { User as SupabaseUser } from '@supabase/supabase-js';

const GUEST_USER: UserProfile = {
  id: 'guest',
  full_name: 'Pengguna Tamu',
  email: '',
  role: 'student',
  created_at: new Date().toISOString(),
};

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Email atau kata sandi salah. Periksa kembali kredensial Anda.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Email belum diverifikasi. Silakan cek kotak masuk atau folder spam Anda.';
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'Email ini sudah terdaftar. Silakan masuk atau gunakan opsi lupa kata sandi.';
  }
  if (lower.includes('password should be at least')) {
    return 'Kata sandi harus terdiri dari minimal 6 karakter.';
  }
  if (lower.includes('unable to validate email address') || lower.includes('invalid email')) {
    return 'Format alamat email tidak valid.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Terlalu banyak percobaan. Silakan tunggu beberapa saat sebelum mencoba lagi.';
  }
  if (lower.includes('new password should be different')) {
    return 'Kata sandi baru harus berbeda dari kata sandi sebelumnya.';
  }
  return message;
}

interface AuthResult {
  success: boolean;
  error?: string;
  needsEmailVerification?: boolean;
}

interface AuthContextType {
  user: UserProfile;
  role: UserRole;
  isAuthenticated: boolean;
  isLoading: boolean;
  isSupabaseMode: boolean;
  allProfiles: UserProfile[];
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (fullName: string, email: string, password: string) => Promise<AuthResult>;
  requestPasswordReset: (email: string) => Promise<AuthResult>;
  updatePassword: (newPassword: string) => Promise<AuthResult>;
  updateProfile: (updates: { full_name: string; bio?: string; avatar_url?: string }) => Promise<AuthResult>;
  refreshProfiles: () => Promise<void>;
  switchUser: (profile: UserProfile) => void;
  updateUserRole: (userId: string, newRole: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  resetDemoData: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile>(isSupabaseConfigured ? GUEST_USER : INITIAL_PROFILES[0]);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(!isSupabaseConfigured);
  const [isLoading, setIsLoading] = useState<boolean>(isSupabaseConfigured);
  const [allProfiles, setAllProfiles] = useState<UserProfile[]>(
    isSupabaseConfigured ? [] : INITIAL_PROFILES
  );

  const loadSupabaseProfile = useCallback(async (authUser: SupabaseUser): Promise<UserProfile> => {
    if (!supabase) return GUEST_USER;

    const { data: profileData, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .single();

    if (!error && profileData) {
      const profile: UserProfile = {
        id: profileData.id,
        full_name: profileData.full_name,
        email: profileData.email,
        role: (profileData.role as UserRole) || 'student',
        avatar_url: profileData.avatar_url || undefined,
        bio: profileData.bio || undefined,
        created_at: profileData.created_at,
      };
      LMSStore.syncUserIdentity(profile);
      return profile;
    }

    // Fallback safely to student role if profile trigger is still settling
    const fallbackProfile: UserProfile = {
      id: authUser.id,
      full_name:
        (authUser.user_metadata?.full_name as string) ||
        authUser.email?.split('@')[0] ||
        'Pengguna',
      email: authUser.email || '',
      role: 'student',
      created_at: authUser.created_at || new Date().toISOString(),
    };
    LMSStore.syncUserIdentity(fallbackProfile);
    return fallbackProfile;
  }, []);

  const refreshProfiles = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setAllProfiles(LMSStore.getProfiles());
      return;
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setAllProfiles(
        data.map((p) => ({
          id: p.id,
          full_name: p.full_name,
          email: p.email,
          role: (p.role as UserRole) || 'student',
          avatar_url: p.avatar_url || undefined,
          bio: p.bio || undefined,
          created_at: p.created_at,
        }))
      );
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      const currentUser = LMSStore.getCurrentUser();
      const profiles = LMSStore.getProfiles();
      setUser(currentUser);
      setAllProfiles(profiles);
      setIsAuthenticated(true);
      setIsLoading(false);
      return;
    }

    let mounted = true;

    const initSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase!.auth.getSession();

        if (!mounted) return;

        if (session?.user) {
          const profile = await loadSupabaseProfile(session.user);
          if (!mounted) return;
          setUser(profile);
          setIsAuthenticated(true);
          if (profile.role === 'admin') {
            refreshProfiles();
          } else {
            setAllProfiles([profile]);
          }
        } else {
          setUser(GUEST_USER);
          setIsAuthenticated(false);
        }
      } catch (err) {
        console.error('Auth session initialization failed:', err);
        if (mounted) {
          setUser(GUEST_USER);
          setIsAuthenticated(false);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    initSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;

      if (event === 'SIGNED_OUT' || !session?.user) {
        setUser(GUEST_USER);
        setIsAuthenticated(false);
        setAllProfiles([]);
        setIsLoading(false);
        return;
      }

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        const profile = await loadSupabaseProfile(session.user);
        if (!mounted) return;
        setUser(profile);
        setIsAuthenticated(true);
        if (profile.role === 'admin') {
          refreshProfiles();
        } else {
          setAllProfiles([profile]);
        }
        setIsLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadSupabaseProfile, refreshProfiles]);

  const signIn = async (email: string, password: string): Promise<AuthResult> => {
    if (!isSupabaseConfigured || !supabase) {
      const matched = LMSStore.getProfiles().find(
        (p) => p.email.toLowerCase() === email.trim().toLowerCase()
      );
      if (!matched) {
        return { success: false, error: 'Akun demo tidak ditemukan.' };
      }
      LMSStore.setCurrentUser(matched);
      LMSStore.recordUserLogin(matched.id);
      setUser(matched);
      setIsAuthenticated(true);
      return { success: true };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      return { success: false, error: translateAuthError(error.message) };
    }

    if (data.user) {
      const profile = await loadSupabaseProfile(data.user);
      LMSStore.recordUserLogin(profile.id);
      setUser(profile);
      setIsAuthenticated(true);
    }

    return { success: true };
  };

  const signUp = async (
    fullName: string,
    email: string,
    password: string
  ): Promise<AuthResult> => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        error: 'Pendaftaran membutuhkan koneksi Supabase yang aktif.',
      };
    }

    // PRD Section 4: Self-registration is strictly for student role.
    // Teacher/admin roles must be assigned by an admin.
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          role: 'student',
        },
        emailRedirectTo:
          typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined,
      },
    });

    if (error) {
      return { success: false, error: translateAuthError(error.message) };
    }

    if (data.user && !data.session) {
      return { success: true, needsEmailVerification: true };
    }

    if (data.user && data.session) {
      const profile = await loadSupabaseProfile(data.user);
      setUser(profile);
      setIsAuthenticated(true);
    }

    return { success: true, needsEmailVerification: false };
  };

  const requestPasswordReset = async (email: string): Promise<AuthResult> => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        error: 'Reset kata sandi membutuhkan koneksi Supabase.',
      };
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo:
        typeof window !== 'undefined' ? `${window.location.origin}/reset-password` : undefined,
    });

    if (error) {
      return { success: false, error: translateAuthError(error.message) };
    }

    return { success: true };
  };

  const updatePassword = async (newPassword: string): Promise<AuthResult> => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        error: 'Pembaruan kata sandi membutuhkan koneksi Supabase.',
      };
    }

    const { error } = await supabase.auth.updateUser({ password: newPassword });

    if (error) {
      return { success: false, error: translateAuthError(error.message) };
    }

    return { success: true };
  };

  const updateProfile = async (updates: {
    full_name: string;
    bio?: string;
    avatar_url?: string;
  }): Promise<AuthResult> => {
    if (!isSupabaseConfigured || !supabase) {
      const updated = { ...user, ...updates };
      LMSStore.setCurrentUser(updated);
      setUser(updated);
      return { success: true };
    }

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: updates.full_name,
        bio: updates.bio || null,
        avatar_url: updates.avatar_url || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    if (error) {
      return { success: false, error: error.message };
    }

    setUser((prev) => ({
      ...prev,
      full_name: updates.full_name,
      bio: updates.bio,
      avatar_url: updates.avatar_url,
    }));

    return { success: true };
  };

  const switchUser = (newProfile: UserProfile) => {
    LMSStore.setCurrentUser(newProfile);
    setUser(newProfile);
  };

  const updateUserRole = async (userId: string, newRole: UserRole) => {
    if (!isSupabaseConfigured || !supabase) {
      LMSStore.updateProfileRole(userId, newRole);
      setAllProfiles(LMSStore.getProfiles());
      if (user.id === userId) {
        setUser((prev) => ({ ...prev, role: newRole }));
      }
      return;
    }

    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole, updated_at: new Date().toISOString() })
      .eq('id', userId);

    if (!error) {
      await refreshProfiles();
      if (user.id === userId) {
        setUser((prev) => ({ ...prev, role: newRole }));
      }
    }
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
      setUser(GUEST_USER);
      setIsAuthenticated(false);
      setAllProfiles([]);
      router.push('/login');
      return;
    }

    LMSStore.logout();
    const fallback = INITIAL_PROFILES[2];
    setUser(fallback);
  };

  const resetDemoData = () => {
    LMSStore.resetToDemoData();
    setUser(INITIAL_PROFILES[0]);
    setAllProfiles(INITIAL_PROFILES);
    window.location.reload();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user.role,
        isAuthenticated,
        isLoading,
        isSupabaseMode: isSupabaseConfigured,
        allProfiles,
        signIn,
        signUp,
        requestPasswordReset,
        updatePassword,
        updateProfile,
        refreshProfiles,
        switchUser,
        updateUserRole,
        logout,
        resetDemoData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
