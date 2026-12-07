'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useAuth } from '@/lib/context/auth-context';
import { LMSStore } from '@/lib/store/lms-store';
import { parseYouTubeVideo } from '@/lib/utils/video';
import { Course, CourseSection, LearningItem, CourseMember, Grade, LearningItemType } from '@/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog } from '@/components/ui/dialog';
import { Input, Textarea } from '@/components/ui/input';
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
  Trash2,
  ExternalLink,
  Clock,
  Sparkles,
  PlayCircle,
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
  const [activeTab, setActiveTab] = useState<'curriculum' | 'members' | 'grades'>('curriculum');
  const [copiedCode, setCopiedCode] = useState(false);

  // Modals
  const [isAddSectionOpen, setIsAddSectionOpen] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState('');

  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [selectedSectionId, setSelectedSectionId] = useState('');
  const [itemType, setItemType] = useState<LearningItemType>('material');
  const [itemTitle, setItemTitle] = useState('');
  const [itemDesc, setItemDesc] = useState('');
  const [itemContent, setItemContent] = useState('');
  const [itemVideoUrl, setItemVideoUrl] = useState('');
  const [itemMaxScore, setItemMaxScore] = useState(100);
  const [itemDueAt, setItemDueAt] = useState('');
  const [itemDuration, setItemDuration] = useState(20);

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

  const handleAddSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSectionTitle.trim()) return;

    LMSStore.createSection({
      courseId,
      title: newSectionTitle.trim(),
    });

    setNewSectionTitle('');
    setIsAddSectionOpen(false);
    loadCourseData();
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemTitle.trim() || !selectedSectionId) return;

    const newItem = LMSStore.createLearningItem({
      course_id: courseId,
      section_id: selectedSectionId,
      type: itemType,
      title: itemTitle.trim(),
      description: itemDesc.trim(),
      content: itemContent.trim(),
      video_url: itemVideoUrl.trim() || undefined,
      max_score: itemType === 'material' ? 0 : Number(itemMaxScore),
      due_at: itemDueAt ? new Date(itemDueAt).toISOString() : undefined,
      duration_minutes: itemType === 'assessment' ? Number(itemDuration) : undefined,
      status: 'published',
    });

    // If assessment, generate default question
    if (itemType === 'assessment') {
      LMSStore.addQuestion({
        learning_item_id: newItem.id,
        question_text: 'Pertanyaan pertama untuk evaluasi ini:',
        question_type: 'multiple_choice',
        points: Number(itemMaxScore),
        options: [
          { id: `opt-${Date.now()}-1`, question_id: 'temp', option_text: 'Opsi Jawaban A (Benar)', is_correct: true, position: 1 },
          { id: `opt-${Date.now()}-2`, question_id: 'temp', option_text: 'Opsi Jawaban B', is_correct: false, position: 2 },
          { id: `opt-${Date.now()}-3`, question_id: 'temp', option_text: 'Opsi Jawaban C', is_correct: false, position: 3 },
          { id: `opt-${Date.now()}-4`, question_id: 'temp', option_text: 'Opsi Jawaban D', is_correct: false, position: 4 },
        ],
      });
    }

    setItemTitle('');
    setItemDesc('');
    setItemContent('');
    setItemVideoUrl('');
    setIsAddItemOpen(false);
    loadCourseData();
  };

  const handleRemoveMember = (studentId: string, studentName: string) => {
    if (confirm(`Yakin ingin mengeluarkan ${studentName} dari kelas ini?`)) {
      LMSStore.removeMember(courseId, studentId);
      loadCourseData();
    }
  };

  const handleExportCSV = () => {
    const csvData = LMSStore.exportGradesCSV(courseId);
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `rekap-nilai-${course?.code || 'kelas'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-2">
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
                <Badge variant="success" size="sm">
                  Aktif
                </Badge>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
                {course.title}
              </h1>

              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 max-w-3xl leading-relaxed">
                {course.description || 'Tidak ada deskripsi'}
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2 md:pt-0">
              {isTeacher && (
                <Button
                  size="sm"
                  variant="blue"
                  onClick={() => setIsAddSectionOpen(true)}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Tambah Modul
                </Button>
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
          <button
            onClick={() => setActiveTab('grades')}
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
          <div className="space-y-6">
            {sections.length === 0 ? (
              <Card className="p-8 text-center space-y-3">
                <p className="text-xs text-neutral-500">Belum ada modul pada kelas ini.</p>
                {isTeacher && (
                  <Button size="sm" onClick={() => setIsAddSectionOpen(true)}>
                    Buat Modul Pertama
                  </Button>
                )}
              </Card>
            ) : (
              sections.map((section) => {
                const sectionItems = items.filter((i) => i.section_id === section.id);

                return (
                  <Card key={section.id} className="overflow-hidden">
                    <div className="p-4 sm:p-5 bg-slate-50/90 dark:bg-neutral-900/80 border-b border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 shadow-2xs">
                          {section.position}
                        </div>
                        <div className="space-y-0.5">
                          <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                            {section.title}
                          </h3>
                          <p className="text-[11px] text-neutral-500">
                            {sectionItems.length} Materi / Tugas / Evaluasi
                          </p>
                        </div>
                      </div>

                      {isTeacher && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedSectionId(section.id);
                            setIsAddItemOpen(true);
                          }}
                        >
                          <Plus className="w-3.5 h-3.5 mr-1" />
                          Tambah Konten
                        </Button>
                      )}
                    </div>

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
                            <Link
                              key={item.id}
                              href={`/courses/${courseId}/items/${item.id}`}
                              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors group"
                            >
                              <div className="flex items-start gap-3.5">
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
                          );
                        })
                      )}
                    </div>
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

        {/* TAB 3: GRADEBOOK */}
        {activeTab === 'grades' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold">Rekap Nilai Siswa</h3>
                <p className="text-xs text-neutral-500">
                  Ringkasan nilai aktivitas, project, dan evaluasi pilihan ganda per peserta.
                </p>
              </div>
              <Button onClick={handleExportCSV} size="sm" variant="outline">
                <Download className="w-4 h-4 mr-1.5" />
                Ekspor ke CSV
              </Button>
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
                    <th className="p-3.5 pr-5 text-center">Rata-rata</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                  {members.map((member) => {
                    const nonMaterialItems = items.filter((i) => i.type !== 'material');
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

                        <td className="p-3.5 pr-5 text-center font-bold font-mono">
                          {totalMax > 0 ? (
                            <Badge
                              variant={
                                (totalScore / totalMax) * 100 >= 70
                                  ? 'success'
                                  : 'warning'
                              }
                              size="sm"
                            >
                              {((totalScore / totalMax) * 100).toFixed(0)}%
                            </Badge>
                          ) : (
                            '0%'
                          )}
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

      {/* Modal Tambah Section */}
      <Dialog
        isOpen={isAddSectionOpen}
        onClose={() => setIsAddSectionOpen(false)}
        title="Tambah Modul / Bab Baru"
        description="Kelompokkan materi dan aktivitas pembelajaran dalam modul yang terstruktur."
      >
        <form onSubmit={handleAddSection} className="space-y-4">
          <Input
            label="Judul Modul"
            placeholder="Misal: Modul 2: Dynamic Programming"
            value={newSectionTitle}
            onChange={(e) => setNewSectionTitle(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setIsAddSectionOpen(false)}>
              Batal
            </Button>
            <Button type="submit">Simpan Modul</Button>
          </div>
        </form>
      </Dialog>

      {/* Modal Tambah Item (Materi/Tugas/Project/Kuis) */}
      <Dialog
        isOpen={isAddItemOpen}
        onClose={() => setIsAddItemOpen(false)}
        title="Terbitkan Konten Pembelajaran"
        description="Pilih tipe konten yang ingin Anda tambahkan ke dalam modul ini."
        maxWidth="lg"
      >
        <form onSubmit={handleAddItem} className="space-y-4">
          {/* Item Type Selector */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
              Tipe Pembelajaran
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { type: 'material', label: 'Materi', icon: FileText },
                { type: 'activity', label: 'Aktivitas/Tugas', icon: ClipboardList },
                { type: 'project', label: 'Project', icon: BookOpen },
                { type: 'assessment', label: 'Kuis Pilihan Ganda', icon: CheckSquare },
              ].map((t) => (
                <button
                  key={t.type}
                  type="button"
                  onClick={() => setItemType(t.type as LearningItemType)}
                  className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all ${
                    itemType === t.type
                      ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black shadow-sm'
                      : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                  }`}
                >
                  <t.icon className="w-4 h-4" />
                  <span>{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <Input
            label="Judul Konten"
            placeholder="Contoh: Implementasi DFS & BFS pada Graph"
            value={itemTitle}
            onChange={(e) => setItemTitle(e.target.value)}
            required
          />

          <Input
            label="Deskripsi Singkat"
            placeholder="Ringkasan atau tujuan dari konten ini..."
            value={itemDesc}
            onChange={(e) => setItemDesc(e.target.value)}
          />

          <Textarea
            label="Isi Konten / Instruksi Lengkap (Mendukung Markdown)"
            placeholder="Tuliskan instruksi tugas, teks materi, atau rincian spesifikasi..."
            value={itemContent}
            onChange={(e) => setItemContent(e.target.value)}
            rows={5}
          />

          <Input
            label="URL Video YouTube / Shorts (Opsional)"
            placeholder="https://youtube.com/shorts/... atau https://www.youtube.com/watch?v=..."
            value={itemVideoUrl}
            onChange={(e) => setItemVideoUrl(e.target.value)}
            helperText="Jika diisi, video akan otomatis tampil ter-embed di halaman materi/tugas."
          />

          {itemType !== 'material' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Skor Maksimum"
                type="number"
                value={itemMaxScore}
                onChange={(e) => setItemMaxScore(Number(e.target.value))}
                required
              />

              <Input
                label="Tenggat Pengumpulan"
                type="datetime-local"
                value={itemDueAt}
                onChange={(e) => setItemDueAt(e.target.value)}
              />
            </div>
          )}

          {itemType === 'assessment' && (
            <Input
              label="Durasi Pengerjaan (Menit)"
              type="number"
              value={itemDuration}
              onChange={(e) => setItemDuration(Number(e.target.value))}
              helperText="Kuis akan otomatis dinilai saat siswa mengumpulkan jawaban."
            />
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-neutral-100 dark:border-neutral-800">
            <Button type="button" variant="outline" onClick={() => setIsAddItemOpen(false)}>
              Batal
            </Button>
            <Button type="submit">Terbitkan Konten</Button>
          </div>
        </form>
      </Dialog>
    </DashboardLayout>
  );
}
