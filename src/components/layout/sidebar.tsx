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
  Shield,
  User,
  ExternalLink,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { role, isSupabaseMode, logout } = useAuth();

  const studentLinks = [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/courses', label: 'Kelas Saya', icon: BookOpen },
    { href: '/tasks', label: 'Aktivitas & Project', icon: ClipboardList },
    { href: '/assessments', label: 'Evaluasi & Kuis', icon: CheckSquare },
    { href: '/my-grades', label: 'Nilai Saya', icon: Award },
    { href: '/profile', label: 'Profil Saya', icon: User },
  ];

  const teacherLinks = [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/courses', label: 'Kelas Pembelajaran', icon: BookOpen },
    { href: '/tasks', label: 'Aktivitas & Project', icon: ClipboardList },
    { href: '/assessments', label: 'Evaluasi & Kuis', icon: CheckSquare },
    { href: '/gradebook', label: 'Buku Nilai', icon: Award },
    { href: '/profile', label: 'Profil Pengajar', icon: User },
  ];

  const adminLinks = [
    { href: '/', label: 'Dashboard Overview', icon: LayoutDashboard },
    { href: '/admin/users', label: 'Pengguna & Peran', icon: Users },
    { href: '/courses', label: 'Semua Kelas', icon: BookOpen },
    { href: '/gradebook', label: 'Pantau Nilai', icon: Award },
  ];

  const links = role === 'admin' ? adminLinks : role === 'teacher' ? teacherLinks : studentLinks;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 w-64 bg-neutral-50/80 dark:bg-neutral-900/60 backdrop-blur-md border-r border-neutral-200 dark:border-neutral-800 transition-transform duration-200 ease-in-out md:translate-x-0 flex flex-col justify-between ${isOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <div className="p-4 space-y-6 overflow-y-auto">
          {/* Role Indicator Banner */}
          <div className="px-3 py-2.5 rounded-lg bg-neutral-200/60 dark:bg-neutral-800/80 border border-neutral-300/40 dark:border-neutral-700/50">
            <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block">
              Akses Sistem
            </span>
            <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5 mt-0.5">
              {role === 'teacher' ? 'Guru / Pengajar' : role === 'student' ? 'Siswa / Mahasiswa' : 'Administrator'}
            </span>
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
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${isActive
                    ? 'bg-black text-white dark:bg-white dark:text-black shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800/60'
                    }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer info & tagline */}
        <div className="p-4 border-t border-neutral-200 dark:border-neutral-800 space-y-2">
          <div className="text-[11px] text-neutral-400 font-mono flex items-center justify-between">
            <span>{isSupabaseMode ? 'Supabase Auth' : 'Demo Mode'}</span>
            <span className="text-emerald-500 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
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
