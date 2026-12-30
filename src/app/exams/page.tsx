'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Clock,
  Lock,
  Plus,
  Play,
  Eye,
  AlertTriangle,
  Database,
  CheckCircle2,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useAuth } from '@/lib/context/auth-context';
import { examApiFetch } from '@/lib/exam/client-api';
import { ExamConfig, QuestionBankItem, TOPIC_LABELS } from '@/types/exam';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

interface MonitorAttemptRow {
  id: string;
  status: string;
  score: number | null;
  max_score: number | null;
  violation_count: number;
  seb_verified: boolean;
  started_at: string;
  submitted_at?: string | null;
  student?: { id: string; full_name: string; email: string } | { id: string; full_name: string; email: string }[];
}

interface TelemetryEventRow {
  id: string;
  attempt_id: string;
  event_type: string;
  metadata_json: Record<string, unknown>;
  occurred_at: string;
}

interface PendingEssayRow {
  id: string;
  attempt_id: string;
  question_id: string;
  answer_payload: { text?: string };
  question?: { prompt_md: string; points: number } | { prompt_md: string; points: number }[];
}

export default function ProctoredExamsPortalPage() {
  const { user, role, isLoading: authLoading, isAuthenticated } = useAuth();
  const isStaff = role === 'teacher' || role === 'admin';

  const [exams, setExams] = useState<ExamConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Create exam modal (Teacher/Admin)
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [bankQuestions, setBankQuestions] = useState<QuestionBankItem[]>([]);
  const [title, setTitle] = useState('');
  const [courseSlug, setCourseSlug] = useState('NOC-ALGO1');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [maxViolations, setMaxViolations] = useState(5);
  const [requireSeb, setRequireSeb] = useState(false);
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [shuffleOptions, setShuffleOptions] = useState(true);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);

  // Proctoring Monitor & Essay Grading Modal
  const [monitorExam, setMonitorExam] = useState<ExamConfig | null>(null);
  const [monitorAttempts, setMonitorAttempts] = useState<MonitorAttemptRow[]>([]);
  const [monitorTelemetry, setMonitorTelemetry] = useState<TelemetryEventRow[]>([]);
  const [pendingEssays, setPendingEssays] = useState<PendingEssayRow[]>([]);
  const [essayScores, setEssayScores] = useState<Record<string, number>>({});

  const loadExams = useCallback(async () => {
    if (authLoading || !isAuthenticated || user.id === 'guest') return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await examApiFetch('/api/exams');
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(
          data.error ||
            'Gagal memuat daftar ujian. Pastikan migrasi SQL proctored exams sudah dijalankan di Supabase.'
        );
      } else {
        setExams(data.exams || []);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat daftar ujian.');
    } finally {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, user.id]);

  useEffect(() => {
    loadExams();
  }, [loadExams]);

  const openCreateModal = async () => {
    setIsCreateOpen(true);
    const res = await examApiFetch('/api/question-bank');
    if (res.ok) {
      const data = await res.json();
      setBankQuestions(data.questions || []);
    }
  };

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || selectedQuestionIds.length === 0) return;
    setCreating(true);
    try {
      const res = await examApiFetch('/api/exams', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          course_slug: courseSlug.trim().toUpperCase(),
          duration_minutes: durationMinutes,
          max_violations: maxViolations,
          require_seb_header: requireSeb,
          allow_fullscreen: true,
          shuffle_questions: shuffleQuestions,
          shuffle_options: shuffleOptions,
          question_ids: selectedQuestionIds,
        }),
      });
      if (res.ok) {
        setTitle('');
        setSelectedQuestionIds([]);
        setIsCreateOpen(false);
        loadExams();
      } else {
        const d = await res.json();
        alert(d.error || 'Gagal membuat ujian.');
      }
    } finally {
      setCreating(false);
    }
  };

  const openMonitorModal = async (exam: ExamConfig) => {
    setMonitorExam(exam);
    const res = await examApiFetch(`/api/exams/${exam.id}/monitor`);
    if (res.ok) {
      const data = await res.json();
      setMonitorAttempts(data.attempts || []);
      setMonitorTelemetry(data.telemetry || []);
      setPendingEssays(data.pendingAnswers || []);
    }
  };

  const handleGradeEssay = async (answerId: string, maxPts: number) => {
    if (!monitorExam) return;
    const scoreVal = essayScores[answerId] ?? maxPts;
    const res = await examApiFetch(`/api/exams/${monitorExam.id}/monitor`, {
      method: 'PATCH',
      body: JSON.stringify({ answerId, pointsAwarded: Number(scoreVal) }),
    });
    if (res.ok) {
      openMonitorModal(monitorExam);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="blue" size="sm">
                <ShieldCheck className="w-3 h-3" />
                Hybrid Exam Guard
              </Badge>
              <span className="text-xs text-neutral-400">Teknik Informatika</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100 mt-1">
              Ujian Terawasi (Proctored Exam Mode)
            </h1>
            <p className="text-xs text-neutral-500 mt-1">
              Sesi ujian terproteksi Fullscreen, telemetri anti-kecurangan, penilaian server-side, dan verifikasi header Safe Exam Browser opsional.
            </p>
          </div>

          {isStaff && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link href="/dashboard/question-bank">
                <Button size="sm" variant="outline">
                  <Database className="w-3.5 h-3.5 mr-1.5" />
                  Bank Soal TI
                </Button>
              </Link>
              <Button size="sm" variant="blue" onClick={openCreateModal}>
                <Plus className="w-4 h-4 mr-1" />
                Buat Ujian Baru
              </Button>
            </div>
          )}
        </div>

        {errorMsg && (
          <Card className="p-5 border-amber-200 bg-amber-50/70 dark:bg-amber-950/30 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200 space-y-2">
            <p className="font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Status Konfigurasi Database Ujian
            </p>
            <p>{errorMsg}</p>
          </Card>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2].map((n) => (
              <Card key={n} className="p-6 h-52 animate-pulse bg-neutral-100/70 dark:bg-neutral-900" />
            ))}
          </div>
        ) : exams.length === 0 ? (
          <Card className="p-12 text-center space-y-3">
            <ShieldCheck className="w-10 h-10 text-blue-600 mx-auto" />
            <h3 className="text-sm font-bold">Belum Ada Ujian Terawasi</h3>
            <p className="text-xs text-neutral-500 max-w-md mx-auto">
              Jalankan migrasi &amp; seed soal Teknik Informatika, atau buat ujian baru dari Bank Soal.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {exams.map((exam) => (
              <Card key={exam.id} hoverable className="flex flex-col justify-between">
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-600 text-white">
                        {exam.course_slug}
                      </span>
                      {exam.require_seb_header ? (
                        <Badge variant="yellow" size="sm">
                          <Lock className="w-3 h-3" />
                          Wajib SEB Header
                        </Badge>
                      ) : (
                        <Badge variant="info" size="sm">
                          Hybrid Guard
                        </Badge>
                      )}
                    </div>

                    {exam.my_attempt && (
                      <Badge
                        size="sm"
                        variant={
                          exam.my_attempt.status === 'submitted'
                            ? 'success'
                            : exam.my_attempt.status === 'auto_submitted'
                            ? 'warning'
                            : 'blue'
                        }
                      >
                        {exam.my_attempt.status === 'in_progress'
                          ? 'Sedang Berlangsung'
                          : `Skor: ${exam.my_attempt.score ?? 0}/${exam.my_attempt.max_score ?? exam.total_points ?? 0}`}
                      </Badge>
                    )}
                  </div>

                  <CardTitle className="text-base mt-2">{exam.title}</CardTitle>
                  <CardDescription>
                    {exam.question_count || 0} Soal • Total {exam.total_points || 0} Poin • Maks. {exam.max_violations} Pelanggaran
                  </CardDescription>
                </CardHeader>

                <CardContent className="py-2 flex flex-wrap items-center gap-4 text-xs text-neutral-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    {exam.duration_minutes} Menit
                  </span>
                  <span>
                    Acak Soal: <strong>{exam.shuffle_questions ? 'Ya' : 'Tidak'}</strong>
                  </span>
                  <span>
                    Acak Opsi: <strong>{exam.shuffle_options ? 'Ya' : 'Tidak'}</strong>
                  </span>
                </CardContent>

                <CardFooter className="flex flex-wrap items-center gap-2">
                  <Link href={`/exams/${exam.id}`} className="flex-1">
                    <Button
                      variant={exam.my_attempt?.status === 'submitted' ? 'outline' : 'blue'}
                      size="md"
                      className="w-full"
                    >
                      <Play className="w-3.5 h-3.5 mr-1.5" />
                      {exam.my_attempt?.status === 'in_progress'
                        ? 'Lanjutkan Ujian'
                        : exam.my_attempt
                        ? 'Lihat Hasil Ujian'
                        : 'Masuk Ruang Ujian'}
                    </Button>
                  </Link>
                  {isStaff && (
                    <Button
                      type="button"
                      variant="outline"
                      size="md"
                      onClick={() => openMonitorModal(exam)}
                    >
                      <Eye className="w-3.5 h-3.5 mr-1.5" />
                      Monitor ({exam.question_count || 0})
                    </Button>
                  )}
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Modal Buat Ujian Proctored */}
      <Dialog
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Buat Ujian Proctored Baru"
        description="Pilih soal dari Bank Soal Teknik Informatika dan atur kebijakan keamanan."
        maxWidth="lg"
      >
        <form onSubmit={handleCreateExam} className="space-y-4">
          <Input
            label="Judul Ujian"
            placeholder="Misal: UTS Sistem Operasi & Konkurensi"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Kode Mata Kuliah"
              value={courseSlug}
              onChange={(e) => setCourseSlug(e.target.value.toUpperCase())}
              required
            />
            <Input
              label="Durasi (Menit)"
              type="number"
              min={5}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              required
            />
            <Input
              label="Maks. Pelanggaran"
              type="number"
              min={1}
              value={maxViolations}
              onChange={(e) => setMaxViolations(Number(e.target.value))}
              required
            />
          </div>

          <div className="flex flex-wrap gap-4 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={requireSeb}
                onChange={(e) => setRequireSeb(e.target.checked)}
                className="accent-blue-600"
              />
              <span>Wajib SEB Request Hash Header</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={shuffleQuestions}
                onChange={(e) => setShuffleQuestions(e.target.checked)}
                className="accent-blue-600"
              />
              <span>Acak Urutan Soal</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={shuffleOptions}
                onChange={(e) => setShuffleOptions(e.target.checked)}
                className="accent-blue-600"
              />
              <span>Acak Opsi Pilihan Ganda</span>
            </label>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600">
              Pilih Soal dari Bank Soal ({selectedQuestionIds.length} dipilih)
            </label>
            <div className="max-h-56 overflow-y-auto border border-neutral-200 dark:border-neutral-800 rounded-xl divide-y divide-neutral-100 dark:divide-neutral-800">
              {bankQuestions.length === 0 ? (
                <div className="p-4 text-xs text-neutral-400 text-center">
                  Belum ada soal di Bank Soal.
                </div>
              ) : (
                bankQuestions.map((q) => {
                  const checked = selectedQuestionIds.includes(q.id);
                  return (
                    <label
                      key={q.id}
                      className="p-3 flex items-start gap-2.5 text-xs cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-800/40"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSelectedQuestionIds((prev) =>
                            checked ? prev.filter((id) => id !== q.id) : [...prev, q.id]
                          )
                        }
                        className="mt-0.5 accent-blue-600"
                      />
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <Badge size="sm" variant="outline">
                            {TOPIC_LABELS[q.topic]}
                          </Badge>
                          <Badge size="sm" variant="info">
                            {q.points} poin
                          </Badge>
                        </div>
                        <p className="font-medium line-clamp-2 text-neutral-900 dark:text-neutral-100">
                          {q.prompt_md}
                        </p>
                      </div>
                    </label>
                  );
                })
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
              Batal
            </Button>
            <Button
              type="submit"
              variant="blue"
              isLoading={creating}
              disabled={selectedQuestionIds.length === 0}
            >
              Terbitkan Ujian
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal Monitor Telemetri & Koreksi Esai */}
      <Dialog
        isOpen={Boolean(monitorExam)}
        onClose={() => setMonitorExam(null)}
        title={`Monitor Proctoring: ${monitorExam?.title || ''}`}
        description="Pantau status peserta, log pelanggaran telemetri, dan koreksi jawaban esai singkat."
        maxWidth="lg"
      >
        <div className="space-y-5 max-h-[70vh] overflow-y-auto pr-1 text-xs">
          {/* Attempts Table */}
          <div className="space-y-2">
            <h4 className="font-bold uppercase tracking-wider text-[11px] text-neutral-500">
              Peserta &amp; Skor ({monitorAttempts.length})
            </h4>
            {monitorAttempts.length === 0 ? (
              <p className="text-neutral-400">Belum ada peserta yang memulai ujian ini.</p>
            ) : (
              <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl divide-y divide-neutral-100 dark:divide-neutral-800">
                {monitorAttempts.map((att) => {
                  const stu = Array.isArray(att.student) ? att.student[0] : att.student;
                  return (
                    <div key={att.id} className="p-3 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-bold text-neutral-900 dark:text-neutral-100">
                          {stu?.full_name || 'Mahasiswa'}
                        </p>
                        <p className="text-[11px] text-neutral-400">{stu?.email}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          size="sm"
                          variant={att.violation_count > 0 ? 'warning' : 'success'}
                        >
                          Pelanggaran: {att.violation_count}
                        </Badge>
                        <Badge size="sm" variant="info">
                          {att.status}
                        </Badge>
                        <span className="font-mono font-bold">
                          {att.score ?? 0}/{att.max_score ?? 0}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Pending Short Answer Grading */}
          {pendingEssays.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-bold uppercase tracking-wider text-[11px] text-neutral-500">
                Koreksi Esai Singkat ({pendingEssays.length})
              </h4>
              <div className="space-y-3">
                {pendingEssays.map((ans) => {
                  const q = Array.isArray(ans.question) ? ans.question[0] : ans.question;
                  const maxPts = Number(q?.points ?? 15);
                  return (
                    <div
                      key={ans.id}
                      className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 space-y-2"
                    >
                      <p className="font-semibold">{q?.prompt_md}</p>
                      <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-neutral-800/60 whitespace-pre-line">
                        {ans.answer_payload?.text || '(Tidak dijawab)'}
                      </div>
                      <div className="flex items-center gap-2 justify-end">
                        <input
                          type="number"
                          min={0}
                          max={maxPts}
                          value={essayScores[ans.id] ?? maxPts}
                          onChange={(e) =>
                            setEssayScores((prev) => ({
                              ...prev,
                              [ans.id]: Number(e.target.value),
                            }))
                          }
                          className="w-20 px-2.5 py-1 rounded-lg border border-neutral-200 dark:border-neutral-700 font-mono text-center"
                        />
                        <span className="text-neutral-400">/ {maxPts} poin</span>
                        <Button
                          size="sm"
                          variant="blue"
                          onClick={() => handleGradeEssay(ans.id, maxPts)}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                          Simpan Skor
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Telemetry Events Log */}
          <div className="space-y-2">
            <h4 className="font-bold uppercase tracking-wider text-[11px] text-neutral-500">
              Log Event Telemetri Terbaru ({monitorTelemetry.length})
            </h4>
            {monitorTelemetry.length === 0 ? (
              <p className="text-neutral-400">Belum ada pelanggaran telemetri tercatat.</p>
            ) : (
              <div className="max-h-48 overflow-y-auto border border-neutral-200 dark:border-neutral-800 rounded-xl divide-y divide-neutral-100 dark:divide-neutral-800">
                {monitorTelemetry.map((ev) => (
                  <div key={ev.id} className="p-2.5 flex items-center justify-between gap-2">
                    <Badge size="sm" variant="warning">
                      {ev.event_type}
                    </Badge>
                    <span className="text-[11px] text-neutral-400 font-mono">
                      {new Date(ev.occurred_at).toLocaleString('id-ID')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Dialog>
    </DashboardLayout>
  );
}
