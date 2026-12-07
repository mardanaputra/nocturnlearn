'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useAuth } from '@/lib/context/auth-context';
import { LMSStore } from '@/lib/store/lms-store';
import { DeleteCourseModal } from '@/components/courses/delete-course-modal';
import { CourseFormModal, CourseFormValues } from '@/components/courses/course-form-modal';
import { Course } from '@/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  BookOpen,
  Plus,
  KeyRound,
  Copy,
  Check,
  Search,
  Pencil,
  Trash2,
} from 'lucide-react';

export default function CoursesPage() {
  const { user, role } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Modal states
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [courseModalMode, setCourseModalMode] = useState<'create' | 'edit'>('create');
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [isJoinOpen, setIsJoinOpen] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [joinStatus, setJoinStatus] = useState<{ text: string; error?: boolean } | null>(null);
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);

  const loadCourses = () => {
    if (role === 'teacher') {
      setCourses(LMSStore.getTeacherCourses(user.id));
    } else if (role === 'student') {
      setCourses(LMSStore.getStudentEnrolledCourses(user.id));
    } else {
      setCourses(LMSStore.getCourses());
    }
  };

  useEffect(() => {
    loadCourses();
  }, [user.id, role]);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const openCreateCourseModal = () => {
    setCourseModalMode('create');
    setEditingCourse(null);
    setIsCourseModalOpen(true);
  };

  const openEditCourseModal = (course: Course) => {
    setCourseModalMode('edit');
    setEditingCourse(course);
    setIsCourseModalOpen(true);
  };

  const handleSaveCourse = (values: CourseFormValues) => {
    if (courseModalMode === 'edit' && editingCourse) {
      LMSStore.updateCourse(editingCourse.id, {
        title: values.title,
        description: values.description,
        code: values.code,
        status: values.status,
      });
    } else {
      LMSStore.createCourse({
        title: values.title,
        description: values.description,
        code: values.code || undefined,
        status: values.status,
        teacherId: user.id,
        teacherName: user.full_name,
      });
    }

    setIsCourseModalOpen(false);
    setEditingCourse(null);
    loadCourses();
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;

    const res = LMSStore.joinCourseByCode(user, joinCode.trim());
    if (res.success) {
      setJoinStatus({ text: res.message });
      setTimeout(() => {
        setIsJoinOpen(false);
        setJoinCode('');
        setJoinStatus(null);
        loadCourses();
      }, 1000);
    } else {
      setJoinStatus({ text: res.message, error: true });
    }
  };

  const handleConfirmDeleteCourse = (target: Course) => {
    LMSStore.deleteCourse(target.id);
    setCourseToDelete(null);
    loadCourses();
  };

  const filteredCourses = courses.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
              {role === 'teacher' ? 'Kelas Pembelajaran Saya' : role === 'student' ? 'Kelas yang Diikuti' : 'Manajemen Seluruh Kelas'}
            </h1>
            <p className="text-xs text-neutral-500 mt-1">
              Kelola dan akses silabus, materi, tugas, dan evaluasi berkala.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {role === 'teacher' && (
              <Button variant="blue" onClick={openCreateCourseModal} size="sm">
                <Plus className="w-4 h-4 mr-1" />
                Buat Kelas
              </Button>
            )}
            {role === 'student' && (
              <Button variant="yellow" onClick={() => setIsJoinOpen(true)} size="sm">
                <KeyRound className="w-4 h-4 mr-1" />
                Gabung Kelas
              </Button>
            )}
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative w-full sm:max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="Cari berdasarkan nama kelas atau kode..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"
            />
          </div>
          <span className="text-xs font-medium text-neutral-500 ml-auto">
            Menampilkan <span className="text-blue-600 dark:text-blue-400 font-bold">{filteredCourses.length}</span> kelas
          </span>
        </div>

        {/* Courses Grid */}
        {filteredCourses.length === 0 ? (
          <Card className="p-12 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-semibold">Tidak Ada Kelas Ditemukan</h3>
            <p className="text-xs text-neutral-500 max-w-sm mx-auto">
              {searchQuery
                ? 'Tidak ada kelas yang cocok dengan kata kunci pencarian Anda.'
                : 'Mulai dengan menambahkan kelas atau bergabung melalui kode kelas.'}
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCourses.map((course, idx) => {
              const members = LMSStore.getCourseMembers(course.id);
              const items = LMSStore.getItems(course.id);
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
                        <button
                          onClick={() => handleCopyCode(course.code)}
                          title="Salin Kode Kelas"
                          className="p-1 rounded-full text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors"
                        >
                          {copiedCode === course.code ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      <Badge
                        variant={
                          course.status === 'draft'
                            ? 'warning'
                            : course.status === 'archived'
                            ? 'outline'
                            : isFeatured
                            ? 'blue'
                            : idx % 2 === 0
                            ? 'success'
                            : 'yellow'
                        }
                        size="sm"
                      >
                        {course.status === 'draft'
                          ? 'Draft'
                          : course.status === 'archived'
                          ? 'Diarsipkan'
                          : isFeatured
                          ? 'Populer'
                          : 'Aktif'}
                      </Badge>
                    </div>

                    <CardTitle className="text-[16px] mt-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {course.title}
                    </CardTitle>
                    <CardDescription className="line-clamp-2">
                      {course.description || 'Tidak ada deskripsi'}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="py-2 space-y-3">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[28px] font-bold tracking-[-0.03em] text-neutral-900 dark:text-white tabular-nums">
                        {items.length}
                      </span>
                      <span className="text-xs text-slate-400">/ materi & tugas</span>
                    </div>

                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-xs text-slate-400">{members.length} peserta</span>
                      <Badge variant="outline" size="sm">
                        {course.teacher_name?.split(',')[0] || 'Pengajar'}
                      </Badge>
                    </div>
                  </CardContent>

                  <CardFooter>
                    <div className="flex items-center gap-2 w-full">
                      <Link href={`/courses/${course.id}`} className="flex-1">
                        <Button variant={isFeatured ? 'blue' : 'outline'} size="md" className="w-full">
                          Buka Kelas
                        </Button>
                      </Link>
                      {(role === 'admin' || (role === 'teacher' && course.teacher_id === user.id)) && (
                        <>
                          <button
                            type="button"
                            onClick={() => openEditCourseModal(course)}
                            title="Edit Kelas"
                            aria-label={`Edit kelas ${course.title}`}
                            className="w-10 h-10 inline-flex items-center justify-center rounded-full border border-[#e2e5ea] dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-500 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50/80 dark:hover:bg-blue-950/40 transition-colors shrink-0 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setCourseToDelete(course)}
                            title="Hapus Kelas"
                            aria-label={`Hapus kelas ${course.title}`}
                            className="w-10 h-10 inline-flex items-center justify-center rounded-full border border-[#e2e5ea] dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-500 hover:text-red-600 hover:border-red-300 hover:bg-red-50/80 dark:hover:bg-red-950/40 transition-colors shrink-0 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Buat / Edit Kelas */}
      <CourseFormModal
        isOpen={isCourseModalOpen}
        onClose={() => {
          setIsCourseModalOpen(false);
          setEditingCourse(null);
        }}
        onSubmit={handleSaveCourse}
        mode={courseModalMode}
        initialCourse={editingCourse}
      />

      {/* Modal Gabung Kelas */}
      <Dialog
        isOpen={isJoinOpen}
        onClose={() => setIsJoinOpen(false)}
        title="Gabung Kelas dengan Kode"
        description="Masukkan kode kelas dari pengajar Anda."
      >
        <form onSubmit={handleJoin} className="space-y-4">
          <Input
            label="Kode Kelas"
            placeholder="NOC-XXXXX"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            required
            className="font-mono text-center tracking-widest text-base"
          />
          {joinStatus && (
            <div
              className={`p-3 rounded-lg text-xs font-medium ${
                joinStatus.error
                  ? 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400'
                  : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400'
              }`}
            >
              {joinStatus.text}
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setIsJoinOpen(false)}>
              Batal
            </Button>
            <Button type="submit">Gabung</Button>
          </div>
        </form>
      </Dialog>
      {/* Modal Konfirmasi Hapus Kelas */}
      <DeleteCourseModal
        course={courseToDelete}
        sectionsCount={courseToDelete ? LMSStore.getSections(courseToDelete.id).length : 0}
        itemsCount={courseToDelete ? LMSStore.getItems(courseToDelete.id).length : 0}
        membersCount={courseToDelete ? LMSStore.getCourseMembers(courseToDelete.id).length : 0}
        onClose={() => setCourseToDelete(null)}
        onConfirm={handleConfirmDeleteCourse}
      />
    </DashboardLayout>
  );
}
