'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  ShieldAlert,
  Maximize2,
  Clock,
  AlertTriangle,
  Flag,
  CheckCircle2,
  Send,
  Wifi,
  WifiOff,
  Lock,
  Eye,
  MonitorCheck,
  ArrowLeft,
  RefreshCw,
} from 'lucide-react';
import {
  DIFFICULTY_LABELS,
  ExamAnswerRecord,
  ExamAttemptSummary,
  ExamConfig,
  QUESTION_TYPE_LABELS,
  StudentExamQuestion,
  TOPIC_LABELS,
  TelemetryEventType,
} from '@/types/exam';
import type { UserProfile } from '@/types';
import { examApiFetch } from '@/lib/exam/client-api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface ExamGuardShellProps {
  examId: string;
  user: UserProfile;
}

interface ReadinessState {
  checked: boolean;
  fullscreenSupported: boolean;
  storageSupported: boolean;
  cookiesEnabled: boolean;
  sebHeaderPresent: boolean;
  sebVerified: boolean;
  sebMode: string;
  sebReason: string;
  devRelaxedMode: boolean;
  serverTime?: string;
}

interface ActiveAttemptState {
  id: string;
  status: string;
  started_at: string;
  expires_at: string;
  violation_count: number;
  seb_verified: boolean;
}

interface PendingSaveEntry {
  questionId: string;
  answerPayload: { selectedOptionId?: string; text?: string };
  isFlaggedForReview: boolean;
}

function formatTimer(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(
      secs
    ).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

async function computeDeviceFingerprintHash(): Promise<string> {
  const raw = [
    navigator.userAgent,
    navigator.language,
    `${screen.width}x${screen.height}`,
    Intl.DateTimeFormat().resolvedOptions().timeZone,
  ].join('|');
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .slice(0, 32);
  } catch {
    return raw.slice(0, 32);
  }
}

