'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/auth-context';
import { NocturnLogo } from '@/components/ui/nocturn-logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function ResetPasswordPage() {
  const router = useRouter();
  const { updatePassword } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError('Kata sandi baru minimal harus 6 karakter.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setIsSubmitting(true);
    const result = await updatePassword(password);
    setIsSubmitting(false);

    if (!result.success) {
      setError(result.error || 'Gagal memperbarui kata sandi.');
      return;
    }

    setDone(true);
    setTimeout(() => {
      router.replace('/');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-black flex flex-col justify-center items-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <NocturnLogo size="lg" />
        </div>

        <Card className="border-neutral-200 dark:border-neutral-800 shadow-lg">
          <CardContent className="p-6 sm:p-7 space-y-5">
            <div className="space-y-1">
              <h1 className="text-lg font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
                Buat Kata Sandi Baru
              </h1>
              <p className="text-xs text-neutral-500">
                Masukkan kata sandi baru untuk akun NocturnLearn Anda.
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/80 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {done ? (
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 text-xs text-emerald-800 dark:text-emerald-300 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>Kata sandi berhasil diperbarui! Mengarahkan ke dashboard...</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label="Kata Sandi Baru"
                  type="password"
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <Input
                  label="Konfirmasi Kata Sandi Baru"
                  type="password"
                  placeholder="Ulangi kata sandi baru"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />

                <Button type="submit" className="w-full" isLoading={isSubmitting}>
                  Simpan Kata Sandi Baru
                </Button>
              </form>
            )}

            <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 text-center">
              <Link href="/login" className="text-xs text-neutral-500 hover:underline">
                Kembali ke Halaman Masuk
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
