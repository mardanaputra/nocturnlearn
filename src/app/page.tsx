'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useAuth } from '@/lib/context/auth-context';
import { LMSStore } from '@/lib/store/lms-store';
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
  Clock,
  Plus,
  ArrowRight,
  Sparkles,
  ClipboardList,
  Award,
  KeyRound,
  FileCheck,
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
        {/* Welcome Hero Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-neutral-900 text-white p-6 sm:p-8 border border-neutral-800 shadow-lg">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/10 text-white text-xs font-mono">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Selamat Datang di NocturnLearn</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Halo, {user.full_name}
              </h1>
              <p className="text-sm text-neutral-300 max-w-xl leading-relaxed">
                {role === 'teacher'
                  ? 'Kelola materi pembelajaran, bagikan aktivitas & evaluasi, dan rekap penilaian peserta kelas Anda secara terstruktur.'
                  : role === 'student'
                  ? 'Pantau materi aktif, kumpulkan tugas dan project, serta ikuti evaluasi terjadwal dalam satu tempat.'
                  : 'Pantau operasional platform, kelola peran pengguna, dan tinjau seluruh kelas aktif.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {role === 'teacher' && (
                <Button
                  onClick={() => setIsCreateCourseOpen(true)}
                  className="bg-white text-black hover:bg-neutral-200"
                >
                  <Plus className="w-4 h-4 mr-1.5" />
                  Buat Kelas Baru
                </Button>
              )}

              {role === 'student' && (
                <Button
                  onClick={() => setIsJoinCourseOpen(true)}
                  className="bg-white text-black hover:bg-neutral-200"
                >
                  <KeyRound className="w-4 h-4 mr-1.5" />
                  Gabung Kode Kelas
                </Button>
              )}

              {role === 'admin' && (
                <Link href="/admin/users">
                  <Button className="bg-white text-black hover:bg-neutral-200">
                    <Users className="w-4 h-4 mr-1.5" />
                    Kelola Pengguna
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* Decorative geometric bat silhouette in background */}
          <div className="absolute right-0 bottom-0 translate-x-8 translate-y-8 opacity-5 pointer-events-none">
            <svg width="280" height="280" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 4L14 8L18 7L16 11L22 13L17 16L19 20L12 17L5 20L7 16L2 13L8 11L6 7L10 8L12 4Z" />
            </svg>
          </div>
        </div>

        {/* Quick Metrics Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
                {role === 'teacher' ? 'Kelas Diajar' : role === 'student' ? 'Kelas Diikuti' : 'Total Kelas'}
              </span>
              <BookOpen className="w-4 h-4 text-neutral-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-bold tracking-tight">{courses.length}</span>
              <span className="text-xs text-neutral-400">Aktif</span>
            </div>
          </Card>

          <Card className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
                {role === 'teacher' ? 'Perlu Dinilai' : 'Tugas & Project'}
              </span>
              <ClipboardList className="w-4 h-4 text-neutral-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-bold tracking-tight">
                {role === 'teacher'
                  ? pendingSubmissions.length
                  : items.filter((i) => i.type === 'activity' || i.type === 'project').length}
              </span>
              <span className="text-xs text-neutral-400">Item</span>
            </div>
          </Card>

          <Card className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
                Evaluasi Kuis
              </span>
              <CheckSquare className="w-4 h-4 text-neutral-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-bold tracking-tight">
                {items.filter((i) => i.type === 'assessment').length}
              </span>
              <span className="text-xs text-neutral-400">Tersedia</span>
            </div>
          </Card>

          <Card className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
                {role === 'teacher' ? 'Buku Nilai' : 'Nilai Saya'}
              </span>
              <Award className="w-4 h-4 text-neutral-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-bold tracking-tight">
                {LMSStore.getGrades().length}
              </span>
              <span className="text-xs text-neutral-400">Terekam</span>
            </div>
          </Card>
        </div>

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
              className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white inline-flex items-center gap-1"
            >
              Lihat Semua <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {courses.length === 0 ? (
            <Card className="p-8 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-400">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold">Belum Ada Kelas</h3>
              <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                {role === 'teacher'
                  ? 'Anda belum membuat kelas pembelajaran. Klik tombol di bawah untuk membuat kelas pertama.'
                  : 'Anda belum terdaftar pada kelas mana pun. Gunakan kode kelas dari pengajar Anda.'}
              </p>
              {role === 'teacher' ? (
                <Button size="sm" onClick={() => setIsCreateCourseOpen(true)}>
                  Buat Kelas Sekarang
                </Button>
              ) : (
                <Button size="sm" onClick={() => setIsJoinCourseOpen(true)}>
                  Gabung dengan Kode
                </Button>
              )}
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {courses.map((course) => {
                const members = LMSStore.getCourseMembers(course.id);
                const courseItems = LMSStore.getItems(course.id);

                return (
                  <Card key={course.id} hoverable className="flex flex-col justify-between group">
                    <CardHeader>
                      <div className="flex items-center justify-between mb-1.5">
                        <Badge variant="outline" size="sm" className="font-mono text-[10px]">
                          {course.code}
                        </Badge>
                        <Badge
                          variant={course.status === 'published' ? 'success' : 'secondary'}
                          size="sm"
                        >
                          {course.status === 'published' ? 'Dipublikasi' : course.status}
                        </Badge>
                      </div>
                      <CardTitle className="group-hover:text-black dark:group-hover:text-white transition-colors">
                        {course.title}
                      </CardTitle>
                      <CardDescription className="line-clamp-2">
                        {course.description || 'Tidak ada deskripsi'}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="py-2 text-xs text-neutral-500 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-neutral-400" />
                          <span>{members.length} Siswa</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          <ClipboardList className="w-3.5 h-3.5 text-neutral-400" />
                          <span>{courseItems.length} Konten</span>
                        </span>
                      </div>
                      <div className="text-[11px] text-neutral-400 pt-1 border-t border-neutral-100 dark:border-neutral-800">
                        Pengajar: <span className="font-medium text-neutral-600 dark:text-neutral-300">{course.teacher_name}</span>
                      </div>
                    </CardContent>

                    <CardFooter>
                      <Link href={`/courses/${course.id}`} className="w-full">
                        <Button variant="outline" size="sm" className="w-full group-hover:bg-neutral-900 group-hover:text-white dark:group-hover:bg-neutral-100 dark:group-hover:text-neutral-900 transition-colors">
                          Buka Kelas
                          <ArrowRight className="w-3.5 h-3.5 ml-1" />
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
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">
                  {role === 'teacher' ? 'Submission Tugas Terbaru' : 'Aktivitas & Tugas Anda'}
                </CardTitle>
                <Link href="/tasks" className="text-xs text-neutral-500 hover:text-black">
                  Lihat Semua
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {submissions.slice(0, 4).map((sub) => {
                  const item = items.find((i) => i.id === sub.learning_item_id);
                  return (
                    <div key={sub.id} className="p-4 flex items-center justify-between gap-3 text-xs">
                      <div className="space-y-1">
                        <p className="font-medium text-neutral-900 dark:text-neutral-100">
                          {item?.title || 'Tugas Praktikum'}
                        </p>
                        <p className="text-neutral-500 text-[11px]">
                          Dari: <span className="font-medium">{sub.student_name}</span> • {new Date(sub.submitted_at).toLocaleDateString('id-ID')}
                        </p>
                      </div>
                      <Badge
                        size="sm"
                        variant={sub.status === 'graded' ? 'success' : 'warning'}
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
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Evaluasi & Kuis Pilihan Ganda</CardTitle>
                <Link href="/assessments" className="text-xs text-neutral-500 hover:text-black">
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
                    <div key={quiz.id} className="p-4 flex items-center justify-between gap-3 text-xs">
                      <div className="space-y-1">
                        <p className="font-medium text-neutral-900 dark:text-neutral-100">
                          {quiz.title}
                        </p>
                        <p className="text-neutral-500 text-[11px]">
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
