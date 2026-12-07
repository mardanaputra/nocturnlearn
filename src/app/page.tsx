'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useAuth } from '@/lib/context/auth-context';
import { LMSStore } from '@/lib/store/lms-store';
import { LearningAnalytics } from '@/components/dashboard/learning-analytics';
import { Course, LearningItem, Submission } from '@/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog } from '@/components/ui/dialog';
import { Input, Textarea } from '@/components/ui/input';
import {
  BookOpen,
  Users,
  CheckSquare,
  Plus,
  ArrowRight,
  Sparkles,
  ClipboardList,
  Award,
  KeyRound,
  Check,
} from 'lucide-react';

export default function DashboardPage() {
  const { user, role } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [items, setItems] = useState<LearningItem[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  // Modals state
  const [isCreateCourseOpen, setIsCreateCourseOpen] = useState(false);
  const [isJoinCourseOpen, setIsJoinCourseOpen] = useState(false);
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseDesc, setNewCourseDesc] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [joinMessage, setJoinMessage] = useState<{ text: string; error?: boolean } | null>(null);

  const loadData = () => {
    if (role === 'teacher') {
      setCourses(LMSStore.getTeacherCourses(user.id));
    } else if (role === 'student') {
      setCourses(LMSStore.getStudentEnrolledCourses(user.id));
    } else {
      setCourses(LMSStore.getCourses());
    }
    setItems(LMSStore.getItems());
    setSubmissions(LMSStore.getSubmissions());
  };

  useEffect(() => {
    loadData();
  }, [user.id, role]);

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseTitle.trim()) return;

    LMSStore.createCourse({
      title: newCourseTitle.trim(),
      description: newCourseDesc.trim(),
      teacherId: user.id,
      teacherName: user.full_name,
    });

    setNewCourseTitle('');
    setNewCourseDesc('');
    setIsCreateCourseOpen(false);
    loadData();
  };

  const handleJoinCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;

    const result = LMSStore.joinCourseByCode(user, joinCode.trim());
    if (result.success) {
      setJoinMessage({ text: result.message });
      setTimeout(() => {
        setIsJoinCourseOpen(false);
        setJoinCode('');
        setJoinMessage(null);
        loadData();
      }, 1000);
    } else {
      setJoinMessage({ text: result.message, error: true });
    }
  };

  // Pending submissions needing grading for teacher
  const pendingSubmissions = submissions.filter((s) => s.status === 'submitted');

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-in fade-in duration-200">
        {/* Clean SaaS Header Banner */}
        <Card featured className="p-6 sm:p-8 relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5 flex-wrap">
                <Badge variant="blue" size="sm">
                  <Sparkles className="w-3 h-3 text-amber-300" />
                  NocturnLearn LMS
                </Badge>
                <span className="text-xs text-slate-400">|</span>
                <span className="text-xs font-medium text-slate-500">
                  Knowledge Never Sleeps
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-neutral-900 dark:text-white">
                Halo, {user.full_name}
              </h1>
              <p className="text-[13px] sm:text-sm text-slate-500 dark:text-neutral-400 max-w-xl leading-relaxed">
                {role === 'teacher'
                  ? 'Kelola materi pembelajaran, bagikan aktivitas & evaluasi, dan rekap penilaian peserta kelas Anda secara terstruktur.'
                  : role === 'student'
                  ? 'Pantau materi aktif, kumpulkan tugas dan project, serta ikuti evaluasi terjadwal dalam satu tempat.'
                  : 'Pantau operasional platform, kelola peran pengguna, dan tinjau seluruh kelas aktif.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {role === 'teacher' && (
                <Button variant="blue" onClick={() => setIsCreateCourseOpen(true)}>
                  <Plus className="w-4 h-4" />
                  Buat Kelas Baru
                </Button>
              )}

              {role === 'student' && (
                <Button variant="blue" onClick={() => setIsJoinCourseOpen(true)}>
                  <KeyRound className="w-4 h-4" />
                  Gabung Kode Kelas
                </Button>
              )}

              {role === 'admin' && (
                <Link href="/admin/users">
                  <Button variant="blue">
                    <Users className="w-4 h-4" />
                    Kelola Pengguna
                  </Button>
                </Link>
              )}

              <Link href="/courses">
                <Button variant="outline">Semua Kelas</Button>
              </Link>
            </div>
          </div>
        </Card>

        {/* Quick Metrics Bar (Clean SaaS Stat Cards) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-slate-500">
                {role === 'teacher' ? 'Kelas Diajar' : role === 'student' ? 'Kelas Diikuti' : 'Total Kelas'}
              </span>
              <Badge variant="info" size="sm">Aktif</Badge>
            </div>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="text-3xl font-bold tracking-[-0.03em] text-neutral-900 dark:text-white tabular-nums">
                {courses.length}
              </span>
              <span className="text-xs text-slate-400">/ kelas</span>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-slate-500">
                {role === 'teacher' ? 'Perlu Dinilai' : 'Tugas & Project'}
              </span>
              <Badge variant="yellow" size="sm">Aktivitas</Badge>
            </div>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="text-3xl font-bold tracking-[-0.03em] text-neutral-900 dark:text-white tabular-nums">
                {role === 'teacher'
                  ? pendingSubmissions.length
                  : items.filter((i) => i.type === 'activity' || i.type === 'project').length}
              </span>
              <span className="text-xs text-slate-400">/ item</span>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-slate-500">
                Evaluasi Kuis
              </span>
              <Badge variant="warning" size="sm">Otomatis</Badge>
            </div>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="text-3xl font-bold tracking-[-0.03em] text-neutral-900 dark:text-white tabular-nums">
                {items.filter((i) => i.type === 'assessment').length}
              </span>
              <span className="text-xs text-slate-400">/ kuis</span>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-slate-500">
                {role === 'teacher' ? 'Buku Nilai' : 'Nilai Saya'}
              </span>
              <Badge variant="success" size="sm">Terekam</Badge>
            </div>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="text-3xl font-bold tracking-[-0.03em] text-neutral-900 dark:text-white tabular-nums">
                {LMSStore.getGrades().length}
              </span>
              <span className="text-xs text-slate-400">/ nilai</span>
            </div>
          </Card>
        </div>

        {/* Learning Analytics Section */}
        <LearningAnalytics courses={courses} user={user} role={role} />

        {/* Main Courses Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
                {role === 'teacher' ? 'Kelas yang Anda Kelola' : role === 'student' ? 'Kelas yang Anda Ikuti' : 'Daftar Seluruh Kelas'}
              </h2>
              <p className="text-xs text-neutral-500">
                Pilih kelas untuk melihat materi, aktivitas, dan evaluasi.
              </p>
            </div>
            <Link
              href="/courses"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
            >
              Lihat Semua ({courses.length}) <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {courses.length === 0 ? (
            <Card className="p-8 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-blue-600 dark:text-blue-400">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold">Belum Ada Kelas</h3>
              <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                {role === 'teacher'
                  ? 'Anda belum membuat kelas pembelajaran. Klik tombol di bawah untuk membuat kelas pertama.'
                  : 'Anda belum terdaftar pada kelas mana pun. Gunakan kode kelas dari pengajar Anda.'}
              </p>
              {role === 'teacher' ? (
                <Button size="sm" variant="blue" onClick={() => setIsCreateCourseOpen(true)}>
                  Buat Kelas Sekarang
                </Button>
              ) : (
                <Button size="sm" variant="yellow" onClick={() => setIsJoinCourseOpen(true)}>
                  Gabung dengan Kode
                </Button>
              )}
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {courses.slice(0, 6).map((course, idx) => {
                const members = LMSStore.getCourseMembers(course.id);
                const courseItems = LMSStore.getItems(course.id);
                const sectionsCount = LMSStore.getSections(course.id).length;
                const isFeatured = idx === 1;

                return (
                  <Card key={course.id} hoverable featured={isFeatured} className="flex flex-col justify-between group">
                    <CardHeader>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-[15px] font-bold tracking-[-0.02em] text-neutral-900 dark:text-white truncate">
                            {course.code}
                          </span>
                          <span className="text-slate-300 dark:text-neutral-700">|</span>
                          <span className="text-xs text-slate-500 truncate">{sectionsCount} Modul</span>
                        </div>
                        <Badge
                          variant={isFeatured ? 'blue' : idx % 2 === 0 ? 'success' : 'yellow'}
                          size="sm"
                        >
                          {isFeatured ? 'Populer' : 'Aktif'}
                        </Badge>
                      </div>
                      <CardDescription className="line-clamp-2 min-h-[38px]">
                        {course.title}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="py-2 space-y-3">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-[28px] font-bold tracking-[-0.03em] text-neutral-900 dark:text-white tabular-nums">
                          {courseItems.length}
                        </span>
                        <span className="text-xs text-slate-400">/ materi & tugas</span>
                      </div>

                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="text-xs text-slate-400">{members.length} peserta</span>
                        <Badge variant="success" size="sm">
                          {course.teacher_name?.split(',')[0] || 'Pengajar'}
                        </Badge>
                      </div>
                    </CardContent>

                    <CardFooter>
                      <Link href={`/courses/${course.id}`} className="w-full">
                        <Button
                          variant={isFeatured ? 'blue' : 'outline'}
                          size="md"
                          className="w-full"
                        >
                          Buka Kelas
                        </Button>
                      </Link>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Secondary Row: Pending Review & Upcoming Activities */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Submissions Section */}
          <Card>
            <CardHeader className="border-b border-neutral-100 dark:border-neutral-800">
              <div className="flex items-center justify-between">
                <CardTitle className="text-[15px]">
                  {role === 'teacher' ? 'Submission Tugas Terbaru' : 'Aktivitas & Tugas Anda'}
                </CardTitle>
                <Link href="/tasks" className="text-xs font-semibold text-blue-600 hover:underline">
                  Lihat Semua
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {submissions.slice(0, 4).map((sub) => {
                  const item = items.find((i) => i.id === sub.learning_item_id);
                  return (
                    <div key={sub.id} className="px-6 py-4 flex items-center justify-between gap-3 text-xs">
                      <div className="space-y-1">
                        <p className="font-semibold text-neutral-900 dark:text-neutral-100">
                          {item?.title || 'Tugas Praktikum'}
                        </p>
                        <p className="text-slate-500 text-[11px]">
                          Dari: <span className="font-medium">{sub.student_name}</span> • {new Date(sub.submitted_at).toLocaleDateString('id-ID')}
                        </p>
                      </div>
                      <Badge
                        size="sm"
                        variant={sub.status === 'graded' ? 'success' : 'yellow'}
                      >
                        {sub.status === 'graded' ? 'Dinilai' : 'Menunggu Nilai'}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Quick Evaluasi / Assessment Showcase */}
          <Card>
            <CardHeader className="border-b border-neutral-100 dark:border-neutral-800">
              <div className="flex items-center justify-between">
                <CardTitle className="text-[15px]">Evaluasi & Kuis Pilihan Ganda</CardTitle>
                <Link href="/assessments" className="text-xs font-semibold text-blue-600 hover:underline">
                  Buka Kuis
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {items
                  .filter((i) => i.type === 'assessment')
                  .slice(0, 4)
                  .map((quiz) => (
                    <div key={quiz.id} className="px-6 py-4 flex items-center justify-between gap-3 text-xs">
                      <div className="space-y-1">
                        <p className="font-semibold text-neutral-900 dark:text-neutral-100">
                          {quiz.title}
                        </p>
                        <p className="text-slate-500 text-[11px]">
                          Durasi: {quiz.duration_minutes || 20} Menit • Max: {quiz.max_score} Poin
                        </p>
                      </div>
                      <Link href={`/courses/${quiz.course_id}/items/${quiz.id}`}>
                        <Button size="sm" variant="outline">
                          Mulai
                        </Button>
                      </Link>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Feature Checklist Strip (Inspired by Clean SaaS Summary Card) */}
        <Card className="p-6">
          <h3 className="text-[15px] font-bold text-neutral-900 dark:text-white mb-4">
            Setiap kelas mencakup seluruh fitur belajar terpadu
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-[13px] text-slate-600 dark:text-neutral-300">
            <div className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Modul materi terstruktur per bab</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Pengumpulan tugas & proyek akhir</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-amber-500 shrink-0" />
              <span>Kuis pilihan ganda dinilai otomatis</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Umpan balik & buku nilai terintegrasi</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-amber-500 shrink-0" />
              <span>Ekspor rekap nilai ke CSV</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Keamanan data berbasis peran RLS</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Modal Buat Kelas (Teacher) */}
      <Dialog
        isOpen={isCreateCourseOpen}
        onClose={() => setIsCreateCourseOpen(false)}
        title="Buat Kelas Pembelajaran Baru"
        description="Buat ruang belajar baru untuk mengelola materi, aktivitas, dan evaluasi siswa."
      >
        <form onSubmit={handleCreateCourse} className="space-y-4">
          <Input
            label="Judul / Nama Kelas"
            placeholder="Contoh: Algoritma & Struktur Data Lanjutan"
            value={newCourseTitle}
            onChange={(e) => setNewCourseTitle(e.target.value)}
            required
          />
          <Textarea
            label="Deskripsi Kelas"
            placeholder="Jelaskan silabus singkat atau capaian pembelajaran kelas ini..."
            value={newCourseDesc}
            onChange={(e) => setNewCourseDesc(e.target.value)}
            rows={3}
          />
          <div className="p-3 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-xs text-neutral-600 dark:text-neutral-400">
            💡 Sistem akan membuatkan kode kelas unik secara otomatis untuk dibagikan kepada peserta.
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCreateCourseOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit">Terbitkan Kelas</Button>
          </div>
        </form>
      </Dialog>

      {/* Modal Gabung Kelas (Student) */}
      <Dialog
        isOpen={isJoinCourseOpen}
        onClose={() => setIsJoinCourseOpen(false)}
        title="Gabung Kelas dengan Kode"
        description="Masukkan kode kelas yang diberikan oleh pengajar Anda (misal: NOC-ALGO1)."
      >
        <form onSubmit={handleJoinCourse} className="space-y-4">
          <Input
            label="Kode Kelas"
            placeholder="NOC-XXXXX"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            required
            className="font-mono text-center tracking-widest text-base"
          />

          {joinMessage && (
            <div
              className={`p-3 rounded-lg text-xs font-medium ${
                joinMessage.error
                  ? 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400'
                  : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400'
              }`}
            >
              {joinMessage.text}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsJoinCourseOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit">Gabung Kelas</Button>
          </div>
        </form>
      </Dialog>
    </DashboardLayout>
  );
}
