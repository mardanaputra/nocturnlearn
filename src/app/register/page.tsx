'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/auth-context';
import { NocturnLogo } from '@/components/ui/nocturn-logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { AlertCircle, CheckCircle2, ArrowRight, ShieldCheck } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { signUp, isAuthenticated, isLoading } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace('/');
    }
  }, [isLoading, isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!fullName.trim() || !email.trim() || !password) {
      setError('Semua kolom wajib diisi.');
      return;
    }

    if (password.length < 6) {
      setError('Kata sandi minimal harus 6 karakter.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setIsSubmitting(true);
    const result = await signUp(fullName, email, password);
    setIsSubmitting(false);

    if (!result.success) {
      setError(result.error || 'Pendaftaran gagal. Silakan coba lagi.');
      return;
    }

    if (result.needsEmailVerification) {
      setSuccessMessage(
        'Pendaftaran berhasil! Silakan periksa email Anda dan klik tautan verifikasi sebelum masuk.'
      );
    } else {
      router.replace('/');
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-black flex flex-col justify-center items-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <NocturnLogo size="xl" />
          <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-xs">
            Buat akun siswa/mahasiswa untuk mengikuti kelas, mengakses materi, dan mengerjakan evaluasi.
          </p>
        </div>

        <Card className="border-neutral-200 dark:border-neutral-800 shadow-lg">
          <CardContent className="p-6 sm:p-7 space-y-5">
            <div className="space-y-1">
              <h1 className="text-lg font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
                Daftar Akun Siswa
              </h1>
              <p className="text-xs text-neutral-500">
                Lengkapi data berikut untuk mendaftar ke NocturnLearn.
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/80 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {successMessage ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 text-xs text-emerald-800 dark:text-emerald-300 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-semibold">Verifikasi Email Diperlukan</p>
                    <p>{successMessage}</p>
                  </div>
                </div>
                <Link href="/login" className="block">
                  <Button variant="outline" className="w-full">
                    Kembali ke Halaman Masuk
                  </Button>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label="Nama Lengkap"
                  placeholder="Contoh: Siti Rahma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  autoComplete="name"
                  required
                />

                <Input
                  label="Alamat Email"
                  type="email"
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />

                <Input
                  label="Kata Sandi"
                  type="password"
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />

                <Input
                  label="Konfirmasi Kata Sandi"
                  type="password"
                  placeholder="Ulangi kata sandi"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />

                <div className="p-3 rounded-lg bg-neutral-100 dark:bg-neutral-800/70 text-[11px] text-neutral-600 dark:text-neutral-400 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-neutral-500" />
                  <span>
                    Pendaftaran mandiri menetapkan peran sebagai <strong>Siswa/Mahasiswa</strong>. Hak akses Pengajar ditetapkan oleh Admin.
                  </span>
                </div>

                <Button type="submit" className="w-full" isLoading={isSubmitting}>
                  <span>Buat Akun Siswa</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </form>
            )}

            <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 text-center">
              <p className="text-xs text-neutral-500">
                Sudah memiliki akun?{' '}
                <Link
                  href="/login"
                  className="font-semibold text-neutral-900 dark:text-neutral-100 hover:underline"
                >
                  Masuk di sini
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
