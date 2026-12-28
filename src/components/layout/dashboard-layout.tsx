'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Navbar } from './navbar';
import { Sidebar } from './sidebar';
import { useAuth } from '@/lib/context/auth-context';
import { LMSStore } from '@/lib/store/lms-store';
import { NocturnLogo } from '@/components/ui/nocturn-logo';
import { Button } from '@/components/ui/button';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isAuthenticated, isLoading, role, user } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      const nextParam = pathname && pathname !== '/' ? `?next=${encodeURIComponent(pathname)}` : '';
      router.replace(`/login${nextParam}`);
    }
  }, [isLoading, isAuthenticated, pathname, router]);

  useEffect(() => {
    if (!isAuthenticated || !user?.id || user.id === 'guest') return;

    const courseMatch = pathname.match(/^\/courses\/([^/]+)/);
    const activeCourseId = courseMatch ? courseMatch[1] : undefined;

    const interval = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      LMSStore.trackActiveTime({
        studentId: user.id,
        courseId: activeCourseId,
        seconds: 5,
      });
    }, 5000);

    return () => window.clearInterval(interval);
  }, [isAuthenticated, user?.id, pathname]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-neutral-50 dark:bg-black flex flex-col items-center justify-center p-6 space-y-4">
        <NocturnLogo size="lg" />
        <div className="flex items-center gap-2 text-xs text-neutral-500">
          <span className="w-2 h-2 rounded-full bg-neutral-400 animate-ping" />
          <span>Memverifikasi sesi akun...</span>
        </div>
      </div>
    );
  }

  // Role-based access control (PRD AUTH-04)
  const isAdminRoute = pathname.startsWith('/admin');
  const isGradebookRoute = pathname.startsWith('/gradebook');
  const isQuestionBankRoute = pathname.startsWith('/dashboard/question-bank');
  const isUnauthorized =
    (isAdminRoute && role !== 'admin') ||
    (isGradebookRoute && role === 'student') ||
    (isQuestionBankRoute && role === 'student');

  return (
    <div className="min-h-screen bg-neutral-50/50 dark:bg-black text-neutral-900 dark:text-neutral-100 flex flex-col">
      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
      <div className="flex flex-1 pt-0">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main className="flex-1 md:ml-64 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto transition-all">
          {isUnauthorized ? (
            <div className="max-w-md mx-auto mt-16 p-8 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-center space-y-4 shadow-sm">
              <div className="w-12 h-12 mx-auto rounded-full bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
                Akses Terbatas
              </h2>
              <p className="text-xs text-neutral-500 leading-relaxed">
                Halaman ini tidak tersedia untuk peran akun Anda saat ini.
              </p>
              <Link href="/" className="inline-block pt-2">
                <Button size="sm">
                  <ArrowLeft className="w-4 h-4 mr-1.5" />
                  Kembali ke Dashboard
                </Button>
              </Link>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
