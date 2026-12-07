'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useAuth } from '@/lib/context/auth-context';
import { LMSStore } from '@/lib/store/lms-store';
import {
  LearningItemFormModal,
  DeleteLearningItemModal,
  LearningItemFormValues,
  persistLearningItemForm,
} from '@/components/courses/learning-item-modals';
import {
  SectionFormModal,
  DeleteSectionModal,
  SectionFormValues,
} from '@/components/courses/course-section-modals';
import { DeleteCourseModal } from '@/components/courses/delete-course-modal';
import { CourseFormModal, CourseFormValues } from '@/components/courses/course-form-modal';
import { CourseActivityPanel } from '@/components/courses/course-activity-panel';
import { parseYouTubeVideo } from '@/lib/utils/video';
import { exportCourseGradebookCsv, printCourseGradebookPdf } from '@/lib/utils/grade-export';
import {
  Course,
  CourseActivitySummary,
  CourseSection,
  LearningItem,
  CourseMember,
  Grade,
} from '@/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  BookOpen,
  ClipboardList,
  CheckSquare,
  FileText,
  Users,
  Award,
  Plus,
  Copy,
  Check,
  ArrowLeft,
  Calendar,
  Download,
  Printer,
  Trash2,
  Pencil,
  ExternalLink,
  Clock,
  Sparkles,
  PlayCircle,
  ChevronDown,
} from 'lucide-react';

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.id as string;
  const { user, role } = useAuth();

  const [course, setCourse] = useState<Course | null>(null);
  const [sections, setSections] = useState<CourseSection[]>([]);
  const [items, setItems] = useState<LearningItem[]>([]);
  const [members, setMembers] = useState<CourseMember[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [activeTab, setActiveTab] = useState<'curriculum' | 'members' | 'activity' | 'grades'>('curriculum');
  const [copiedCode, setCopiedCode] = useState(false);
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});

  // Modals
  const [isSectionModalOpen, setIsSectionModalOpen] = useState(false);
  const [sectionModalMode, setSectionModalMode] = useState<'create' | 'edit'>('create');
  const [editingSection, setEditingSection] = useState<CourseSection | null>(null);
  const [sectionToDelete, setSectionToDelete] = useState<CourseSection | null>(null);
  const [isEditCourseOpen, setIsEditCourseOpen] = useState(false);
  const [isDeleteCourseOpen, setIsDeleteCourseOpen] = useState(false);

  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [itemModalMode, setItemModalMode] = useState<'create' | 'edit'>('create');
  const [selectedSectionId, setSelectedSectionId] = useState('');
  const [editingItem, setEditingItem] = useState<LearningItem | null>(null);
  const [itemToDelete, setItemToDelete] = useState<LearningItem | null>(null);

  const loadCourseData = () => {
    const c = LMSStore.getCourse(courseId);
    if (!c) return;
    setCourse(c);
    setSections(LMSStore.getSections(courseId));
    setItems(LMSStore.getItems(courseId));
    setMembers(LMSStore.getCourseMembers(courseId));
    setGrades(LMSStore.getCourseGrades(courseId));
  };

  useEffect(() => {
    loadCourseData();
  }, [courseId, user.id]);

  const handleCopyCode = () => {
    if (!course) return;
    navigator.clipboard.writeText(course.code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const openCreateSectionModal = () => {
    setSectionModalMode('create');
    setEditingSection(null);
    setIsSectionModalOpen(true);
  };

  const openEditSectionModal = (section: CourseSection) => {
    setSectionModalMode('edit');
    setEditingSection(section);
    setIsSectionModalOpen(true);
  };

  const handleSaveSection = (values: SectionFormValues) => {
    if (sectionModalMode === 'edit' && editingSection) {
      LMSStore.updateSection(editingSection.id, {
        title: values.title,
        position: values.position,
      });
    } else {
      LMSStore.createSection({
        courseId,
        title: values.title,
      });
    }

    setIsSectionModalOpen(false);
    setEditingSection(null);
    loadCourseData();
  };

  const handleConfirmDeleteSection = (section: CourseSection) => {
    LMSStore.deleteSection(section.id);
    setSectionToDelete(null);
    loadCourseData();
  };

  const handleUpdateCourse = (values: CourseFormValues) => {
    if (!course) return;
    LMSStore.updateCourse(course.id, {
      title: values.title,
      description: values.description,
      code: values.code,
      status: values.status,
    });
    setIsEditCourseOpen(false);
    loadCourseData();
  };

  const handleConfirmDeleteCourse = (target: Course) => {
    LMSStore.deleteCourse(target.id);
    setIsDeleteCourseOpen(false);
    router.push('/courses');
  };

  const openCreateItemModal = (sectionId: string) => {
    setItemModalMode('create');
    setEditingItem(null);
    setSelectedSectionId(sectionId);
    setIsItemModalOpen(true);
  };

  const openEditItemModal = (item: LearningItem) => {
    setItemModalMode('edit');
    setEditingItem(item);
    setSelectedSectionId(item.section_id);
    setIsItemModalOpen(true);
  };

  const handleSaveItem = (values: LearningItemFormValues) => {
    persistLearningItemForm(values, {
      courseId,
      editingItem: itemModalMode === 'edit' ? editingItem : null,
    });
    setCollapsedSections((prev) => ({ ...prev, [values.section_id]: false }));
    setIsItemModalOpen(false);
    setEditingItem(null);
    loadCourseData();
  };

  const toggleSectionCollapsed = (sectionId: string) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  const areAllSectionsCollapsed =
    sections.length > 0 && sections.every((s) => Boolean(collapsedSections[s.id]));

  const handleToggleAllSections = () => {
    const nextCollapsed = !areAllSectionsCollapsed;
    const nextState: Record<string, boolean> = {};
    sections.forEach((s) => {
      nextState[s.id] = nextCollapsed;
    });
    setCollapsedSections(nextState);
  };

  const handleConfirmDeleteItem = (item: LearningItem) => {
    LMSStore.deleteLearningItem(item.id);
    setItemToDelete(null);
    loadCourseData();
  };

  const handleRemoveMember = (studentId: string, studentName: string) => {
    if (confirm(`Yakin ingin mengeluarkan ${studentName} dari kelas ini?`)) {
      LMSStore.removeMember(courseId, studentId);
      loadCourseData();
    }
  };

  const getActivitySummaries = (): Record<string, CourseActivitySummary> => {
    const map: Record<string, CourseActivitySummary> = {};
    members.forEach((m) => {
      map[m.student_id] = LMSStore.getStudentCourseActivitySummary(courseId, m.student_id);
    });
    return map;
  };

  const handleExportCSV = () => {
    const gradableItems = items.filter((i) => i.type !== 'material');
    exportCourseGradebookCsv(
      course ?? undefined,
      members,
      gradableItems,
      grades,
      getActivitySummaries()
    );
  };

  const handlePrintPDF = () => {
    const gradableItems = items.filter((i) => i.type !== 'material');
    printCourseGradebookPdf(
      course ?? undefined,
      members,
      gradableItems,
      grades,
      getActivitySummaries()
    );
  };

  if (!course) {
    return (
      <DashboardLayout>
        <div className="py-12 text-center space-y-4">
          <p className="text-sm text-neutral-500">Kelas tidak ditemukan.</p>
          <Link href="/courses">
            <Button size="sm" variant="outline">
              <ArrowLeft className="w-4 h-4 mr-1.5" /> Kembali ke Daftar Kelas
            </Button>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const isTeacher = role === 'teacher' || role === 'admin';
  const canManageCourse = role === 'admin' || (role === 'teacher' && course.teacher_id === user.id);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Navigation Breadcrumb */}
        <div>
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 text-xs text-neutral-500 hover:text-black dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Kelas</span>
          </Link>
        </div>

        {/* Course Header Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/90 dark:border-neutral-800 shadow-sm">
          <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-blue-500 to-amber-400" />
          <div className="p-6 sm:p-8 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
            <div className="flex-1 min-w-0 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-blue-600 text-white shadow-2xs">
                  {course.code}
                </span>
                <button
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border border-neutral-200 dark:border-neutral-700 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300 transition-colors"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? 'Disalin' : 'Salin Kode'}</span>
                </button>
                <Badge
                  variant={
                    course.status === 'draft'
                      ? 'warning'
                      : course.status === 'archived'
                      ? 'outline'
                      : 'success'
                  }
                  size="sm"
                >
                  {course.status === 'draft'
                    ? 'Draft'
                    : course.status === 'archived'
                    ? 'Diarsipkan'
                    : 'Aktif'}
                </Badge>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
                {course.title}
              </h1>

              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 max-w-3xl leading-relaxed">
                {course.description || 'Tidak ada deskripsi'}
              </p>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
              {isTeacher && (
                <Button
                  size="sm"
                  variant="blue"
                  onClick={openCreateSectionModal}
                  className="whitespace-nowrap"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Tambah Modul
                </Button>
              )}
              {canManageCourse && (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setIsEditCourseOpen(true)}
                    className="whitespace-nowrap"
                  >
                    <Pencil className="w-3.5 h-3.5 mr-1" />
                    Edit Kelas
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setIsDeleteCourseOpen(true)}
                    className="whitespace-nowrap border-red-200/90 text-red-600 hover:bg-red-50 hover:border-red-300 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1" />
                    Hapus Kelas
                  </Button>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-neutral-100 dark:border-neutral-800 text-xs text-neutral-500">
            <div>
              Pengajar: <span className="font-semibold text-neutral-900 dark:text-neutral-100">{course.teacher_name}</span>
            </div>
            <div>
              Peserta: <span className="font-semibold text-blue-600 dark:text-blue-400">{members.length} Siswa</span>
            </div>
            <div>
              Kurikulum: <span className="font-semibold text-amber-600 dark:text-amber-400">{sections.length} Modul • {items.length} Item</span>
            </div>
          </div>
          </div>
        </div>

        {/* Modern Segmented Pill Tab Controls */}
        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white dark:bg-neutral-900 border border-[#e6e8ec] dark:border-neutral-800 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <button
            onClick={() => setActiveTab('curriculum')}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
              activeTab === 'curriculum'
                ? 'bg-slate-100 dark:bg-neutral-800 text-neutral-900 dark:text-white'
                : 'text-slate-500 hover:text-neutral-900 dark:hover:text-neutral-200'
            }`}
          >
            Kurikulum & Pembelajaran
          </button>
          <button
            onClick={() => setActiveTab('members')}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
              activeTab === 'members'
                ? 'bg-slate-100 dark:bg-neutral-800 text-neutral-900 dark:text-white'
                : 'text-slate-500 hover:text-neutral-900 dark:hover:text-neutral-200'
            }`}
          >
            Peserta ({members.length})
          </button>
          {isTeacher && (
            <button
              onClick={() => {
                loadCourseData();
                setActiveTab('activity');
              }}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                activeTab === 'activity'
                  ? 'bg-slate-100 dark:bg-neutral-800 text-neutral-900 dark:text-white'
                  : 'text-slate-500 hover:text-neutral-900 dark:hover:text-neutral-200'
              }`}
            >
              Aktivitas &amp; Poin Plus
            </button>
          )}
          <button
            onClick={() => {
              loadCourseData();
              setActiveTab('grades');
            }}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
              activeTab === 'grades'
                ? 'bg-slate-100 dark:bg-neutral-800 text-neutral-900 dark:text-white'
                : 'text-slate-500 hover:text-neutral-900 dark:hover:text-neutral-200'
            }`}
          >
            Buku Nilai
          </button>
        </div>

        {/* TAB 1: CURRICULUM */}
        {activeTab === 'curriculum' && (
          <div className="space-y-4">
            {sections.length > 0 && (
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-medium text-neutral-500">
                  Klik judul modul untuk menyembunyikan atau melihat kembali daftar materi di dalamnya.
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleToggleAllSections}
                  className="whitespace-nowrap shrink-0"
                >
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      areAllSectionsCollapsed ? '-rotate-90' : 'rotate-0'
                    }`}
                  />
                  <span>{areAllSectionsCollapsed ? 'Tampilkan Semua Modul' : 'Sembunyikan Semua'}</span>
                </Button>
              </div>
            )}

            {sections.length === 0 ? (
              <Card className="p-8 text-center space-y-3">
                <p className="text-xs text-neutral-500">Belum ada modul pada kelas ini.</p>
                {isTeacher && (
                  <Button size="sm" onClick={openCreateSectionModal}>
                    Buat Modul Pertama
                  </Button>
                )}
              </Card>
            ) : (
              sections.map((section) => {
                const sectionItems = items.filter((i) => i.section_id === section.id);
                const isCollapsed = Boolean(collapsedSections[section.id]);

                return (
                  <Card key={section.id} className="overflow-hidden">
                    <div
                      className={`p-4 sm:p-5 bg-slate-50/90 dark:bg-neutral-900/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isCollapsed
                          ? ''
                          : 'border-b border-neutral-200/80 dark:border-neutral-800'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleSectionCollapsed(section.id)}
                        aria-expanded={!isCollapsed}
                        className="flex items-center gap-3 flex-1 min-w-0 text-left group/toggle cursor-pointer"
                      >
                        <div className="w-8 h-8 rounded-xl bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 shadow-2xs">
                          {section.position}
                        </div>
                        <div className="space-y-0.5 min-w-0">
                          <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 truncate group-hover/toggle:text-blue-600 dark:group-hover/toggle:text-blue-400 transition-colors">
                            {section.title}
                          </h3>
                          <p className="text-[11px] text-neutral-500">
                            {sectionItems.length} Materi / Tugas / Evaluasi
                            {isCollapsed ? ' • Disembunyikan (klik untuk lihat)' : ''}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                        {isTeacher && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditSectionModal(section)}
                              title="Edit Modul"
                              aria-label={`Edit ${section.title}`}
                              className="w-8 h-8 rounded-full inline-flex items-center justify-center border border-[#e2e5ea] dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-500 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50/70 dark:hover:bg-blue-950/40 transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setSectionToDelete(section)}
                              title="Hapus Modul"
                              aria-label={`Hapus ${section.title}`}
                              className="w-8 h-8 rounded-full inline-flex items-center justify-center border border-[#e2e5ea] dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-500 hover:text-red-600 hover:border-red-300 hover:bg-red-50/70 dark:hover:bg-red-950/40 transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openCreateItemModal(section.id)}
                              className="whitespace-nowrap"
                            >
                              <Plus className="w-3.5 h-3.5 mr-1" />
                              Tambah Konten
                            </Button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleSectionCollapsed(section.id)}
                          title={isCollapsed ? 'Lihat Isi Modul' : 'Sembunyikan Isi Modul'}
                          aria-label={isCollapsed ? `Tampilkan isi ${section.title}` : `Sembunyikan isi ${section.title}`}
                          aria-expanded={!isCollapsed}
                          className="w-8 h-8 rounded-full inline-flex items-center justify-center border border-[#e2e5ea] dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-500 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50/70 dark:hover:bg-blue-950/40 transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${
                              isCollapsed ? '-rotate-90' : 'rotate-0'
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {!isCollapsed && (
                      <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                      {sectionItems.length === 0 ? (
                        <div className="p-6 text-center text-xs text-neutral-400">
                          Belum ada item materi di modul ini.
                        </div>
                      ) : (
                        sectionItems.map((item) => {
                          const isRead = LMSStore.isMaterialRead(item.id, user.id);
                          const studentSub = LMSStore.getStudentSubmission(item.id, user.id);
                          const studentAttempt = LMSStore.getStudentAttempt(item.id, user.id);

                          return (
                            <div
                              key={item.id}
                              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors group"
                            >
                              <Link
                                href={`/courses/${courseId}/items/${item.id}`}
                                className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-w-0"
                              >
                                <div className="flex items-start gap-3.5 min-w-0">
                                <div
                                  className={`mt-0.5 p-2.5 rounded-xl transition-colors ${
                                    item.type === 'material'
                                      ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white'
                                      : item.type === 'assessment'
                                      ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400 group-hover:bg-amber-500 group-hover:text-white'
                                      : 'bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200 group-hover:bg-neutral-950 group-hover:text-white'
                                  }`}
                                >
                                  {item.type === 'material' && (parseYouTubeVideo(item.video_url || item.file_url) ? <PlayCircle className="w-4 h-4" /> : <FileText className="w-4 h-4" />)}
                                  {item.type === 'activity' && <ClipboardList className="w-4 h-4" />}
                                  {item.type === 'project' && <BookOpen className="w-4 h-4" />}
                                  {item.type === 'assessment' && <CheckSquare className="w-4 h-4" />}
                                </div>

                                <div className="space-y-1">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <Badge
                                      size="sm"
                                      variant={
                                        item.type === 'material'
                                          ? 'info'
                                          : item.type === 'assessment'
                                          ? 'yellow'
                                          : 'default'
                                      }
                                    >
                                      {item.type === 'material'
                                        ? 'Materi'
                                        : item.type === 'activity'
                                        ? 'Aktivitas / Tugas'
                                        : item.type === 'project'
                                        ? 'Project'
                                        : 'Evaluasi Kuis'}
                                    </Badge>
                                    {Boolean(parseYouTubeVideo(item.video_url || item.file_url)) && (
                                      <Badge size="sm" variant="blue">
                                        <PlayCircle className="w-3 h-3" />
                                        Video Embed
                                      </Badge>
                                    )}
                                    {item.due_at && (
                                      <span className="text-[11px] text-neutral-400 flex items-center gap-1">
                                        <Calendar className="w-3 h-3" />
                                        Tenggat: {new Date(item.due_at).toLocaleDateString('id-ID')}
                                      </span>
                                    )}
                                  </div>

                                  <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 group-hover:underline">
                                    {item.title}
                                  </h4>
                                  <p className="text-xs text-neutral-500 line-clamp-1">
                                    {item.description || 'Klik untuk melihat instruksi dan materi lengkap.'}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-3 self-end sm:self-center">
                                {item.type === 'material' && (
                                  <Badge variant={isRead ? 'success' : 'outline'} size="sm">
                                    {isRead ? '✓ Selesai Dibaca' : 'Belum Dibaca'}
                                  </Badge>
                                )}

                                {(item.type === 'activity' || item.type === 'project') && (
                                  <Badge
                                    variant={
                                      studentSub?.status === 'graded'
                                        ? 'success'
                                        : studentSub
                                        ? 'info'
                                        : 'outline'
                                    }
                                    size="sm"
                                  >
                                    {studentSub?.status === 'graded'
                                      ? 'Sudah Dinilai'
                                      : studentSub
                                      ? 'Terkumpul'
                                      : 'Belum Kumpul'}
                                  </Badge>
                                )}

                                {item.type === 'assessment' && (
                                  <Badge
                                    variant={studentAttempt?.status === 'completed' ? 'success' : 'warning'}
                                    size="sm"
                                  >
                                    {studentAttempt?.status === 'completed'
                                      ? `Nilai: ${studentAttempt.score}/${studentAttempt.max_score}`
                                      : 'Belum Dikerjakan'}
                                  </Badge>
                                )}

                                  <span className="text-xs font-semibold text-neutral-400 group-hover:text-black dark:group-hover:text-white">
                                    Buka →
                                  </span>
                                </div>
                              </Link>

                              {isTeacher && (
                                <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => openEditItemModal(item)}
                                    title="Edit Konten"
                                    aria-label={`Edit ${item.title}`}
                                    className="w-8 h-8 rounded-full inline-flex items-center justify-center border border-[#e2e5ea] dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-500 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50/70 dark:hover:bg-blue-950/40 transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setItemToDelete(item)}
                                    title="Hapus Konten"
                                    aria-label={`Hapus ${item.title}`}
                                    className="w-8 h-8 rounded-full inline-flex items-center justify-center border border-[#e2e5ea] dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-500 hover:text-red-600 hover:border-red-300 hover:bg-red-50/70 dark:hover:bg-red-950/40 transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                      </div>
                    )}
                  </Card>
                );
              })
            )}
          </div>
        )}

        {/* TAB 2: MEMBERS */}
        {activeTab === 'members' && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Daftar Mahasiswa & Siswa Terdaftar</CardTitle>
              <CardDescription>
                Peserta yang terhubung dan memiliki akses terhadap materi serta evaluasi kelas ini.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {members.length === 0 ? (
                  <div className="p-8 text-center text-xs text-neutral-400">
                    Belum ada siswa yang bergabung ke kelas ini.
                  </div>
                ) : (
                  members.map((member) => (
                    <div
                      key={member.id}
                      className="p-4 sm:p-5 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={member.student_avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                          alt={member.student_name}
                          className="w-9 h-9 rounded-full object-cover ring-1 ring-neutral-200 dark:ring-neutral-700"
                        />
                        <div>
                          <p className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                            {member.student_name}
                          </p>
                          <p className="text-[11px] text-neutral-400">{member.student_email}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-[11px] text-neutral-400 hidden sm:inline">
                          Bergabung: {new Date(member.joined_at).toLocaleDateString('id-ID')}
                        </span>
                        <Badge variant="success" size="sm">
                          Aktif
                        </Badge>
                        {isTeacher && (
                          <button
                            onClick={() => handleRemoveMember(member.student_id, member.student_name || 'Siswa')}
                            title="Keluarkan dari kelas"
                            className="p-1.5 text-neutral-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* TAB: STUDENT ACTIVITY & BONUS POINTS */}
        {activeTab === 'activity' && isTeacher && (
          <CourseActivityPanel
            course={course}
            members={members}
            items={items}
            grades={grades}
            onBonusConfigUpdated={loadCourseData}
          />
        )}

        {/* TAB 3: GRADEBOOK */}
        {activeTab === 'grades' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold">Rekap Nilai Siswa</h3>
                <p className="text-xs text-neutral-500">
                  Ringkasan nilai tugas, project, kuis, serta poin plus aktivitas (login, cek materi, &amp; durasi video) yang otomatis masuk ke nilai evaluasi akhir.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button onClick={handlePrintPDF} size="sm" variant="outline" disabled={members.length === 0}>
                  <Printer className="w-4 h-4 mr-1.5" />
                  Cetak / PDF
                </Button>
                <Button onClick={handleExportCSV} size="sm" variant="blue" disabled={members.length === 0}>
                  <Download className="w-4 h-4 mr-1.5" />
                  Unduh Nilai (CSV)
                </Button>
              </div>
            </div>

            <Card className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-neutral-100/80 dark:bg-neutral-800/60 border-b border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 font-semibold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3.5 pl-5">Nama Siswa</th>
                    {items
                      .filter((i) => i.type !== 'material')
                      .map((item) => (
                        <th key={item.id} className="p-3.5 text-center">
                          {item.title} <br />
                          <span className="font-normal text-[9px] text-neutral-400">
                            (Max {item.max_score})
                          </span>
                        </th>
                      ))}
                    <th className="p-3.5 text-center">Poin Plus</th>
                    <th className="p-3.5 pr-5 text-center">Evaluasi Akhir</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                  {members.map((member) => {
                    const nonMaterialItems = items.filter((i) => i.type !== 'material');
                    const activitySummary = LMSStore.getStudentCourseActivitySummary(
                      courseId,
                      member.student_id
                    );
                    let totalScore = 0;
                    let totalMax = 0;

                    return (
                      <tr key={member.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                        <td className="p-3.5 pl-5 font-medium text-neutral-900 dark:text-neutral-100">
                          {member.student_name}
                          <span className="block text-[10px] text-neutral-400 font-normal">
                            {member.student_email}
                          </span>
                        </td>

                        {nonMaterialItems.map((item) => {
                          const g = grades.find(
                            (grade) =>
                              grade.learning_item_id === item.id &&
                              grade.student_id === member.student_id
                          );
                          if (g) {
                            totalScore += g.score;
                            totalMax += g.max_score;
                          } else {
                            totalMax += item.max_score;
                          }

                          return (
                            <td key={item.id} className="p-3.5 text-center font-mono">
                              {g ? (
                                <span className="inline-block px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 font-semibold">
                                  {g.score}
                                </span>
                              ) : (
                                <span className="text-neutral-400">-</span>
                              )}
                            </td>
                          );
                        })}

                        <td className="p-3.5 text-center font-mono">
                          <Badge size="sm" variant="yellow">
                            +{activitySummary.bonus_points}
                          </Badge>
                        </td>

                        <td className="p-3.5 pr-5 text-center font-bold font-mono">
                          {(() => {
                            const basePct = totalMax > 0 ? (totalScore / totalMax) * 100 : 0;
                            const finalPct = Math.min(100, basePct + activitySummary.bonus_points);
                            return (
                              <div className="inline-flex flex-col items-center gap-0.5">
                                <Badge
                                  variant={finalPct >= 70 ? 'success' : 'warning'}
                                  size="sm"
                                >
                                  {finalPct.toFixed(1)}%
                                </Badge>
                                <span className="text-[9px] font-normal text-neutral-400">
                                  Dasar {basePct.toFixed(0)}% + {activitySummary.bonus_points}
                                </span>
                              </div>
                            );
                          })()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Card>
          </div>
        )}
      </div>

      {/* Modal Tambah / Edit Modul */}
      <SectionFormModal
        isOpen={isSectionModalOpen}
        onClose={() => {
          setIsSectionModalOpen(false);
          setEditingSection(null);
        }}
        onSubmit={handleSaveSection}
        mode={sectionModalMode}
        initialSection={editingSection}
        totalSections={sections.length}
      />

      {/* Modal Konfirmasi Hapus Modul */}
      <DeleteSectionModal
        section={sectionToDelete}
        itemCount={
          sectionToDelete
            ? items.filter((item) => item.section_id === sectionToDelete.id).length
            : 0
        }
        onClose={() => setSectionToDelete(null)}
        onConfirm={handleConfirmDeleteSection}
      />

      {/* Modal Tambah / Edit Item (Materi/Tugas/Project/Kuis) */}
      <LearningItemFormModal
        isOpen={isItemModalOpen}
        onClose={() => {
          setIsItemModalOpen(false);
          setEditingItem(null);
        }}
        onSubmit={handleSaveItem}
        mode={itemModalMode}
        initialItem={editingItem}
        defaultSectionId={selectedSectionId}
        sections={sections}
      />

      {/* Modal Konfirmasi Hapus Konten */}
      <DeleteLearningItemModal
        item={itemToDelete}
        onClose={() => setItemToDelete(null)}
        onConfirm={handleConfirmDeleteItem}
      />

      {/* Modal Edit Kelas */}
      <CourseFormModal
        isOpen={isEditCourseOpen}
        onClose={() => setIsEditCourseOpen(false)}
        onSubmit={handleUpdateCourse}
        mode="edit"
        initialCourse={course}
      />

      {/* Modal Konfirmasi Hapus Kelas */}
      <DeleteCourseModal
        course={isDeleteCourseOpen ? course : null}
        sectionsCount={sections.length}
        itemsCount={items.length}
        membersCount={members.length}
        onClose={() => setIsDeleteCourseOpen(false)}
        onConfirm={handleConfirmDeleteCourse}
      />
    </DashboardLayout>
  );
}
