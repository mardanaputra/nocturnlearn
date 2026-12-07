'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import confetti from 'canvas-confetti';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useAuth } from '@/lib/context/auth-context';
import { LMSStore } from '@/lib/store/lms-store';
import {
  LearningItem,
  Course,
  CourseSection,
  Submission,
  AssessmentQuestion,
  AssessmentAttempt,
  Grade,
} from '@/types';
import {
  LearningItemFormModal,
  DeleteLearningItemModal,
  LearningItemFormValues,
  persistLearningItemForm,
} from '@/components/courses/learning-item-modals';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog } from '@/components/ui/dialog';
import { Input, Textarea } from '@/components/ui/input';
import {
  ArrowLeft,
  Calendar,
  Award,
  Clock,
  FileText,
  Upload,
  CheckCircle2,
  AlertCircle,
  FileCode,
  Download,
  Edit3,
  Check,
  Sparkles,
  PlayCircle,
  ExternalLink,
  Pencil,
  Trash2,
} from 'lucide-react';
import { parseYouTubeVideo } from '@/lib/utils/video';
import { exportItemGradesCsv } from '@/lib/utils/grade-export';
import { formatDuration } from '@/lib/utils/format';

export default function LearningItemDetailPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.id as string;
  const itemId = params.itemId as string;
  const { user, role } = useAuth();

  const [course, setCourse] = useState<Course | null>(null);
  const [sections, setSections] = useState<CourseSection[]>([]);
  const [item, setItem] = useState<LearningItem | null>(null);
  const [isRead, setIsRead] = useState(false);

  // Edit & Delete content modals (Teacher)
  const [isEditItemOpen, setIsEditItemOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<LearningItem | null>(null);

  // Activity / Project Submission state
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [mySubmission, setMySubmission] = useState<Submission | null>(null);
  const [submissionText, setSubmissionText] = useState('');
  const [submissionFile, setSubmissionFile] = useState<File | null>(null);
  const [submissionFileName, setSubmissionFileName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Grading Dialog for teacher
  const [isGradeOpen, setIsGradeOpen] = useState(false);
  const [selectedSubForGrading, setSelectedSubForGrading] = useState<Submission | null>(null);
  const [gradeScore, setGradeScore] = useState<number>(85);
  const [gradeFeedback, setGradeFeedback] = useState('');

  // Assessment Quiz state
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([]);
  const [myAttempt, setMyAttempt] = useState<AssessmentAttempt | null>(null);
  const [allAttempts, setAllAttempts] = useState<AssessmentAttempt[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [quizSubmittedResult, setQuizSubmittedResult] = useState<{ score: number; maxScore: number } | null>(null);

  // Student's grade for this item
  const [myGrade, setMyGrade] = useState<Grade | null>(null);

  // Material & Video engagement tracking
  const [openSeconds, setOpenSeconds] = useState(0);
  const [videoWatchSeconds, setVideoWatchSeconds] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const isVideoPlayingRef = useRef(false);
  const videoIframeRef = useRef<HTMLIFrameElement | null>(null);

  const loadData = () => {
    const c = LMSStore.getCourse(courseId);
    const it = LMSStore.getItem(itemId);
    if (!c || !it) return;

    setCourse(c);
    setSections(LMSStore.getSections(courseId));
    setItem(it);
    setIsRead(LMSStore.isMaterialRead(itemId, user.id));

    // Submissions
    const subs = LMSStore.getItemSubmissions(itemId);
    setSubmissions(subs);
    const mySub = LMSStore.getStudentSubmission(itemId, user.id);
    setMySubmission(mySub || null);
    if (mySub) {
      setSubmissionText(mySub.text_response || '');
      setSubmissionFileName(mySub.file_name || '');
    }

    // Assessment
    if (it.type === 'assessment') {
      const qs = LMSStore.getQuestions(itemId);
      setQuestions(qs);
      const att = LMSStore.getStudentAttempt(itemId, user.id);
      setMyAttempt(att || null);
      setAllAttempts(LMSStore.getAttempts().filter((a) => a.learning_item_id === itemId));
    }

    // Grades
    const grades = LMSStore.getStudentGrades(user.id);
    const gr = grades.find((g) => g.learning_item_id === itemId);
    setMyGrade(gr || null);
  };

  useEffect(() => {
    loadData();
  }, [courseId, itemId, user.id]);

  useEffect(() => {
    if (!courseId || !itemId || !user?.id || user.id === 'guest') return;

    LMSStore.recordItemOpened(courseId, itemId, user.id);
    const existing = LMSStore.getMaterialActivities(courseId).find(
      (m) => m.learning_item_id === itemId && m.student_id === user.id
    );
    if (existing) {
      setOpenSeconds(existing.open_seconds);
      setVideoWatchSeconds(existing.video_watch_seconds);
    }

    const handleYoutubeMessage = (event: MessageEvent) => {
      if (!event.origin.includes('youtube.com')) return;
      try {
        const parsed = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        const playerState =
          parsed?.event === 'onStateChange'
            ? parsed.info
            : parsed?.info?.playerState;
        if (typeof playerState === 'number') {
          const playing = playerState === 1;
          isVideoPlayingRef.current = playing;
          setIsVideoPlaying(playing);
        }
      } catch {
        // Ignore non-JSON YouTube messages
      }
    };

    window.addEventListener('message', handleYoutubeMessage);

    const interval = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      const iframeFocused =
        Boolean(videoIframeRef.current) && document.activeElement === videoIframeRef.current;
      const watchTick = isVideoPlayingRef.current || iframeFocused ? 5 : 0;

      LMSStore.trackMaterialTime({
        courseId,
        itemId,
        studentId: user.id,
        openSeconds: 5,
        videoWatchSeconds: watchTick,
      });

      setOpenSeconds((prev) => prev + 5);
      if (watchTick > 0) {
        setVideoWatchSeconds((prev) => prev + watchTick);
      }
    }, 5000);

    return () => {
      window.removeEventListener('message', handleYoutubeMessage);
      window.clearInterval(interval);
    };
  }, [courseId, itemId, user?.id]);

  const handleMarkAsRead = () => {
    LMSStore.markMaterialAsRead(itemId, user.id);
    setIsRead(true);
  };

  const handleSubmitWork = (e: React.FormEvent) => {
    e.preventDefault();
    if (!submissionText.trim() && !submissionFileName.trim()) {
      alert('Silakan tuliskan jawaban atau pilih berkas.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const sub = LMSStore.submitWork({
        learningItemId: itemId,
        studentId: user.id,
        studentName: user.full_name,
        studentAvatar: user.avatar_url,
        textResponse: submissionText.trim(),
        fileName: submissionFileName.trim() || undefined,
      });

      setMySubmission(sub);
      setIsSubmitting(false);
      loadData();
    }, 400);
  };

  const handleOpenGradeDialog = (sub: Submission) => {
    setSelectedSubForGrading(sub);
    const existingGrade = LMSStore.getCourseGrades(courseId).find(
      (g) => g.learning_item_id === itemId && g.student_id === sub.student_id
    );
    if (existingGrade) {
      setGradeScore(existingGrade.score);
      setGradeFeedback(existingGrade.feedback || '');
    } else {
      setGradeScore(item?.max_score || 100);
      setGradeFeedback('');
    }
    setIsGradeOpen(true);
  };

  const handleSaveGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubForGrading || !item) return;

    LMSStore.saveGrade({
      courseId,
      learningItemId: itemId,
      itemTitle: item.title,
      itemType: item.type,
      studentId: selectedSubForGrading.student_id,
      studentName: selectedSubForGrading.student_name,
      submissionId: selectedSubForGrading.id,
      score: Number(gradeScore),
      maxScore: item.max_score,
      feedback: gradeFeedback.trim(),
      gradedBy: user.id,
    });

    setIsGradeOpen(false);
    loadData();
  };

  const handleSubmitQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (!item) return;

    const result = LMSStore.submitAssessment({
      learningItemId: itemId,
      courseId,
      itemTitle: item.title,
      student: user,
      answers: selectedAnswers,
    });

    setMyAttempt(result.attempt);
    setQuizSubmittedResult({ score: result.score, maxScore: result.maxScore });

    // Celebration confetti if passed nicely
    if (result.score / result.maxScore >= 0.7) {
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (err) {
        // ignore
      }
    }

    loadData();
  };

  const handleUpdateItem = (values: LearningItemFormValues) => {
    if (!item) return;
    persistLearningItemForm(values, {
      courseId,
      editingItem: item,
    });
    setIsEditItemOpen(false);
    loadData();
  };

  const handleConfirmDeleteItem = (target: LearningItem) => {
    LMSStore.deleteLearningItem(target.id);
    setItemToDelete(null);
    router.push(`/courses/${courseId}`);
  };

  const handleDownloadItemGradesCSV = () => {
    if (!course || !item) return;
    exportItemGradesCsv(
      course,
      item,
      LMSStore.getCourseMembers(courseId),
      LMSStore.getCourseGrades(courseId),
      submissions,
      allAttempts
    );
  };

  if (!course || !item) {
    return (
      <DashboardLayout>
        <div className="py-12 text-center text-sm text-neutral-500">
          Konten tidak ditemukan.
        </div>
        {/* Modal Edit Konten (Teacher) */}
      <LearningItemFormModal
        isOpen={isEditItemOpen}
        onClose={() => setIsEditItemOpen(false)}
        onSubmit={handleUpdateItem}
        mode="edit"
        initialItem={item}
        sections={sections}
      />

      {/* Modal Konfirmasi Hapus Konten (Teacher) */}
      <DeleteLearningItemModal
        item={itemToDelete}
        onClose={() => setItemToDelete(null)}
        onConfirm={handleConfirmDeleteItem}
      />
    </DashboardLayout>
    );
  }

  const isTeacher = role === 'teacher' || role === 'admin';
  const youtubeVideo = parseYouTubeVideo(item.video_url || item.file_url);

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Breadcrumb */}
        <div>
          <Link
            href={`/courses/${courseId}`}
            className="inline-flex items-center gap-1.5 text-xs text-neutral-500 hover:text-black dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Kurikulum {course.title}</span>
          </Link>
        </div>

        {/* Item Header */}
        <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/90 dark:border-neutral-800 shadow-sm">
          <div className={`h-1.5 w-full ${item.type === 'assessment' ? 'bg-amber-400' : 'bg-blue-600'}`} />
          <div className="p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Badge
                variant={
                  item.type === 'material'
                    ? 'info'
                    : item.type === 'assessment'
                    ? 'yellow'
                    : 'default'
                }
              >
                {item.type === 'material'
                  ? 'Materi Pembelajaran'
                  : item.type === 'activity'
                  ? 'Aktivitas Praktikum'
                  : item.type === 'project'
                  ? 'Proyek Akhir'
                  : 'Evaluasi Kuis'}
              </Badge>
              {item.max_score > 0 && (
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                  Maks. {item.max_score} Poin
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {item.due_at && (
                <span className="text-xs text-neutral-500 flex items-center gap-1.5 mr-1">
                  <Calendar className="w-4 h-4 text-neutral-400" />
                  Tenggat: {new Date(item.due_at).toLocaleString('id-ID')}
                </span>
              )}
              {isTeacher && (
                <>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setIsEditItemOpen(true)}
                    className="whitespace-nowrap"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit Konten</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setItemToDelete(item)}
                    className="whitespace-nowrap border-red-200/90 text-red-600 hover:bg-red-50 hover:border-red-300 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </Button>
                </>
              )}
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            {item.title}
          </h1>

          {item.description && (
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              {item.description}
            </p>
          )}
          </div>
        </div>

        {/* Content Body */}
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-sm flex items-center gap-2">
                {youtubeVideo && <PlayCircle className="w-4 h-4 text-blue-600" />}
                <span>{item.type === 'material' ? 'Isi Materi' : 'Instruksi & Panduan'}</span>
              </CardTitle>
              <span className="text-[11px] font-mono text-neutral-500 bg-neutral-100 dark:bg-neutral-800 px-2.5 py-0.5 rounded-full">
                Waktu buka: {formatDuration(openSeconds)}
              </span>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            {youtubeVideo && (
              <div className="rounded-2xl border border-[#e6e8ec] dark:border-neutral-800 bg-slate-50/80 dark:bg-neutral-950/60 p-4 sm:p-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="blue" size="sm">
                      <PlayCircle className="w-3 h-3" />
                      {youtubeVideo.isShort ? 'Video Singkat (YouTube Shorts)' : 'Video Pembelajaran'}
                    </Badge>
                    <span className="text-[11px] font-mono text-neutral-500 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 px-2.5 py-0.5 rounded-full">
                      Ditonton: {formatDuration(videoWatchSeconds)}{isVideoPlaying ? ' • Aktif' : ''}
                    </span>
                  </div>
                  <a
                    href={youtubeVideo.watchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                  >
                    <span>Buka di YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div
                  className={
                    youtubeVideo.isShort
                      ? 'w-full max-w-[360px] mx-auto aspect-[9/16] rounded-2xl overflow-hidden bg-black shadow-md border border-neutral-200 dark:border-neutral-800'
                      : 'w-full aspect-video rounded-2xl overflow-hidden bg-black shadow-md border border-neutral-200 dark:border-neutral-800'
                  }
                >
                  <iframe
                    ref={videoIframeRef}
                    src={youtubeVideo.embedUrl}
                    title={item.title}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    onLoad={() => {
                      try {
                        videoIframeRef.current?.contentWindow?.postMessage(
                          JSON.stringify({ event: 'listening', id: 1 }),
                          'https://www.youtube.com'
                        );
                      } catch {
                        // ignore cross-origin restrictions
                      }
                    }}
                  />
                </div>
              </div>
            )}

            <div className="prose dark:prose-invert max-w-none text-xs sm:text-sm leading-relaxed whitespace-pre-line text-neutral-800 dark:text-neutral-200">
              {item.content || 'Tidak ada teks isi konten tambahan.'}
            </div>

            {item.file_name && (
              <div className="mt-4 p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/40 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FileCode className="w-5 h-5 text-neutral-500" />
                  <div>
                    <p className="text-xs font-medium text-neutral-900 dark:text-neutral-100">
                      {item.file_name}
                    </p>
                    <p className="text-[11px] text-neutral-400">Berkas Lampiran Referensi</p>
                  </div>
                </div>
                <Button size="sm" variant="outline" onClick={() => alert('Mengunduh berkas referensi: ' + item.file_name)}>
                  <Download className="w-3.5 h-3.5 mr-1" /> Unduh
                </Button>
              </div>
            )}
          </CardContent>

          {/* If Material: Mark as read button */}
          {item.type === 'material' && (
            <CardFooter className="justify-between">
              <span className="text-xs text-neutral-500">
                Tandai materi setelah Anda selesai membaca dan memahami konsep.
              </span>
              <Button
                size="sm"
                variant={isRead ? 'secondary' : 'primary'}
                onClick={handleMarkAsRead}
                disabled={isRead}
              >
                {isRead ? '✓ Selesai Dibaca' : 'Tandai Selesai Dibaca'}
              </Button>
            </CardFooter>
          )}
        </Card>

        {/* SECTION: ACTIVITIES & PROJECTS (SUBMISSION / REVIEW) */}
        {(item.type === 'activity' || item.type === 'project') && (
          <div className="space-y-6">
            {/* Student View: My Submission */}
            {!isTeacher && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-sm">Pengumpulan Jawaban Anda</CardTitle>
                      <CardDescription>
                        Kirim teks jawaban, tautan repositori, atau unggah berkas tugas.
                      </CardDescription>
                    </div>
                    {mySubmission && (
                      <Badge
                        variant={mySubmission.status === 'graded' ? 'success' : 'info'}
                      >
                        {mySubmission.status === 'graded' ? 'Dinilai' : 'Sudah Terkumpul'}
                      </Badge>
                    )}
                  </div>
                </CardHeader>

                <CardContent>
                  {/* If already graded, show grade and feedback banner */}
                  {myGrade && (
                    <div className="mb-6 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                          Hasil Penilaian Pengajar
                        </span>
                        <span className="text-lg font-bold font-mono text-emerald-700 dark:text-emerald-400">
                          {myGrade.score} / {myGrade.max_score}
                        </span>
                      </div>
                      {myGrade.feedback && (
                        <p className="text-xs text-emerald-900 dark:text-emerald-200 italic">
                          &ldquo;{myGrade.feedback}&rdquo;
                        </p>
                      )}
                      <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                        Dinilai pada {new Date(myGrade.graded_at).toLocaleString('id-ID')}
                      </p>
                    </div>
                  )}

                  <form onSubmit={handleSubmitWork} className="space-y-4">
                    <Textarea
                      label="Teks Jawaban / Ringkasan / Tautan Repositori"
                      placeholder="Tuliskan uraian hasil kerja, tautan GitHub/PR, atau catatan penting..."
                      value={submissionText}
                      onChange={(e) => setSubmissionText(e.target.value)}
                      rows={4}
                      disabled={mySubmission?.status === 'graded'}
                    />

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
                        Lampiran Berkas (Opsional)
                      </label>
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                        <input
                          type="text"
                          placeholder="Nama berkas (misal: tugas-praktikum-siti.zip)"
                          value={submissionFileName}
                          onChange={(e) => setSubmissionFileName(e.target.value)}
                          className="w-full sm:flex-1 px-3.5 py-2 text-xs rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900"
                          disabled={mySubmission?.status === 'graded'}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSubmissionFileName(`submission-${user.full_name.toLowerCase().replace(/\s+/g, '-')}.zip`)}
                          disabled={mySubmission?.status === 'graded'}
                        >
                          <Upload className="w-3.5 h-3.5 mr-1" />
                          Simulasikan Upload File
                        </Button>
                      </div>
                    </div>

                    {mySubmission && (
                      <p className="text-xs text-neutral-400">
                        Pengumpulan terakhir:{' '}
                        {new Date(mySubmission.submitted_at).toLocaleString('id-ID')}
                      </p>
                    )}

                    {mySubmission?.status !== 'graded' && (
                      <div className="flex justify-end pt-2">
                        <Button type="submit" isLoading={isSubmitting}>
                          {mySubmission ? 'Perbarui Pengumpulan' : 'Kirim Tugas'}
                        </Button>
                      </div>
                    )}
                  </form>
                </CardContent>
              </Card>
            )}

            {/* Teacher View: All Student Submissions */}
            {isTeacher && (
              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <CardTitle className="text-sm">Submission Peserta Kelas</CardTitle>
                      <CardDescription>
                        Tinjau kiriman jawaban siswa dan berikan penilaian serta catatan feedback.
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{submissions.length} Terkumpul</Badge>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={handleDownloadItemGradesCSV}
                      >
                        <Download className="w-3.5 h-3.5 mr-1" />
                        Unduh Nilai (CSV)
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                    {submissions.length === 0 ? (
                      <div className="p-8 text-center text-xs text-neutral-400">
                        Belum ada siswa yang mengirimkan tugas pada aktivitas ini.
                      </div>
                    ) : (
                      submissions.map((sub) => {
                        const existingGrade = LMSStore.getCourseGrades(courseId).find(
                          (g) => g.learning_item_id === itemId && g.student_id === sub.student_id
                        );

                        return (
                          <div
                            key={sub.id}
                            className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                          >
                            <div className="space-y-2 flex-1">
                              <div className="flex items-center gap-2.5">
                                <span className="text-xs font-bold text-neutral-900 dark:text-neutral-100">
                                  {sub.student_name}
                                </span>
                                <Badge
                                  size="sm"
                                  variant={sub.status === 'graded' ? 'success' : 'warning'}
                                >
                                  {sub.status === 'graded' ? 'Sudah Dinilai' : 'Menunggu Nilai'}
                                </Badge>
                                <span className="text-[11px] text-neutral-400">
                                  {new Date(sub.submitted_at).toLocaleString('id-ID')}
                                </span>
                              </div>

                              {sub.text_response && (
                                <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/50 text-xs text-neutral-700 dark:text-neutral-300 whitespace-pre-line">
                                  {sub.text_response}
                                </div>
                              )}

                              {sub.file_name && (
                                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-mono text-neutral-600 dark:text-neutral-300">
                                  <FileCode className="w-3.5 h-3.5" />
                                  <span>{sub.file_name}</span>
                                </div>
                              )}

                              {existingGrade && (
                                <div className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                                  <span className="font-bold">
                                    Nilai: {existingGrade.score}/{existingGrade.max_score}
                                  </span>
                                  {existingGrade.feedback && (
                                    <span className="italic">
                                      - &ldquo;{existingGrade.feedback}&rdquo;
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>

                            <Button
                              size="sm"
                              variant={existingGrade ? 'outline' : 'primary'}
                              onClick={() => handleOpenGradeDialog(sub)}
                              className="self-end sm:self-start shrink-0"
                            >
                              <Edit3 className="w-3.5 h-3.5 mr-1" />
                              {existingGrade ? 'Ubah Nilai' : 'Beri Nilai'}
                            </Button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* SECTION: ASSESSMENT / QUIZ PLAYER */}
        {item.type === 'assessment' && (
          <div className="space-y-6">
            {/* If completed attempt exists, show result */}
            {myAttempt?.status === 'completed' ? (
              <Card className="border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/40 dark:bg-emerald-950/20">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base text-emerald-900 dark:text-emerald-100 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-emerald-600" />
                      Hasil Evaluasi Anda
                    </CardTitle>
                    <Badge variant="success" size="md">
                      Selesai Dikerjakan
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-baseline gap-3">
                    <span className="text-4xl font-extrabold font-mono text-emerald-700 dark:text-emerald-400">
                      {myAttempt.score}
                    </span>
                    <span className="text-sm text-neutral-500 font-medium">
                      dari maksimal {myAttempt.max_score} poin
                    </span>
                  </div>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400">
                    Jawaban Anda telah dinilai secara otomatis oleh sistem NocturnLearn pada{' '}
                    {myAttempt.submitted_at && new Date(myAttempt.submitted_at).toLocaleString('id-ID')}.
                  </p>
                </CardContent>
              </Card>
            ) : !isTeacher ? (
              /* Quiz Attempt Form for Student */
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base">Lembar Evaluasi Pilihan Ganda</CardTitle>
                      <CardDescription>
                        Pilih satu jawaban terbaik untuk setiap pertanyaan. Nilai dihitung seketika saat dikumpulkan.
                      </CardDescription>
                    </div>
                    {item.duration_minutes && (
                      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800 text-xs font-mono font-medium">
                        <Clock className="w-3.5 h-3.5 text-neutral-500" />
                        <span>{item.duration_minutes} Menit</span>
                      </div>
                    )}
                  </div>
                </CardHeader>

                <CardContent>
                  <form onSubmit={handleSubmitQuiz} className="space-y-8">
                    {questions.map((q, idx) => (
                      <div
                        key={q.id}
                        className="p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 space-y-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="text-xs sm:text-sm font-semibold text-neutral-900 dark:text-neutral-100 leading-snug">
                            {idx + 1}. {q.question_text}
                          </h3>
                          <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 shrink-0">
                            {q.points} Poin
                          </span>
                        </div>

                        {/* Options */}
                        <div className="space-y-2">
                          {q.options.map((opt) => {
                            const isSelected = selectedAnswers[q.id] === opt.id;
                            return (
                              <label
                                key={opt.id}
                                className={`flex items-center gap-3 p-3.5 rounded-xl border text-xs cursor-pointer transition-all ${
                                  isSelected
                                    ? 'border-blue-600 dark:border-blue-400 bg-blue-50/70 dark:bg-blue-950/30 font-semibold text-blue-950 dark:text-blue-100'
                                    : 'border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800/40'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={`question-${q.id}`}
                                  value={opt.id}
                                  checked={isSelected}
                                  onChange={() =>
                                    setSelectedAnswers((prev) => ({
                                      ...prev,
                                      [q.id]: opt.id,
                                    }))
                                  }
                                  className="accent-blue-600 dark:accent-blue-400"
                                />
                                <span className="text-neutral-800 dark:text-neutral-200">
                                  {opt.option_text}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    ))}

                    <div className="flex items-center justify-between pt-4 border-t border-neutral-100 dark:border-neutral-800">
                      <span className="text-xs text-neutral-400">
                        Terjawab: {Object.keys(selectedAnswers).length} dari {questions.length} soal
                      </span>
                      <Button
                        type="submit"
                        variant="blue"
                        disabled={Object.keys(selectedAnswers).length === 0}
                      >
                        Kumpulkan Jawaban Evaluasi
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            ) : null}

            {/* Teacher View for Assessment: Attempts & Questions */}
            {isTeacher && (
              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <CardTitle className="text-sm">Riwayat Pengerjaan Evaluasi Siswa</CardTitle>
                      <CardDescription>
                        Hasil evaluasi otomatis pilihan ganda peserta kelas ini.
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{allAttempts.length} Percobaan</Badge>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={handleDownloadItemGradesCSV}
                      >
                        <Download className="w-3.5 h-3.5 mr-1" />
                        Unduh Nilai (CSV)
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                    {allAttempts.length === 0 ? (
                      <div className="p-8 text-center text-xs text-neutral-400">
                        Belum ada siswa yang menyelesaikan kuis ini.
                      </div>
                    ) : (
                      allAttempts.map((att) => (
                        <div
                          key={att.id}
                          className="p-4 flex items-center justify-between gap-4 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-neutral-900 dark:text-neutral-100">
                              {att.student_name}
                            </p>
                            <p className="text-[11px] text-neutral-400">
                              Selesai pada: {att.submitted_at && new Date(att.submitted_at).toLocaleString('id-ID')}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className="font-mono text-sm font-bold">
                              {att.score} / {att.max_score}
                            </span>
                            <Badge
                              size="sm"
                              variant={att.score / att.max_score >= 0.7 ? 'success' : 'warning'}
                              className="ml-2"
                            >
                              {((att.score / att.max_score) * 100).toFixed(0)}%
                            </Badge>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>

      {/* Modal Grading (Teacher) */}
      <Dialog
        isOpen={isGradeOpen}
        onClose={() => setIsGradeOpen(false)}
        title="Beri Nilai & Feedback Siswa"
        description={`Penilaian untuk: ${selectedSubForGrading?.student_name}`}
      >
        <form onSubmit={handleSaveGrade} className="space-y-4">
          <Input
            label={`Skor (Maksimal: ${item?.max_score || 100})`}
            type="number"
            min={0}
            max={item?.max_score || 100}
            value={gradeScore}
            onChange={(e) => setGradeScore(Number(e.target.value))}
            required
          />

          <Textarea
            label="Catatan Feedback Guru"
            placeholder="Tuliskan apresiasi, koreksi konstruktif, atau saran perbaikan..."
            value={gradeFeedback}
            onChange={(e) => setGradeFeedback(e.target.value)}
            rows={4}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setIsGradeOpen(false)}>
              Batal
            </Button>
            <Button type="submit">Simpan Penilaian</Button>
          </div>
        </form>
      </Dialog>
      {/* Modal Edit Konten (Teacher) */}
      <LearningItemFormModal
        isOpen={isEditItemOpen}
        onClose={() => setIsEditItemOpen(false)}
        onSubmit={handleUpdateItem}
        mode="edit"
        initialItem={item}
        sections={sections}
      />

      {/* Modal Konfirmasi Hapus Konten (Teacher) */}
      <DeleteLearningItemModal
        item={itemToDelete}
        onClose={() => setItemToDelete(null)}
        onConfirm={handleConfirmDeleteItem}
      />
    </DashboardLayout>
  );
}
