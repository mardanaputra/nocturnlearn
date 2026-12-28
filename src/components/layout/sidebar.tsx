'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/context/auth-context';
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  CheckSquare,
  Award,
  Users,
  User,
  Shield,
  ShieldCheck,
  Database,
  GraduationCap,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { role, isSupabaseMode } = useAuth();

  const studentLinks = [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/courses', label: 'Kelas Saya', icon: BookOpen },
    { href: '/tasks', label: 'Aktivitas & Project', icon: ClipboardList },
    { href: '/assessments', label: 'Evaluasi & Kuis', icon: CheckSquare },
    { href: '/exams', label: 'Ujian Proctored', icon: ShieldCheck },
    { href: '/my-grades', label: 'Nilai Saya', icon: Award },
    { href: '/profile', label: 'Profil Saya', icon: User },
  ];

  const teacherLinks = [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/courses', label: 'Kelas Pembelajaran', icon: BookOpen },
    { href: '/tasks', label: 'Aktivitas & Project', icon: ClipboardList },
    { href: '/assessments', label: 'Evaluasi & Kuis', icon: CheckSquare },
    { href: '/exams', label: 'Ujian Proctored', icon: ShieldCheck },
    { href: '/dashboard/question-bank', label: 'Bank Soal TI', icon: Database },
    { href: '/gradebook', label: 'Buku Nilai', icon: Award },
    { href: '/profile', label: 'Profil Pengajar', icon: User },
  ];

  const adminLinks = [
    { href: '/', label: 'Dashboard Overview', icon: LayoutDashboard },
    { href: '/admin/users', label: 'Pengguna & Peran', icon: Users },
    { href: '/courses', label: 'Semua Kelas', icon: BookOpen },
    { href: '/exams', label: 'Ujian Proctored', icon: ShieldCheck },
    { href: '/dashboard/question-bank', label: 'Bank Soal TI', icon: Database },
    { href: '/gradebook', label: 'Pantau Nilai', icon: Award },
  ];

  const links = role === 'admin' ? adminLinks : role === 'teacher' ? teacherLinks : studentLinks;

  const roleCardStyle =
    role === 'admin'
      ? 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200/80 dark:border-amber-800/50 text-amber-900 dark:text-amber-200'
      : 'bg-blue-50/70 dark:bg-blue-950/30 border-blue-200/70 dark:border-blue-800/50 text-blue-950 dark:text-blue-100';

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 w-64 bg-white/95 dark:bg-neutral-950/95 backdrop-blur-md border-r border-neutral-200/80 dark:border-neutral-800 transition-transform duration-200 ease-in-out md:translate-x-0 flex flex-col justify-between ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 space-y-5 overflow-y-auto">
          {/* Role Indicator Card */}
          <div className={`px-3.5 py-3 rounded-xl border ${roleCardStyle}`}>
            <span className="text-[10px] font-bold uppercase tracking-wider opacity-70 block">
              Akses Sistem
            </span>
            <div className="text-xs font-bold flex items-center gap-2 mt-1">
              {role === 'teacher' && <BookOpen className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />}
              {role === 'student' && <GraduationCap className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />}
              {role === 'admin' && <Shield className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />}
              <span>
                {role === 'teacher' ? 'Guru / Pengajar' : role === 'student' ? 'Siswa / Mahasiswa' : 'Administrator'}
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => onClose()}
                  className={`relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 shadow-sm'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100/80 dark:hover:bg-neutral-900'
                  }`}
                >
                  {isActive && (
                    <span className="absolute left-1 top-2 bottom-2 w-1 rounded-full bg-blue-500" />
                  )}
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? 'text-amber-400 dark:text-blue-600' : 'text-neutral-400'
                    }`}
                  />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer info & tagline */}
        <div className="p-4 border-t border-neutral-100 dark:border-neutral-800/80 space-y-1.5">
          <div className="text-[11px] text-neutral-500 font-mono flex items-center justify-between">
            <span>{isSupabaseMode ? 'Supabase Auth' : 'Demo Mode'}</span>
            <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Live
            </span>
          </div>
          <p className="text-[10px] text-neutral-400 italic">
            &ldquo;Knowledge Never Sleeps.&rdquo;
          </p>
        </div>
      </aside>
    </>
  );
}
