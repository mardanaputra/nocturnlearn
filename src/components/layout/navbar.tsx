'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { NocturnLogo } from '@/components/ui/nocturn-logo';
import { useAuth } from '@/lib/context/auth-context';
import { Badge } from '@/components/ui/badge';
import {
  ChevronDown,
  LogOut,
  RefreshCw,
  Shield,
  GraduationCap,
  BookOpen,
  User,
  Database,
} from 'lucide-react';

export function Navbar({ onToggleSidebar }: { onToggleSidebar?: () => void }) {
  const { user, role, allProfiles, isSupabaseMode, switchUser, logout, resetDemoData } = useAuth();
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const roleBadge = {
    teacher: { label: 'Pengajar', variant: 'blue' as const, icon: BookOpen },
    student: { label: 'Siswa', variant: 'info' as const, icon: GraduationCap },
    admin: { label: 'Admin', variant: 'yellow' as const, icon: Shield },
  }[role];

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 md:px-6 bg-white/90 dark:bg-neutral-950/90 backdrop-blur-md border-b border-neutral-200/80 dark:border-neutral-800 transition-colors">
      <div className="flex items-center gap-3.5">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="md:hidden p-2 rounded-xl text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            aria-label="Toggle Menu"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        )}
        <Link href="/" className="flex items-center">
          <NocturnLogo size="sm" />
        </Link>
        <span className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800/60 text-[11px] font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
          LMS Platform
        </span>
      </div>

      {/* Right controls: User Profile & Logout */}
      <div className="flex items-center gap-3">
        {!isSupabaseMode && (
          <button
            onClick={() => {
              if (confirm('Reset ulang data demo ke kondisi awal?')) {
                resetDemoData();
              }
            }}
            title="Reset data demo"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Reset Demo</span>
          </button>
        )}

        {/* User Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowUserDropdown(!showUserDropdown)}
            className="flex items-center gap-2.5 p-1.5 pr-3 rounded-full border border-neutral-200 dark:border-neutral-800 hover:border-blue-300 dark:hover:border-blue-700 bg-white dark:bg-neutral-900 shadow-2xs transition-all text-left"
          >
            <img
              src={user.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
              alt={user.full_name}
              className="w-7 h-7 rounded-full object-cover ring-2 ring-blue-500/20"
            />
            <div className="hidden sm:flex flex-col">
              <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 leading-tight">
                {user.full_name}
              </span>
              <span className="text-[10px] font-medium text-blue-600 dark:text-blue-400 capitalize">
                {roleBadge?.label || role}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
          </button>

          {showUserDropdown && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowUserDropdown(false)}
              />
              <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-xl z-50 p-2.5 animate-in fade-in zoom-in-95 duration-150">
                {/* Active Account Info */}
                <div className="px-3 pb-3 mb-2 border-b border-neutral-100 dark:border-neutral-800 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-neutral-900 dark:text-neutral-100 truncate">
                      {user.full_name}
                    </span>
                    <Badge size="sm" variant={roleBadge?.variant || 'default'}>
                      {roleBadge?.label || role}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-neutral-400 font-mono truncate">{user.email}</p>
                  {isSupabaseMode && (
                    <div className="flex items-center gap-1.5 text-[10px] text-blue-600 dark:text-blue-400 pt-0.5 font-medium">
                      <Database className="w-3 h-3" />
                      <span>Terhubung ke Supabase Auth</span>
                    </div>
                  )}
                </div>

                {/* Quick Demo Switcher (Only in offline/no-Supabase mode) */}
                {!isSupabaseMode && (
                  <div className="space-y-1 mb-2 pb-2 border-b border-neutral-100 dark:border-neutral-800">
                    <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                      Ganti Peran Pengguna (Demo)
                    </p>
                    {allProfiles.map((p) => {
                      const isSelected = p.id === user.id;
                      return (
                        <button
                          key={p.id}
                          onClick={() => {
                            switchUser(p);
                            setShowUserDropdown(false);
                          }}
                          className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-colors ${
                            isSelected
                              ? 'bg-blue-50 dark:bg-blue-950/30 font-medium'
                              : 'hover:bg-neutral-50 dark:hover:bg-neutral-800/50'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <img
                              src={p.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                              alt={p.full_name}
                              className="w-6 h-6 rounded-full object-cover"
                            />
                            <div className="flex flex-col">
                              <span className="text-xs font-medium text-neutral-900 dark:text-neutral-100">
                                {p.full_name}
                              </span>
                              <span className="text-[10px] text-neutral-400">{p.email}</span>
                            </div>
                          </div>
                          <Badge
                            size="sm"
                            variant={
                              p.role === 'teacher'
                                ? 'blue'
                                : p.role === 'student'
                                ? 'info'
                                : 'yellow'
                            }
                          >
                            {p.role === 'teacher' ? 'Guru' : p.role === 'student' ? 'Siswa' : 'Admin'}
                          </Badge>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Navigation & Logout Actions */}
                <div className="space-y-1">
                  <Link
                    href="/profile"
                    onClick={() => setShowUserDropdown(false)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  >
                    <User className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span>Profil & Pengaturan</span>
                  </Link>

                  <button
                    onClick={() => {
                      setShowUserDropdown(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Keluar</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
