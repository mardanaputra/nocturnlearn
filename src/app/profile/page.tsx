'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useAuth } from '@/lib/context/auth-context';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input, Textarea } from '@/components/ui/input';
import { Check, AlertCircle, KeyRound } from 'lucide-react';
import { LMSStore } from '@/lib/store/lms-store';

export default function ProfilePage() {
  const { user, role, updateProfile, updatePassword, isSupabaseMode } = useAuth();
  const [fullName, setFullName] = useState(user.full_name);
  const [bio, setBio] = useState(user.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user.avatar_url || '');
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Password change state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  useEffect(() => {
    setFullName(user.full_name);
    setBio(user.bio || '');
    setAvatarUrl(user.avatar_url || '');
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSaving(true);

    const res = await updateProfile({
      full_name: fullName.trim(),
      bio: bio.trim(),
      avatar_url: avatarUrl.trim(),
    });

    setIsSaving(false);

    if (!res.success) {
      setError(res.error || 'Gagal memperbarui profil.');
      return;
    }

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage(null);

    if (newPassword.length < 6) {
      setPasswordMessage({ text: 'Kata sandi baru minimal 6 karakter.', error: true });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage({ text: 'Konfirmasi kata sandi tidak cocok.', error: true });
      return;
    }

    setIsUpdatingPassword(true);
    const res = await updatePassword(newPassword);
    setIsUpdatingPassword(false);

    if (!res.success) {
      setPasswordMessage({ text: res.error || 'Gagal mengganti kata sandi.', error: true });
      return;
    }

    setNewPassword('');
    setConfirmPassword('');
    setPasswordMessage({ text: 'Kata sandi berhasil diperbarui!' });
  };

  const userCourses =
    role === 'teacher'
      ? LMSStore.getTeacherCourses(user.id)
      : LMSStore.getStudentEnrolledCourses(user.id);

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="pb-2 border-b border-neutral-200 dark:border-neutral-800">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Profil Pengguna & Pengaturan
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            Informasi akun dan preferensi identitas di NocturnLearn.
          </p>
        </div>

        {isSaved && (
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
            <Check className="w-4 h-4" />
            Profil Anda berhasil diperbarui!
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs font-semibold text-red-800 dark:text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left card: Avatar & Role preview */}
          <Card className="p-6 text-center space-y-4 md:col-span-1 flex flex-col items-center h-fit">
            <img
              src={avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
              alt={fullName}
              className="w-24 h-24 rounded-full object-cover ring-2 ring-neutral-200 dark:ring-neutral-700 shadow-sm"
            />
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                {fullName}
              </h3>
              <p className="text-xs text-neutral-400 font-mono">{user.email}</p>
            </div>

            <Badge
              variant={role === 'teacher' ? 'default' : role === 'student' ? 'info' : 'warning'}
            >
              {role === 'teacher' ? 'Guru / Pengajar' : role === 'student' ? 'Siswa / Mahasiswa' : 'Admin'}
            </Badge>

            <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 text-xs text-neutral-500 w-full space-y-2">
              <div className="flex justify-between">
                <span>{role === 'teacher' ? 'Kelas Diajar' : 'Kelas Diikuti'}:</span>
                <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                  {userCourses.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Bergabung:</span>
                <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                  {new Date(user.created_at).toLocaleDateString('id-ID')}
                </span>
              </div>
            </div>
          </Card>

          {/* Right column: Edit Profile & Security */}
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Edit Data Diri</CardTitle>
                <CardDescription>
                  Perbarui nama lengkap, bio singkat, dan URL avatar foto profil Anda.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSave} className="space-y-4">
                  <Input
                    label="Nama Lengkap"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />

                  <Input
                    label="Alamat Email (Akun Sesi)"
                    value={user.email}
                    disabled
                    helperText="Email terikat dengan identitas autentikasi Supabase."
                  />

                  <Input
                    label="URL Foto Profil (Avatar)"
                    placeholder="https://..."
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                  />

                  <Textarea
                    label="Bio / Ringkasan Diri"
                    placeholder="Tuliskan latar belakang pendidikan atau bidang minat Anda..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    rows={3}
                  />

                  <div className="flex justify-end pt-2">
                    <Button type="submit" isLoading={isSaving}>
                      Simpan Perubahan
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            {isSupabaseMode && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-neutral-500" />
                    Ubah Kata Sandi
                  </CardTitle>
                  <CardDescription>
                    Perbarui kata sandi akun Anda untuk menjaga keamanan akses.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleChangePassword} className="space-y-4">
                    {passwordMessage && (
                      <div
                        className={`p-3 rounded-lg text-xs font-medium ${
                          passwordMessage.error
                            ? 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300'
                            : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                        }`}
                      >
                        {passwordMessage.text}
                      </div>
                    )}

                    <Input
                      label="Kata Sandi Baru"
                      type="password"
                      placeholder="Minimal 6 karakter"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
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

                    <div className="flex justify-end pt-2">
                      <Button type="submit" variant="outline" isLoading={isUpdatingPassword}>
                        Perbarui Kata Sandi
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
