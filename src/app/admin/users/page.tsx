'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useAuth } from '@/lib/context/auth-context';
import { UserRole } from '@/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, Search } from 'lucide-react';

export default function AdminUsersPage() {
  const { allProfiles, updateUserRole, refreshProfiles } = useAuth();
  const [search, setSearch] = useState('');
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    refreshProfiles();
  }, [refreshProfiles]);

  const filteredUsers = allProfiles.filter(
    (p) =>
      p.full_name.toLowerCase().includes(search.toLowerCase()) ||
      p.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleRoleChange = async (userId: string, newRole: UserRole, name: string) => {
    await updateUserRole(userId, newRole);
    setNotification(`Peran ${name} berhasil diubah menjadi ${newRole.toUpperCase()}`);
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-neutral-800 dark:text-neutral-200" />
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
                Manajemen Pengguna & Peran (Admin)
              </h1>
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              Tetapkan dan kelola hak akses akun pengguna (Siswa, Pengajar, atau Admin) secara aman.
            </p>
          </div>
        </div>

        {notification && (
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-800 dark:text-emerald-300 animate-in fade-in">
            ✓ {notification}
          </div>
        )}

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="Cari berdasarkan nama atau email pengguna..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white"
          />
        </div>

        {/* Users Table */}
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle className="text-sm">Daftar Akun Terdaftar</CardTitle>
            <CardDescription>
              Role pengguna tersimpan di database dan membatasi akses routing serta otorisasi API.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {filteredUsers.map((profile) => (
                <div
                  key={profile.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-neutral-50/60 dark:hover:bg-neutral-800/30 transition-colors"
                >
                  <div className="flex items-center gap-3.5">
                    <img
                      src={profile.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                      alt={profile.full_name}
                      className="w-10 h-10 rounded-full object-cover ring-1 ring-neutral-200 dark:ring-neutral-700"
                    />
                    <div className="space-y-0.5">
                      <p className="text-xs sm:text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                        {profile.full_name}
                      </p>
                      <p className="text-[11px] text-neutral-400 font-mono">{profile.email}</p>
                      {profile.bio && (
                        <p className="text-[11px] text-neutral-500 line-clamp-1">{profile.bio}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <Badge
                      size="sm"
                      variant={
                        profile.role === 'admin'
                          ? 'warning'
                          : profile.role === 'teacher'
                          ? 'default'
                          : 'info'
                      }
                    >
                      {profile.role === 'teacher' ? 'Pengajar' : profile.role === 'student' ? 'Siswa' : 'Admin'}
                    </Badge>

                    {/* Role changer selector */}
                    <select
                      value={profile.role}
                      onChange={(e) =>
                        handleRoleChange(profile.id, e.target.value as UserRole, profile.full_name)
                      }
                      className="text-xs px-2.5 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 font-medium text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-black"
                    >
                      <option value="student">Ubah ke Siswa</option>
                      <option value="teacher">Ubah ke Pengajar</option>
                      <option value="admin">Ubah ke Admin</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
