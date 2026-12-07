'use client';

import React, { useState } from 'react';
import {
  Activity,
  Award,
  BookOpenCheck,
  Clock,
  Download,
  Eye,
  PlayCircle,
  Sparkles,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import {
  Course,
  CourseActivitySummary,
  CourseMember,
  Grade,
  LearningItem,
} from '@/types';
import { LMSStore } from '@/lib/store/lms-store';
import { formatDuration } from '@/lib/utils/format';
import { exportCourseActivityCsv } from '@/lib/utils/grade-export';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';

interface CourseActivityPanelProps {
  course: Course;
  members: CourseMember[];
  items: LearningItem[];
  grades: Grade[];
  onBonusConfigUpdated: () => void;
}

export function CourseActivityPanel({
  course,
  members,
  items,
  grades,
  onBonusConfigUpdated,
}: CourseActivityPanelProps) {
  const [maxBonus, setMaxBonus] = useState<number>(() =>
    LMSStore.getCourseMaxBonusPoints(course.id)
  );
  const [detailMember, setDetailMember] = useState<{
    member: CourseMember;
    summary: CourseActivitySummary;
  } | null>(null);

  const gradableItems = items.filter((i) => i.type !== 'material');
  const summaries: Record<string, CourseActivitySummary> = {};
  members.forEach((m) => {
    summaries[m.student_id] = LMSStore.getStudentCourseActivitySummary(
      course.id,
      m.student_id
    );
  });

  const memberCount = members.length;
  const avgClassSeconds =
    memberCount > 0
      ? Math.round(
          members.reduce((sum, m) => sum + (summaries[m.student_id]?.class_seconds || 0), 0) /
            memberCount
        )
      : 0;
  const avgBonusPoints =
    memberCount > 0
      ? (
          members.reduce((sum, m) => sum + (summaries[m.student_id]?.bonus_points || 0), 0) /
          memberCount
        ).toFixed(1)
      : '0.0';
  const totalVideoSeconds = members.reduce(
    (sum, m) => sum + (summaries[m.student_id]?.video_watch_seconds || 0),
    0
  );
  const totalOpenSeconds = members.reduce(
    (sum, m) => sum + (summaries[m.student_id]?.material_open_seconds || 0),
    0
  );
  const totalChecked = members.reduce(
    (sum, m) => sum + (summaries[m.student_id]?.checked_materials || 0),
    0
  );
  const totalPossibleChecks = members.reduce(
    (sum, m) => sum + (summaries[m.student_id]?.total_materials || 0),
    0
  );

  const handleBonusChange = (val: number) => {
    const clamped = Math.max(0, Math.min(30, Number(val) || 0));
    setMaxBonus(clamped);
    LMSStore.setCourseMaxBonusPoints(course.id, clamped);
    onBonusConfigUpdated();
  };

  return (
    <div className="space-y-5">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            Pemantauan Aktivitas Siswa & Poin Plus Evaluasi
          </h3>
          <p className="text-xs text-neutral-500">
            Pantau durasi login di kelas, pengecekan materi, serta durasi membuka materi & menonton video yang otomatis menjadi poin plus nilai evaluasi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#e2e5ea] dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs">
            <span className="text-neutral-500 font-medium whitespace-nowrap">
              Maks Poin Plus:
            </span>
            <input
              type="number"
              min={0}
              max={30}
              value={maxBonus}
              onChange={(e) => handleBonusChange(Number(e.target.value))}
              aria-label="Maksimal poin plus aktivitas"
              className="w-12 text-center font-mono font-bold text-blue-600 dark:text-blue-400 bg-transparent focus:outline-none"
            />
          </div>
          <Button
            size="sm"
            variant="blue"
            disabled={members.length === 0}
            onClick={() =>
              exportCourseActivityCsv(course, members, summaries, gradableItems, grades)
            }
            className="whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            Unduh Aktivitas (CSV)
          </Button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 border-t-2 border-t-blue-600">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
            <span>Rata-rata Login Kelas</span>
            <Clock className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-neutral-900 dark:text-neutral-100">
            {formatDuration(avgClassSeconds)}
          </div>
          <p className="text-[11px] text-neutral-400 mt-1">
            Waktu aktif belajar di kelas ini
          </p>
        </Card>

        <Card className="p-4 border-t-2 border-t-emerald-500">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
            <span>Pengecekan Materi</span>
            <BookOpenCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-neutral-900 dark:text-neutral-100">
            {totalChecked}{' '}
            <span className="text-xs font-normal text-neutral-400">/ {totalPossibleChecks}</span>
          </div>
          <p className="text-[11px] text-neutral-400 mt-1">
            Akumulasi materi dicek semua siswa
          </p>
        </Card>

        <Card className="p-4 border-t-2 border-t-indigo-500">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
            <span>Durasi Materi & Video</span>
            <PlayCircle className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-neutral-900 dark:text-neutral-100">
            {formatDuration(totalOpenSeconds + totalVideoSeconds)}
          </div>
          <p className="text-[11px] text-neutral-400 mt-1">
            Baca: {formatDuration(totalOpenSeconds)} • Video: {formatDuration(totalVideoSeconds)}
          </p>
        </Card>

        <Card className="p-4 border-t-2 border-t-amber-400">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
            <span>Rata-rata Poin Plus</span>
            <Sparkles className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-amber-600 dark:text-amber-400">
            +{avgBonusPoints}{' '}
            <span className="text-xs font-normal text-neutral-400">/ {maxBonus}</span>
          </div>
          <p className="text-[11px] text-neutral-400 mt-1">
            Otomatis masuk ke Nilai Evaluasi
          </p>
        </Card>
      </div>

      {/* Formula Info Banner */}
      <div className="rounded-xl border border-blue-200/80 dark:border-blue-900/50 bg-blue-50/60 dark:bg-blue-950/20 px-4 py-3 text-xs text-blue-900 dark:text-blue-200 flex flex-wrap items-center gap-2">
        <Activity className="w-4 h-4 text-blue-600 shrink-0" />
        <span>
          <strong className="font-semibold">Bobot Poin Plus Aktivitas (Maks +{maxBonus} poin):</strong>{' '}
          40% Cek &amp; Baca Materi + 40% Durasi Buka Materi &amp; Tonton Video + 20% Durasi Login di Kelas. Poin plus langsung ditambahkan ke{' '}
          <strong className="font-semibold">Nilai Evaluasi Akhir</strong> di Buku Nilai.
        </span>
      </div>

      {/* Student Activity Table */}
      <Card className="overflow-x-auto">
        {members.length === 0 ? (
          <div className="p-10 text-center text-xs text-neutral-400">
            Belum ada siswa terdaftar di kelas ini.
          </div>
        ) : (
          <table className="w-full text-xs text-left">
            <thead className="bg-neutral-100/80 dark:bg-neutral-800/60 border-b border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-3.5 pl-5">Siswa</th>
                <th className="p-3.5">Login &amp; Durasi di Kelas</th>
                <th className="p-3.5 text-center">Cek Materi</th>
                <th className="p-3.5 text-center">Buka Materi</th>
                <th className="p-3.5 text-center">Tonton Video</th>
                <th className="p-3.5 text-center">Poin Plus</th>
                <th className="p-3.5 text-center">Evaluasi Akhir</th>
                <th className="p-3.5 pr-5 text-right">Rincian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {members.map((member) => {
                const summary = summaries[member.student_id];

                let earned = 0;
                let max = 0;
                gradableItems.forEach((item) => {
                  const g = grades.find(
                    (gr) =>
                      gr.learning_item_id === item.id && gr.student_id === member.student_id
                  );
                  if (g) {
                    earned += g.score;
                    max += g.max_score;
                  } else {
                    max += item.max_score;
                  }
                });
                const basePercent = max > 0 ? (earned / max) * 100 : 0;
                const finalPercent = Math.min(100, basePercent + summary.bonus_points);

                return (
                  <tr
                    key={member.id}
                    className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors"
                  >
                    <td className="p-3.5 pl-5">
                      <div className="font-semibold text-neutral-900 dark:text-neutral-100">
                        {member.student_name}
                      </div>
                      <div className="text-[10px] text-neutral-400">{member.student_email}</div>
                    </td>

                    <td className="p-3.5">
                      <div className="font-mono font-semibold text-neutral-900 dark:text-neutral-100">
                        {formatDuration(summary.class_seconds)}
                      </div>
                      <div className="text-[10px] text-neutral-400">
                        {summary.login_count}x login • Total: {formatDuration(summary.login_seconds)}
                      </div>
                      {summary.last_active_at && (
                        <div className="text-[10px] text-neutral-400">
                          Aktif: {new Date(summary.last_active_at).toLocaleString('id-ID')}
                        </div>
                      )}
                    </td>

                    <td className="p-3.5 text-center">
                      <Badge
                        size="sm"
                        variant={
                          summary.total_materials > 0 &&
                          summary.checked_materials === summary.total_materials
                            ? 'success'
                            : summary.checked_materials > 0
                            ? 'info'
                            : 'outline'
                        }
                      >
                        {summary.checked_materials} / {summary.total_materials} Materi
                      </Badge>
                    </td>

                    <td className="p-3.5 text-center font-mono">
                      {formatDuration(summary.material_open_seconds)}
                    </td>

                    <td className="p-3.5 text-center font-mono text-blue-600 dark:text-blue-400 font-semibold">
                      {formatDuration(summary.video_watch_seconds)}
                    </td>

                    <td className="p-3.5 text-center">
                      <Badge size="sm" variant="yellow">
                        <Award className="w-3 h-3" />+{summary.bonus_points}
                      </Badge>
                    </td>

                    <td className="p-3.5 text-center font-mono">
                      <div className="font-bold text-neutral-900 dark:text-neutral-100">
                        {finalPercent.toFixed(1)}%
                      </div>
                      <div className="text-[10px] text-neutral-400">
                        Dasar {basePercent.toFixed(1)}% + {summary.bonus_points}
                      </div>
                    </td>

                    <td className="p-3.5 pr-5 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setDetailMember({ member, summary })}
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" />
                        Detail
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>

      {/* Modal Detail Rincian Materi & Video per Siswa */}
      <Dialog
        isOpen={Boolean(detailMember)}
        onClose={() => setDetailMember(null)}
        title={`Detail Aktivitas: ${detailMember?.member.student_name || ''}`}
        description="Rincian pengecekan materi, durasi membaca, durasi menonton video, dan perhitungan poin plus."
        maxWidth="lg"
      >
        {detailMember && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-neutral-800/60 border border-neutral-200/80 dark:border-neutral-800">
                <span className="text-[10px] uppercase font-semibold text-neutral-400">
                  Cek Materi (40%)
                </span>
                <p className="text-base font-bold font-mono text-neutral-900 dark:text-neutral-100 mt-0.5">
                  +{detailMember.summary.breakdown.material_check_points} poin
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-neutral-800/60 border border-neutral-200/80 dark:border-neutral-800">
                <span className="text-[10px] uppercase font-semibold text-neutral-400">
                  Durasi Materi/Video (40%)
                </span>
                <p className="text-base font-bold font-mono text-blue-600 dark:text-blue-400 mt-0.5">
                  +{detailMember.summary.breakdown.duration_points} poin
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-neutral-800/60 border border-neutral-200/80 dark:border-neutral-800">
                <span className="text-[10px] uppercase font-semibold text-neutral-400">
                  Kehadiran Login (20%)
                </span>
                <p className="text-base font-bold font-mono text-amber-600 dark:text-amber-400 mt-0.5">
                  +{detailMember.summary.breakdown.attendance_points} poin
                </p>
              </div>
            </div>

            <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden divide-y divide-neutral-100 dark:divide-neutral-800 max-h-80 overflow-y-auto">
              {detailMember.summary.items.length === 0 ? (
                <div className="p-6 text-center text-xs text-neutral-400">
                  Belum ada item materi pada kelas ini.
                </div>
              ) : (
                detailMember.summary.items.map((item) => (
                  <div
                    key={item.item_id}
                    className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        {item.checked ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-neutral-300 shrink-0" />
                        )}
                        <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                          {item.title}
                        </span>
                        {item.has_video && (
                          <Badge size="sm" variant="blue">
                            <PlayCircle className="w-3 h-3" />
                            Video
                          </Badge>
                        )}
                      </div>
                      <p className="text-[11px] text-neutral-400 pl-6">
                        {item.checked
                          ? `Dibuka ${item.opened_count}x • ${
                              item.is_completed ? 'Ditandai Selesai Dibaca' : 'Sudah Dicek'
                            }`
                          : 'Belum pernah dibuka siswa'}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 pl-6 sm:pl-0 font-mono text-[11px] shrink-0">
                      <span className="px-2 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-800">
                        Buka: {formatDuration(item.open_seconds)}
                      </span>
                      {item.has_video && (
                        <span className="px-2 py-1 rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 font-semibold">
                          Video: {formatDuration(item.video_watch_seconds)}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex justify-end pt-2">
              <Button type="button" variant="outline" onClick={() => setDetailMember(null)}>
                Tutup
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
