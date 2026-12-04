'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/context/auth-context';
import { NocturnLogo } from '@/components/ui/nocturn-logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Eye, EyeOff, Lock, Mail, AlertCircle, ArrowRight, Sparkles } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get('next') || '/';

  const { signIn, isAuthenticated, isLoading, isSupabaseMode } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace(nextUrl);
    }
  }, [isLoading, isAuthenticated, router, nextUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Silakan masukkan email dan kata sandi Anda.');
      return;
    }

    setIsSubmitting(true);
    const result = await signIn(email, password);
    setIsSubmitting(false);

    if (!result.success) {
      setError(result.error || 'Gagal masuk. Periksa kembali kredensial Anda.');
      return;
    }

    router.replace(nextUrl);
  };

  const handleQuickFill = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Password123!');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black flex flex-col justify-center items-center p-4 sm:p-6 relative overflow-hidden">
      {/* Subtle Blue & Yellow Ambient Accents */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-blue-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-amber-400/10 blur-3xl" />

      <div className="w-full max-w-md space-y-6 relative z-10">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <NocturnLogo size="xl" />
          <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-xs leading-relaxed">
            Masuk ke ruang belajar digital Anda untuk mengakses kelas, materi, tugas, dan evaluasi.
          </p>
        </div>

        {/* Login Card */}
        <Card className="border-neutral-200/90 dark:border-neutral-800 shadow-xl shadow-slate-900/5">
          <div className="h-1 w-full bg-gradient-to-r from-blue-600 via-blue-500 to-amber-400" />
          <CardContent className="p-6 sm:p-7 space-y-5">
            <div className="space-y-1">
              <h1 className="text-lg font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
                Masuk ke Akun
              </h1>
              <p className="text-xs text-neutral-500">
                Gunakan email dan kata sandi yang terdaftar di NocturnLearn.
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/80 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <Input
                  label="Alamat Email"
                  type="email"
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="password-input"
                    className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 dark:text-neutral-300"
                  >
                    Kata Sandi
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-[11px] font-medium text-neutral-500 hover:text-black dark:hover:text-white transition-colors"
                  >
                    Lupa kata sandi?
                  </Link>
                </div>

                <div className="relative">
                  <input
                    id="password-input"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Masukkan kata sandi"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                    className="w-full px-3.5 py-2 pr-10 text-sm rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-transparent transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" variant="blue" className="w-full" isLoading={isSubmitting}>
                <span>Masuk ke Dashboard</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </form>

            <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 text-center">
              <p className="text-xs text-neutral-500">
                Belum punya akun siswa?{' '}
                <Link
                  href="/register"
                  className="font-semibold text-neutral-900 dark:text-neutral-100 hover:underline"
                >
                  Daftar di sini
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Quick Fill Demo Helper */}
        <Card className="border-dashed border-blue-200 dark:border-blue-900/60 bg-blue-50/40 dark:bg-neutral-900/60">
          <CardContent className="p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Akun Uji Coba {isSupabaseMode ? '(Supabase Live)' : '(Demo Lokal)'}
              </span>
              <span className="text-[10px] text-neutral-500 font-mono">Pass: Password123!</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleQuickFill('budi@nocturnlearn.id')}
                className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-black dark:hover:border-white text-left transition-all"
              >
                <span className="block text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                  Budi Santoso
                </span>
                <span className="block text-[10px] text-neutral-400">Pengajar</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('siti@nocturnlearn.id')}
                className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-black dark:hover:border-white text-left transition-all"
              >
                <span className="block text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                  Siti Rahma
                </span>
                <span className="block text-[10px] text-neutral-400">Siswa</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('admin@nocturnlearn.id')}
                className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-black dark:hover:border-white text-left transition-all"
              >
                <span className="block text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                  Admin
                </span>
                <span className="block text-[10px] text-neutral-400">Administrator</span>
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-neutral-50 dark:bg-black flex items-center justify-center">
          <NocturnLogo size="lg" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