export function ExamGuardShell({ examId, user }: ExamGuardShellProps) {
  const [phase, setPhase] = useState<'readiness' | 'active' | 'submitted'>('readiness');
  const [exam, setExam] = useState<ExamConfig | null>(null);
  const [attempt, setAttempt] = useState<ActiveAttemptState | null>(null);
  const [questions, setQuestions] = useState<StudentExamQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, ExamAnswerRecord>>({});
  const [summary, setSummary] = useState<ExamAttemptSummary | null>(null);

  const [readiness, setReadiness] = useState<ReadinessState>({
    checked: false,
    fullscreenSupported: false,
    storageSupported: false,
    cookiesEnabled: false,
    sebHeaderPresent: false,
    sebVerified: false,
    sebMode: 'none',
    sebReason: 'Memeriksa kesiapan browser & header SEB...',
    devRelaxedMode: process.env.NEXT_PUBLIC_EXAM_DEV_RELAXED === 'true',
  });

  const [loadingExam, setLoadingExam] = useState(true);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Sync & proctoring state
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [violationCount, setViolationCount] = useState(0);
  const [maxViolations, setMaxViolations] = useState(5);
  const [fullscreenBlocked, setFullscreenBlocked] = useState(false);
  const [lastWarningBanner, setLastWarningBanner] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<'saved' | 'saving' | 'retry'>('saved');
  const [watermarkNow, setWatermarkNow] = useState<string>('');

  const retryQueueRef = useRef<Record<string, PendingSaveEntry>>({});
  const lastTelemetrySentRef = useRef<Record<string, number>>({});
  const enteredFullscreenRef = useRef(false);
  const isFinalizedRef = useRef(false);

  const queueStorageKey = attempt ? `nocturn_exam_retry_${attempt.id}` : '';

  const runReadinessCheck = useCallback(async () => {
    if (!user?.id || user.id === 'guest') return;
    setLoadingExam(true);
    setErrorMsg(null);
    try {
      const fullscreenSupported = Boolean(
        typeof document !== 'undefined' &&
          document.documentElement.requestFullscreen
      );
      let storageSupported = false;
      try {
        window.localStorage.setItem('__exam_probe__', '1');
        window.localStorage.removeItem('__exam_probe__');
        storageSupported = true;
      } catch {
        storageSupported = false;
      }
      const cookiesEnabled = typeof navigator !== 'undefined' ? navigator.cookieEnabled : false;

      const [sebRes, examsRes] = await Promise.all([
        examApiFetch('/api/exams/seb-status'),
        examApiFetch('/api/exams'),
      ]);

      const sebData = sebRes.ok ? await sebRes.json() : null;
      const examsData = examsRes.ok ? await examsRes.json() : null;

      if (!examsRes.ok) {
        setErrorMsg(examsData?.error || 'Gagal memuat informasi ujian.');
      } else {
        const found = (examsData.exams || []).find((e: ExamConfig) => e.id === examId) || null;
        if (!found) {
          setErrorMsg('Ujian tidak ditemukan atau belum dipublikasikan.');
        } else {
          setExam(found);
          setMaxViolations(found.max_violations || 5);
        }
      }

      setReadiness({
        checked: true,
        fullscreenSupported,
        storageSupported,
        cookiesEnabled,
        sebHeaderPresent: Boolean(sebData?.seb?.headerPresent),
        sebVerified: Boolean(sebData?.seb?.verified),
        sebMode: sebData?.seb?.mode || 'none',
        sebReason:
          sebData?.seb?.reason ||
          'Mode Hybrid Exam Guard aktif (browser standar tanpa header SEB).',
        devRelaxedMode:
          Boolean(sebData?.devRelaxedMode) ||
          process.env.NEXT_PUBLIC_EXAM_DEV_RELAXED === 'true',
        serverTime: sebData?.serverTime,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memeriksa kesiapan ujian.');
    } finally {
      setLoadingExam(false);
    }
  }, [examId, user?.id]);

  useEffect(() => {
    runReadinessCheck();
  }, [runReadinessCheck]);

  // Dynamic watermark timestamp update
  useEffect(() => {
    if (phase !== 'active') return;
    const updateStamp = () => setWatermarkNow(new Date().toLocaleTimeString('id-ID'));
    updateStamp();
    const t = window.setInterval(updateStamp, 15_000);
    return () => window.clearInterval(t);
  }, [phase]);

  const finalizeWithSummary = useCallback((finalSummary: ExamAttemptSummary) => {
    isFinalizedRef.current = true;
    setSummary(finalSummary);
    setPhase('submitted');
    setFullscreenBlocked(false);
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  const reportTelemetry = useCallback(
    async (eventType: TelemetryEventType, metadata: Record<string, unknown> = {}) => {
      if (!attempt || isFinalizedRef.current) return;

      const now = Date.now();
      const lastSent = lastTelemetrySentRef.current[eventType] || 0;
      if (now - lastSent < 1800) {
        return;
      }
      lastTelemetrySentRef.current[eventType] = now;

      const warningMessages: Record<TelemetryEventType, string> = {
        tab_hidden: 'Perpindahan tab terdeteksi dan dicatat ke server.',
        window_blur: 'Fokus jendela ujian berpindah (window blur) tercatat.',
        fullscreen_exit: 'Anda keluar dari mode layar penuh (Fullscreen).',
        copy_attempt: 'Aksi menyalin (copy/cut) diblokir dan dicatat.',
        paste_attempt: 'Aksi menempel (paste) diblokir dan dicatat.',
        context_menu: 'Menu klik kanan dinonaktifkan selama ujian.',
        devtools_resize: 'Perubahan ukuran viewport / indikasi DevTools tercatat.',
        heartbeat_miss: 'Koneksi heartbeat sempat terputus.',
        seb_mismatch: 'Verifikasi header Safe Exam Browser tidak valid.',
      };

      setLastWarningBanner(warningMessages[eventType]);

      try {
        const res = await examApiFetch(`/api/exams/attempts/${attempt.id}/telemetry`, {
          method: 'POST',
          body: JSON.stringify({ eventType, metadata }),
        });
        if (res.ok) {
          const data = await res.json();
          setViolationCount(Number(data.violationCount ?? 0));
          if (data.maxViolations) setMaxViolations(Number(data.maxViolations));
          if (data.autoSubmitted && data.summary) {
            finalizeWithSummary(data.summary);
          }
        }
      } catch {
        // Ignore transient network errors for telemetry
      }
    },
    [attempt, finalizeWithSummary]
  );

  // Flush autosave retry queue
  const flushRetryQueue = useCallback(async () => {
    if (!attempt || isFinalizedRef.current) return;
    const entries = Object.values(retryQueueRef.current);
    if (entries.length === 0) {
      setSyncStatus('saved');
      return;
    }

    setSyncStatus('saving');
    let anyFailed = false;

    for (const entry of entries) {
      try {
        const res = await examApiFetch(`/api/exams/attempts/${attempt.id}/answer`, {
          method: 'PUT',
          body: JSON.stringify(entry),
        });
        if (res.ok) {
          delete retryQueueRef.current[entry.questionId];
        } else {
          anyFailed = true;
        }
      } catch {
        anyFailed = true;
      }
    }

    if (queueStorageKey) {
      try {
        if (Object.keys(retryQueueRef.current).length === 0) {
          window.localStorage.removeItem(queueStorageKey);
        } else {
          window.localStorage.setItem(queueStorageKey, JSON.stringify(retryQueueRef.current));
        }
      } catch {
        // ignore storage quota
      }
    }

    setSyncStatus(anyFailed ? 'retry' : 'saved');
  }, [attempt, queueStorageKey]);

  const requestFullscreenSafe = useCallback(async () => {
    try {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        enteredFullscreenRef.current = true;
        setFullscreenBlocked(false);
      }
    } catch {
      // Browser may block fullscreen if not triggered by user gesture
    }
  }, []);

  const handleStartExam = async () => {
    if (!exam) return;
    setStarting(true);
    setErrorMsg(null);

    try {
      if (exam.allow_fullscreen && !readiness.devRelaxedMode) {
        await requestFullscreenSafe();
      }

      const deviceFingerprintHash = await computeDeviceFingerprintHash();
      const res = await examApiFetch(`/api/exams/${exam.id}/start`, {
        method: 'POST',
        body: JSON.stringify({ deviceFingerprintHash }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.message || data.error || 'Tidak dapat memulai sesi ujian.');
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
        return;
      }

      if (data.alreadySubmitted && data.summary) {
        setExam(data.exam || exam);
        finalizeWithSummary(data.summary);
        return;
      }

      const loadedAttempt: ActiveAttemptState = data.attempt;
      setExam(data.exam || exam);
      setAttempt(loadedAttempt);
      setQuestions(data.questions || []);
      setViolationCount(Number(loadedAttempt.violation_count || 0));
      setMaxViolations(Number((data.exam || exam).max_violations || 5));

      const initialAnswers: Record<string, ExamAnswerRecord> = {};
      (data.savedAnswers || []).forEach((ans: ExamAnswerRecord) => {
        initialAnswers[ans.question_id] = ans;
      });
      setAnswers(initialAnswers);

      // Restore any unsaved retry queue entries from localStorage
      try {
        const queuedRaw = window.localStorage.getItem(`nocturn_exam_retry_${loadedAttempt.id}`);
        if (queuedRaw) {
          const parsedQueue = JSON.parse(queuedRaw) as Record<string, PendingSaveEntry>;
          retryQueueRef.current = parsedQueue;
          Object.values(parsedQueue).forEach((entry) => {
            initialAnswers[entry.questionId] = {
              question_id: entry.questionId,
              answer_payload: entry.answerPayload,
              is_flagged_for_review: entry.isFlaggedForReview,
            };
          });
          setAnswers({ ...initialAnswers });
        }
      } catch {
        // ignore parse issues
      }

      const serverNowMs = data.serverNow ? new Date(data.serverNow).getTime() : Date.now();
      const expiresMs = new Date(loadedAttempt.expires_at).getTime();
      setRemainingSeconds(Math.max(0, Math.floor((expiresMs - serverNowMs) / 1000)));

      isFinalizedRef.current = false;
      setPhase('active');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memulai sesi ujian.');
    } finally {
      setStarting(false);
    }
  };

  // Client countdown synced to server expires_at + 15s server heartbeat
  useEffect(() => {
    if (phase !== 'active' || !attempt) return;

    const tick = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const pingHeartbeat = async () => {
      if (isFinalizedRef.current) return;
      try {
        const res = await examApiFetch(`/api/exams/attempts/${attempt.id}/heartbeat`, {
          method: 'POST',
        });
        if (res.ok) {
          const data = await res.json();
          setRemainingSeconds(Number(data.remainingSeconds ?? 0));
          setViolationCount(Number(data.violationCount ?? 0));
          if (data.autoSubmitted && data.summary) {
            finalizeWithSummary(data.summary);
          }
        }
      } catch {
        // Offline tolerance; retry on next heartbeat
      }
    };

    const heartbeatInterval = window.setInterval(pingHeartbeat, 15_000);
    return () => {
      window.clearInterval(tick);
      window.clearInterval(heartbeatInterval);
    };
  }, [phase, attempt, finalizeWithSummary]);

  // Retry queue interval + online recovery
  useEffect(() => {
    if (phase !== 'active' || !attempt) return;
    const retryTimer = window.setInterval(() => {
      if (Object.keys(retryQueueRef.current).length > 0) {
        flushRetryQueue();
      }
    }, 6000);
    const onOnline = () => flushRetryQueue();
    window.addEventListener('online', onOnline);
    return () => {
      window.clearInterval(retryTimer);
      window.removeEventListener('online', onOnline);
    };
  }, [phase, attempt, flushRetryQueue]);

  // Proctoring browser telemetry listeners
  useEffect(() => {
    if (phase !== 'active' || !attempt || !exam) return;

    const onVisibilityChange = () => {
      if (document.hidden) {
        reportTelemetry('tab_hidden', { hiddenAt: new Date().toISOString() });
      }
    };

    const onWindowBlur = () => {
      reportTelemetry('window_blur', { blurredAt: new Date().toISOString() });
    };

    const onFullscreenChange = () => {
      const isFull = Boolean(document.fullscreenElement);
      if (isFull) {
        enteredFullscreenRef.current = true;
        setFullscreenBlocked(false);
        return;
      }

      if (exam.allow_fullscreen && enteredFullscreenRef.current && !isFinalizedRef.current) {
        if (!readiness.devRelaxedMode) {
          setFullscreenBlocked(true);
        }
        reportTelemetry('fullscreen_exit', { exitedAt: new Date().toISOString() });
      }
    };

    const onCopyOrCut = (e: ClipboardEvent) => {
      e.preventDefault();
      reportTelemetry('copy_attempt', { action: e.type });
    };

    const onPaste = (e: ClipboardEvent) => {
      e.preventDefault();
      reportTelemetry('paste_attempt', { action: 'paste' });
    };

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      reportTelemetry('context_menu', { x: e.clientX, y: e.clientY });
    };

    const onResize = () => {
      const widthGap = Math.abs(window.outerWidth - window.innerWidth);
      const heightGap = Math.abs(window.outerHeight - window.innerHeight);
      if ((widthGap > 180 || heightGap > 180) && !document.fullscreenElement) {
        reportTelemetry('devtools_resize', { widthGap, heightGap });
      }
    };

    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!isFinalizedRef.current) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('copy', onCopyOrCut);
    document.addEventListener('cut', onCopyOrCut);
    document.addEventListener('paste', onPaste);
    document.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('resize', onResize);
    window.addEventListener('beforeunload', onBeforeUnload);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('copy', onCopyOrCut);
      document.removeEventListener('cut', onCopyOrCut);
      document.removeEventListener('paste', onPaste);
      document.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, [phase, attempt, exam, readiness.devRelaxedMode, reportTelemetry]);

  const updateAnswer = (
    questionId: string,
    answerPayload: { selectedOptionId?: string; text?: string },
    isFlaggedForReview?: boolean
  ) => {
    const existing = answers[questionId];
    const nextFlag =
      isFlaggedForReview !== undefined
        ? isFlaggedForReview
        : Boolean(existing?.is_flagged_for_review);

    const updated: ExamAnswerRecord = {
      question_id: questionId,
      answer_payload: answerPayload,
      is_flagged_for_review: nextFlag,
      updated_at: new Date().toISOString(),
    };

    setAnswers((prev) => ({ ...prev, [questionId]: updated }));

    const pendingEntry: PendingSaveEntry = {
      questionId,
      answerPayload,
      isFlaggedForReview: nextFlag,
    };
    retryQueueRef.current[questionId] = pendingEntry;

    if (queueStorageKey) {
      try {
        window.localStorage.setItem(queueStorageKey, JSON.stringify(retryQueueRef.current));
      } catch {
        // ignore
      }
    }

    flushRetryQueue();
  };

  const handleSubmitExam = async (skipConfirm = false) => {
    if (!attempt || submitting || isFinalizedRef.current) return;
    if (!skipConfirm) {
      const answeredCount = Object.values(answers).filter((a) =>
        Boolean(a.answer_payload?.selectedOptionId || a.answer_payload?.text?.trim())
      ).length;
      const confirmed = window.confirm(
        `Kumpulkan ujian sekarang?\nTerjawab: ${answeredCount} dari ${questions.length} soal.`
      );
      if (!confirmed) return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const allPayload = Object.values(answers).map((a) => ({
        question_id: a.question_id,
        answer_payload: a.answer_payload,
        is_flagged_for_review: a.is_flagged_for_review,
      }));

      const res = await examApiFetch(`/api/exams/attempts/${attempt.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers: allPayload }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || 'Gagal mengumpulkan ujian.');
        return;
      }

      if (queueStorageKey) {
        window.localStorage.removeItem(queueStorageKey);
      }
      finalizeWithSummary(data.summary);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal mengumpulkan ujian.');
    } finally {
      setSubmitting(false);
    }
  };

  // Auto-submit on client if timer hits 0
  useEffect(() => {
    if (phase === 'active' && remainingSeconds === 0 && attempt && !isFinalizedRef.current) {
      handleSubmitExam(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, remainingSeconds, attempt]);

  if (loadingExam) {
    return (
      <Card className="p-8 max-w-3xl mx-auto text-center space-y-3">
        <div className="w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin mx-auto" />
        <p className="text-xs text-neutral-500">Memeriksa kesiapan Hybrid Exam Guard...</p>
      </Card>
    );
  }

  // PHASE 3: POST-SUBMISSION SUMMARY
  if (phase === 'submitted' && summary) {
    const scorePct =
      summary.max_score > 0
        ? Math.round((summary.score / summary.max_score) * 100)
        : 0;

    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Card className="overflow-hidden">
          <div
            className={`h-1.5 w-full ${
              summary.status === 'auto_submitted' ? 'bg-amber-400' : 'bg-blue-600'
            }`}
          />
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge
                    variant={summary.status === 'auto_submitted' ? 'warning' : 'success'}
                    size="sm"
                  >
                    {summary.status === 'auto_submitted'
                      ? 'Dikumpulkan Otomatis (Batas Waktu / Pelanggaran)'
                      : 'Ujian Selesai & Terkumpul'}
                  </Badge>
                  {summary.pending_review_count > 0 && (
                    <Badge variant="info" size="sm">
                      {summary.pending_review_count} Soal Esai Menunggu Koreksi Dosen
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-xl">{exam?.title || 'Ringkasan Hasil Ujian'}</CardTitle>
                <CardDescription>
                  Dikumpulkan pada:{' '}
                  {summary.submitted_at
                    ? new Date(summary.submitted_at).toLocaleString('id-ID')
                    : '-'}
                </CardDescription>
              </div>

              <div className="text-right">
                <div className="text-3xl font-extrabold font-mono text-blue-600 dark:text-blue-400">
                  {summary.score} / {summary.max_score}
                </div>
                <p className="text-xs text-neutral-500">
                  Skor Otomatis: {scorePct}% • Pelanggaran: {summary.violation_count}
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-neutral-100 dark:border-neutral-800">
              <Link href="/exams">
                <Button variant="outline" size="sm">
                  <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
                  Kembali ke Portal Ujian
                </Button>
              </Link>
              <Link href="/my-grades">
                <Button variant="blue" size="sm">
                  Lihat Nilai Saya
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {summary.breakdown && summary.breakdown.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Pembahasan &amp; Status Penilaian</CardTitle>
              <CardDescription>
                Penjelasan hanya ditampilkan oleh server setelah sesi ujian berstatus selesai.
              </CardDescription>
            </CardHeader>
            <CardContent className="divide-y divide-neutral-100 dark:divide-neutral-800 p-0">
              {summary.breakdown.map((row, idx) => (
                <div key={row.question_id} className="p-5 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-semibold text-neutral-900 dark:text-neutral-100">
                      {idx + 1}. {row.prompt_md}
                    </p>
                    <Badge
                      size="sm"
                      variant={
                        row.needs_manual_review
                          ? 'info'
                          : row.is_correct
                          ? 'success'
                          : 'warning'
                      }
                    >
                      {row.needs_manual_review
                        ? `Menunggu Review (${row.points} poin)`
                        : `${row.points_awarded}/${row.points} poin`}
                    </Badge>
                  </div>
                  <p className="text-neutral-600 dark:text-neutral-400">
                    Jawaban Anda:{' '}
                    <span className="font-mono font-semibold text-neutral-900 dark:text-neutral-200">
                      {row.student_answer || '(Kosong)'}
                    </span>
                  </p>
                  {row.explanation_md && (
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-neutral-800/60 border border-neutral-200/70 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300">
                      <span className="font-semibold text-blue-600 dark:text-blue-400">
                        Pembahasan:{' '}
                      </span>
                      {row.explanation_md}
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // PHASE 1: SEB READINESS CHECK PANEL
  if (phase === 'readiness') {
    const sebBlockingMissing = Boolean(exam?.require_seb_header && !readiness.sebVerified);

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          href="/exams"
          className="inline-flex items-center gap-1.5 text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Daftar Ujian</span>
        </Link>

        <Card className="overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-indigo-500 to-amber-400" />
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="blue" size="sm">
                <ShieldCheck className="w-3 h-3" />
                Hybrid Exam Guard
              </Badge>
              {exam?.require_seb_header && (
                <Badge variant="yellow" size="sm">
                  <Lock className="w-3 h-3" />
                  Wajib Safe Exam Browser (SEB)
                </Badge>
              )}
              {readiness.devRelaxedMode && (
                <Badge variant="outline" size="sm">
                  Dev Relaxed Mode Aktif
                </Badge>
              )}
            </div>
            <CardTitle className="text-xl mt-2">
              {exam?.title || 'Pemeriksaan Kesiapan Ruang Ujian'}
            </CardTitle>
            <CardDescription>
              Pemeriksaan kesiapan browser, penyimpanan lokal, dan verifikasi header SEB sebelum memulai sesi ujian terawasi.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {exam && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-neutral-800/50 border border-neutral-200/80 dark:border-neutral-800">
                  <span className="text-[10px] uppercase font-semibold text-neutral-400">
                    Durasi
                  </span>
                  <p className="text-base font-bold font-mono mt-0.5">
                    {exam.duration_minutes} Menit
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-neutral-800/50 border border-neutral-200/80 dark:border-neutral-800">
                  <span className="text-[10px] uppercase font-semibold text-neutral-400">
                    Jumlah Soal
                  </span>
                  <p className="text-base font-bold font-mono mt-0.5">
                    {exam.question_count ?? '-'} Soal
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-neutral-800/50 border border-neutral-200/80 dark:border-neutral-800">
                  <span className="text-[10px] uppercase font-semibold text-neutral-400">
                    Batas Pelanggaran
                  </span>
                  <p className="text-base font-bold font-mono text-amber-600 mt-0.5">
                    Maks. {exam.max_violations}x
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-neutral-800/50 border border-neutral-200/80 dark:border-neutral-800">
                  <span className="text-[10px] uppercase font-semibold text-neutral-400">
                    Mode Layar
                  </span>
                  <p className="text-base font-bold mt-0.5">
                    {exam.allow_fullscreen ? 'Fullscreen' : 'Standar'}
                  </p>
                </div>
              </div>
            )}

            {/* Readiness Check Items */}
            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 divide-y divide-neutral-100 dark:divide-neutral-800 text-xs">
              <div className="p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Maximize2 className="w-4 h-4 text-blue-600" />
                  <div>
                    <p className="font-semibold">Dukungan Fullscreen API</p>
                    <p className="text-[11px] text-neutral-500">
                      Digunakan untuk mengunci fokus jendela selama ujian berlangsung.
                    </p>
                  </div>
                </div>
                <Badge size="sm" variant={readiness.fullscreenSupported ? 'success' : 'warning'}>
                  {readiness.fullscreenSupported ? 'Didukung' : 'Terbatas'}
                </Badge>
              </div>

              <div className="p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <MonitorCheck className="w-4 h-4 text-blue-600" />
                  <div>
                    <p className="font-semibold">Cookies &amp; LocalStorage Autosave</p>
                    <p className="text-[11px] text-neutral-500">
                      Menyimpan antrean jawaban sementara saat koneksi tidak stabil.
                    </p>
                  </div>
                </div>
                <Badge
                  size="sm"
                  variant={readiness.storageSupported && readiness.cookiesEnabled ? 'success' : 'warning'}
                >
                  {readiness.storageSupported && readiness.cookiesEnabled ? 'Siap' : 'Periksa Izin'}
                </Badge>
              </div>

              <div className="p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Lock className="w-4 h-4 text-blue-600" />
                  <div>
                    <p className="font-semibold">Verifikasi Header Safe Exam Browser (SEB)</p>
                    <p className="text-[11px] text-neutral-500">{readiness.sebReason}</p>
                  </div>
                </div>
                <Badge
                  size="sm"
                  variant={
                    readiness.sebVerified
                      ? 'success'
                      : exam?.require_seb_header
                      ? 'warning'
                      : 'info'
                  }
                >
                  {readiness.sebVerified
                    ? `SEB Valid (${readiness.sebMode})`
                    : exam?.require_seb_header
                    ? 'Wajib Header SEB'
                    : 'Opsional (Hybrid)'}
                </Badge>
              </div>
            </div>

            <div className="rounded-xl border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/20 p-3.5 text-xs text-amber-900 dark:text-amber-200 space-y-1">
              <p className="font-semibold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                Batasan Browser Web &amp; Aturan Pengawasan
              </p>
              <p className="leading-relaxed">
                Aplikasi web tidak dapat menggantikan kontrol kernel/OS dari native Safe Exam Browser (seperti blokir shortcut OS atau mesin virtual). Sebagai gantinya,{' '}
                <strong>Hybrid Exam Guard</strong> menerapkan telemetri browser (pindah tab, blur, keluar fullscreen, copy/paste, klik kanan, resize DevTools), watermark peserta, batas waktu server-side, dan verifikasi header SEB opsional. Jika pelanggaran mencapai batas maksimal, ujian akan otomatis dikumpulkan.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
                {errorMsg}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={runReadinessCheck}>
                <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
                Cek Ulang Kesiapan
              </Button>
              <Button
                type="button"
                variant="blue"
                onClick={handleStartExam}
                isLoading={starting}
                disabled={!exam || sebBlockingMissing}
              >
                <Maximize2 className="w-4 h-4 mr-1.5" />
                {exam?.my_attempt?.status === 'in_progress'
                  ? 'Lanjutkan Ujian (Fullscreen)'
                  : 'Mulai Ujian Sekarang'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // PHASE 2: ACTIVE PROCTORED EXAM WORKSPACE
  const currentQuestion = questions[currentIdx];
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : undefined;
  const answeredCount = questions.filter((q) => {
    const a = answers[q.id];
    return Boolean(a?.answer_payload?.selectedOptionId || a?.answer_payload?.text?.trim());
  }).length;

  return (
    <div className="relative min-h-[82vh] select-none">
      {/* Subtle Anti-Photo Watermark Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 overflow-hidden opacity-[0.045] dark:opacity-[0.07]"
      >
        <div className="grid grid-cols-3 gap-12 -rotate-12 scale-125 py-10">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="text-[11px] font-mono font-bold whitespace-nowrap text-neutral-900 dark:text-white">
              {user.email || user.id} • {attempt?.id.slice(0, 8)} • {watermarkNow}
            </div>
          ))}
        </div>
      </div>

      {/* Blocking Re-Enter Fullscreen Warning Modal */}
      {fullscreenBlocked && (
        <div className="fixed inset-0 z-50 bg-neutral-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <Card className="max-w-md w-full p-6 space-y-4 border-2 border-red-500 shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div className="text-center space-y-1.5">
              <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
                Peringatan: Keluar dari Layar Penuh
              </h2>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Anda terdeteksi keluar dari mode Fullscreen. Kejadian ini telah dicatat sebagai pelanggaran ({violationCount}/{maxViolations}). Masuk kembali ke mode Fullscreen untuk melanjutkan ujian.
              </p>
            </div>
            <Button
              type="button"
              variant="blue"
              className="w-full"
              onClick={requestFullscreenSafe}
            >
              <Maximize2 className="w-4 h-4 mr-1.5" />
              Kembali ke Mode Layar Penuh
            </Button>
          </Card>
        </div>
      )}

      {/* Top Sticky Exam Guard Bar */}
      <div className="sticky top-16 z-20 mb-5 rounded-2xl bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md border border-neutral-200 dark:border-neutral-800 shadow-sm p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="blue" size="sm">
              <Eye className="w-3 h-3" />
              Mode Pengawasan Aktif
            </Badge>
            <Badge
              variant={
                violationCount >= maxViolations - 1
                  ? 'danger'
                  : violationCount > 0
                  ? 'warning'
                  : 'success'
              }
              size="sm"
            >
              Pelanggaran: {violationCount} / {maxViolations}
            </Badge>
            <span className="text-[11px] font-medium inline-flex items-center gap-1 text-neutral-500">
              {syncStatus === 'saved' ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-500" />
                  Tersimpan
                </>
              ) : syncStatus === 'saving' ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 text-blue-600 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-amber-500" />
                  Antrean Retry Offline
                </>
              )}
            </span>
          </div>
          <p className="text-xs font-bold text-neutral-900 dark:text-neutral-100 truncate">
            {exam?.title}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div
            className={`px-3.5 py-1.5 rounded-full font-mono text-sm font-bold flex items-center gap-1.5 border ${
              remainingSeconds <= 300
                ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-900'
                : 'bg-slate-50 text-neutral-900 border-neutral-200 dark:bg-neutral-800 dark:text-neutral-100 dark:border-neutral-700'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{formatTimer(remainingSeconds)}</span>
          </div>

          <Button
            type="button"
            variant="blue"
            size="sm"
            isLoading={submitting}
            onClick={() => handleSubmitExam(false)}
          >
            <Send className="w-3.5 h-3.5 mr-1.5" />
            Kumpulkan ({answeredCount}/{questions.length})
          </Button>
        </div>
      </div>

      {lastWarningBanner && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-900 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-300 flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            {lastWarningBanner}
          </span>
          <button
            type="button"
            onClick={() => setLastWarningBanner(null)}
            className="text-[11px] font-semibold underline"
          >
            Tutup
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
          {errorMsg}
        </div>
      )}

      {/* Main Split: Question Navigator + Active Question Card */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* Question Navigator */}
        <Card className="p-4 h-fit space-y-3 lg:order-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Navigasi Soal
            </h3>
            <span className="text-[11px] font-mono text-neutral-500">
              {answeredCount}/{questions.length}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, idx) => {
              const a = answers[q.id];
              const isAnswered = Boolean(
                a?.answer_payload?.selectedOptionId || a?.answer_payload?.text?.trim()
              );
              const isFlagged = Boolean(a?.is_flagged_for_review);
              const isCurrent = idx === currentIdx;

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`relative h-9 rounded-xl font-mono text-xs font-bold border transition-all ${
                    isCurrent
                      ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                      : isFlagged
                      ? 'border-amber-400 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                      : isAnswered
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                  }`}
                >
                  {idx + 1}
                  {isFlagged && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 space-y-1 text-[11px] text-neutral-500">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-emerald-100 border border-emerald-300" />
              <span>Sudah dijawab</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-amber-100 border border-amber-400" />
              <span>Ditandai ragu-ragu</span>
            </div>
          </div>
        </Card>

        {/* Active Question */}
        {currentQuestion && (
          <Card className="lg:col-span-3 p-6 space-y-5 lg:order-1">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-neutral-100 dark:border-neutral-800">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-blue-600 text-white font-mono text-xs font-bold">
                  Soal {currentIdx + 1} / {questions.length}
                </span>
                <Badge size="sm" variant="outline">
                  {TOPIC_LABELS[currentQuestion.topic]}
                </Badge>
                <Badge size="sm" variant="info">
                  {QUESTION_TYPE_LABELS[currentQuestion.type]}
                </Badge>
                <Badge
                  size="sm"
                  variant={
                    currentQuestion.difficulty === 'hard'
                      ? 'warning'
                      : currentQuestion.difficulty === 'easy'
                      ? 'success'
                      : 'default'
                  }
                >
                  {DIFFICULTY_LABELS[currentQuestion.difficulty]} • {currentQuestion.points} Poin
                </Badge>
              </div>

              <button
                type="button"
                onClick={() =>
                  updateAnswer(
                    currentQuestion.id,
                    currentAnswer?.answer_payload || {},
                    !currentAnswer?.is_flagged_for_review
                  )
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  currentAnswer?.is_flagged_for_review
                    ? 'border-amber-400 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                    : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 hover:bg-neutral-50'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                <span>
                  {currentAnswer?.is_flagged_for_review ? 'Ditandai Ragu' : 'Tandai Ragu-ragu'}
                </span>
              </button>
            </div>

            <div className="text-sm leading-relaxed text-neutral-900 dark:text-neutral-100 whitespace-pre-line font-medium">
              {currentQuestion.prompt_md}
            </div>

            {currentQuestion.code_snippet && (
              <pre className="p-4 rounded-xl bg-neutral-950 text-neutral-100 font-mono text-xs overflow-x-auto border border-neutral-800 leading-relaxed select-none">
                <code>{currentQuestion.code_snippet}</code>
              </pre>
            )}

            {/* Answer Input by Question Type */}
            {currentQuestion.type === 'mcq' && currentQuestion.options_json && (
              <div className="space-y-2.5">
                {currentQuestion.options_json.map((opt) => {
                  const selected = currentAnswer?.answer_payload?.selectedOptionId === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`flex items-start gap-3 p-4 rounded-xl border text-xs sm:text-sm cursor-pointer transition-all ${
                        selected
                          ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/30 font-semibold text-blue-950 dark:text-blue-100'
                          : 'border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800/40'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`exam-q-${currentQuestion.id}`}
                        checked={selected}
                        onChange={() =>
                          updateAnswer(currentQuestion.id, { selectedOptionId: opt.id })
                        }
                        className="mt-0.5 accent-blue-600"
                      />
                      <span>{opt.text}</span>
                    </label>
                  );
                })}
              </div>
            )}

            {currentQuestion.type === 'code_output' && (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
                  Output Tepat / Jawaban Singkat
                </label>
                <input
                  type="text"
                  value={currentAnswer?.answer_payload?.text || ''}
                  onChange={(e) =>
                    updateAnswer(currentQuestion.id, { text: e.target.value })
                  }
                  placeholder="Ketikkan output exact sesuai format soal..."
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            )}

            {currentQuestion.type === 'short_answer' && (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
                  Jawaban Esai Analitis (Dinilai oleh Pengajar)
                </label>
                <textarea
                  rows={6}
                  value={currentAnswer?.answer_payload?.text || ''}
                  onChange={(e) =>
                    updateAnswer(currentQuestion.id, { text: e.target.value })
                  }
                  placeholder="Tuliskan penjelasan teknis lengkap langsung di sini (aksi paste dinonaktifkan)..."
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            )}

            {/* Footer Prev/Next Navigation */}
            <div className="flex items-center justify-between pt-4 border-t border-neutral-100 dark:border-neutral-800">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              >
                ← Soal Sebelumnya
              </Button>

              {currentIdx < questions.length - 1 ? (
                <Button
                  type="button"
                  variant="blue"
                  size="sm"
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                >
                  Soal Berikutnya →
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="blue"
                  size="sm"
                  isLoading={submitting}
                  onClick={() => handleSubmitExam(false)}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                  Selesai &amp; Kumpulkan
                </Button>
              )}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
