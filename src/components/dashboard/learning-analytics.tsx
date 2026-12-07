'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  Award,
  PlayCircle,
  ClipboardCheck,
  Clock,
  BookOpenCheck,
  Sparkles,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { Course, UserProfile, UserRole } from '@/types';
import { LMSStore } from '@/lib/store/lms-store';
import { formatDuration } from '@/lib/utils/format';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface LearningAnalyticsProps {
  courses: Course[];
  user: UserProfile;
  role: UserRole;
}

interface CourseAnalyticRow {
  course: Course;
  membersCount: number;
  avgGradePercent: number;
  avgBonusPoints: number;
  avgVideoSeconds: number;
  avgMaterialOpenSeconds: number;
  avgClassLoginSeconds: number;
  taskCompletionPercent: number;
  materialCheckPercent: number;
  completedTasks: number;
  expectedTasks: number;
}

export function LearningAnalytics({ courses, user, role }: LearningAnalyticsProps) {
  const analytics = useMemo(() => {
    const allSubmissions = LMSStore.getSubmissions();
    const allAttempts = LMSStore.getAttempts();
    const allGrades = LMSStore.getGrades();

    const isStudent = role === 'student';

    const courseRows: CourseAnalyticRow[] = courses.map((course) => {
      const members = LMSStore.getCourseMembers(course.id);
      const targetMembers = isStudent
        ? members.filter((m) => m.student_id === user.id)
        : members;
      const courseItems = LMSStore.getItems(course.id);
      const gradableItems = courseItems.filter((i) => i.type !== 'material');
      const taskAndProjectItems = courseItems.filter(
        (i) => i.type === 'activity' || i.type === 'project'
      );
      const quizItems = courseItems.filter((i) => i.type === 'assessment');
      const courseGrades = allGrades.filter((g) => g.course_id === course.id);

      const memberSummaries = targetMembers.map((m) =>
        LMSStore.getStudentCourseActivitySummary(course.id, m.student_id)
      );

      // Average evaluation grade (base score + activity bonus)
      let totalFinalPct = 0;
      let gradedMembersCount = 0;
      targetMembers.forEach((member, idx) => {
        const studentGrades = courseGrades.filter((g) => g.student_id === member.student_id);
        let earned = 0;
        let max = 0;
        gradableItems.forEach((item) => {
          const g = studentGrades.find((gr) => gr.learning_item_id === item.id);
          if (g) {
            earned += g.score;
            max += g.max_score;
          } else if (studentGrades.length > 0) {
            max += item.max_score;
          }
        });

        const bonus = memberSummaries[idx]?.bonus_points || 0;
        if (max > 0) {
          const basePct = (earned / max) * 100;
          totalFinalPct += Math.min(100, basePct + bonus);
          gradedMembersCount += 1;
        }
      });

      const avgGradePercent =
        gradedMembersCount > 0 ? Number((totalFinalPct / gradedMembersCount).toFixed(1)) : 0;

      const avgBonusPoints =
        memberSummaries.length > 0
          ? Number(
              (
                memberSummaries.reduce((sum, s) => sum + s.bonus_points, 0) /
                memberSummaries.length
              ).toFixed(1)
            )
          : 0;

      const avgVideoSeconds =
        memberSummaries.length > 0
          ? Math.round(
              memberSummaries.reduce((sum, s) => sum + s.video_watch_seconds, 0) /
                memberSummaries.length
            )
          : 0;

      const avgMaterialOpenSeconds =
        memberSummaries.length > 0
          ? Math.round(
              memberSummaries.reduce((sum, s) => sum + s.material_open_seconds, 0) /
                memberSummaries.length
            )
          : 0;

      const avgClassLoginSeconds =
        memberSummaries.length > 0
          ? Math.round(
              memberSummaries.reduce((sum, s) => sum + s.class_seconds, 0) /
                memberSummaries.length
            )
          : 0;

      // Task & Quiz Completion Rate
      const expectedTasks =
        targetMembers.length * (taskAndProjectItems.length + quizItems.length);
      let completedTasks = 0;
      targetMembers.forEach((member) => {
        taskAndProjectItems.forEach((task) => {
          if (
            allSubmissions.some(
              (s) => s.learning_item_id === task.id && s.student_id === member.student_id
            )
          ) {
            completedTasks += 1;
          }
        });
        quizItems.forEach((quiz) => {
          if (
            allAttempts.some(
              (a) =>
                a.learning_item_id === quiz.id &&
                a.student_id === member.student_id &&
                a.status === 'completed'
            )
          ) {
            completedTasks += 1;
          }
        });
      });

      const taskCompletionPercent =
        expectedTasks > 0 ? Math.round((completedTasks / expectedTasks) * 100) : 0;

      const totalCheckedMat = memberSummaries.reduce((sum, s) => sum + s.checked_materials, 0);
      const totalPossibleMat = memberSummaries.reduce((sum, s) => sum + s.total_materials, 0);
      const materialCheckPercent =
        totalPossibleMat > 0 ? Math.round((totalCheckedMat / totalPossibleMat) * 100) : 0;

      return {
        course,
        membersCount: targetMembers.length,
        avgGradePercent,
        avgBonusPoints,
        avgVideoSeconds,
        avgMaterialOpenSeconds,
        avgClassLoginSeconds,
        taskCompletionPercent,
        materialCheckPercent,
        completedTasks,
        expectedTasks,
      };
    });

    const gradedCourseRows = courseRows.filter((r) => r.avgGradePercent > 0);
    const overallAvgGrade =
      gradedCourseRows.length > 0
        ? Number(
            (
              gradedCourseRows.reduce((sum, r) => sum + r.avgGradePercent, 0) /
              gradedCourseRows.length
            ).toFixed(1)
          )
        : 0;

    const activeCourseRows = courseRows.filter((r) => r.membersCount > 0);
    const overallAvgBonus =
      activeCourseRows.length > 0
        ? Number(
            (
              activeCourseRows.reduce((sum, r) => sum + r.avgBonusPoints, 0) /
              activeCourseRows.length
            ).toFixed(1)
          )
        : 0;

    const overallAvgVideoSeconds =
      activeCourseRows.length > 0
        ? Math.round(
            activeCourseRows.reduce((sum, r) => sum + r.avgVideoSeconds, 0) /
              activeCourseRows.length
          )
        : 0;

    const overallAvgOpenSeconds =
      activeCourseRows.length > 0
        ? Math.round(
            activeCourseRows.reduce((sum, r) => sum + r.avgMaterialOpenSeconds, 0) /
              activeCourseRows.length
          )
        : 0;

    const overallAvgClassSeconds =
      activeCourseRows.length > 0
        ? Math.round(
            activeCourseRows.reduce((sum, r) => sum + r.avgClassLoginSeconds, 0) /
              activeCourseRows.length
          )
        : 0;

    const totalCompletedTasks = courseRows.reduce((sum, r) => sum + r.completedTasks, 0);
    const totalExpectedTasks = courseRows.reduce((sum, r) => sum + r.expectedTasks, 0);
    const overallTaskCompletion =
      totalExpectedTasks > 0
        ? Math.round((totalCompletedTasks / totalExpectedTasks) * 100)
        : 0;

    const overallMaterialCheck =
      activeCourseRows.length > 0
        ? Math.round(
            activeCourseRows.reduce((sum, r) => sum + r.materialCheckPercent, 0) /
              activeCourseRows.length
          )
        : 0;

    // Quiz average across relevant courses
    const courseIds = new Set(courses.map((c) => c.id));
    const relevantQuizIds = new Set(
      LMSStore.getItems()
        .filter((i) => i.type === 'assessment' && courseIds.has(i.course_id))
        .map((i) => i.id)
    );
    const relevantAttempts = allAttempts.filter(
      (a) =>
        relevantQuizIds.has(a.learning_item_id) &&
        a.status === 'completed' &&
        (!isStudent || a.student_id === user.id)
    );
    const avgQuizPercent =
      relevantAttempts.length > 0
        ? Math.round(
            relevantAttempts.reduce(
              (sum, a) => sum + (a.max_score > 0 ? (a.score / a.max_score) * 100 : 0),
              0
            ) / relevantAttempts.length
          )
        : 0;

    // Top engaged students for teacher/admin
    const studentLeaderboardMap = new Map<
      string,
      {
        studentId: string;
        name: string;
        bonusTotal: number;
        videoSeconds: number;
        classSeconds: number;
        coursesCount: number;
      }
    >();

    if (!isStudent) {
      courses.forEach((course) => {
        const members = LMSStore.getCourseMembers(course.id);
        members.forEach((member) => {
          const summary = LMSStore.getStudentCourseActivitySummary(course.id, member.student_id);
          const existing = studentLeaderboardMap.get(member.student_id);
          if (existing) {
            existing.bonusTotal += summary.bonus_points;
            existing.videoSeconds += summary.video_watch_seconds;
            existing.classSeconds += summary.class_seconds;
            existing.coursesCount += 1;
          } else {
            studentLeaderboardMap.set(member.student_id, {
              studentId: member.student_id,
              name: member.student_name || 'Siswa',
              bonusTotal: summary.bonus_points,
              videoSeconds: summary.video_watch_seconds,
              classSeconds: summary.class_seconds,
              coursesCount: 1,
            });
          }
        });
      });
    }

    const topStudents = Array.from(studentLeaderboardMap.values())
      .map((s) => ({
        ...s,
        avgBonus: Number((s.bonusTotal / Math.max(1, s.coursesCount)).toFixed(1)),
      }))
      .sort((a, b) => b.avgBonus - a.avgBonus || b.videoSeconds - a.videoSeconds)
      .slice(0, 3);

    // Prioritize courses that have activity/grades/tasks first in breakdown chart
    const prioritizedCourses = [...courseRows]
      .sort(
        (a, b) =>
          b.avgGradePercent +
          b.taskCompletionPercent +
          b.avgVideoSeconds -
          (a.avgGradePercent + a.taskCompletionPercent + a.avgVideoSeconds)
      )
      .slice(0, 5);

    return {
      overallAvgGrade,
      overallAvgBonus,
      overallAvgVideoSeconds,
      overallAvgOpenSeconds,
      overallAvgClassSeconds,
      overallTaskCompletion,
      totalCompletedTasks,
      totalExpectedTasks,
      overallMaterialCheck,
      avgQuizPercent,
      quizAttemptsCount: relevantAttempts.length,
      prioritizedCourses,
      topStudents,
    };
  }, [courses, user.id, role]);

  const isStudent = role === 'student';

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
              Learning Analytics
            </h2>
            <p className="text-xs text-neutral-500">
              {isStudent
                ? 'Ringkasan capaian nilai, durasi menonton video, pengerjaan tugas, dan keaktifan belajar Anda.'
                : 'Statistik rata-rata nilai kelas, durasi menonton video, pengerjaan tugas, serta keaktifan siswa.'}
            </p>
          </div>
        </div>

        <Link
          href={isStudent ? '/my-grades' : '/gradebook'}
          className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 self-start sm:self-center"
        >
          <span>{isStudent ? 'Detail Nilai & Poin Plus' : 'Buka Buku Nilai Lengkap'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* 4 Core Learning Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Rata-rata Nilai di Kelas */}
        <Card className="p-5 border-t-2 border-t-blue-600">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500">
              {isStudent ? 'Rata-rata Nilai Anda' : 'Rata-rata Nilai Kelas'}
            </span>
            <Award className="w-4 h-4 text-blue-600 shrink-0" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-[-0.03em] text-neutral-900 dark:text-white tabular-nums">
              {analytics.overallAvgGrade.toFixed(1)}%
            </span>
            <Badge
              variant={analytics.overallAvgGrade >= 75 ? 'success' : 'warning'}
              size="sm"
            >
              {analytics.overallAvgGrade >= 85
                ? 'Predikat A'
                : analytics.overallAvgGrade >= 75
                ? 'Predikat B'
                : analytics.overallAvgGrade > 0
                ? 'Perlu Ditingkatkan'
                : 'Belum Ada Nilai'}
            </Badge>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Termasuk rata-rata poin plus{' '}
            <span className="font-semibold text-amber-600 dark:text-amber-400">
              +{analytics.overallAvgBonus} poin
            </span>
          </p>
        </Card>

        {/* 2. Rata-rata Menonton Video */}
        <Card className="p-5 border-t-2 border-t-indigo-500">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500">
              Rata-rata Tonton Video
            </span>
            <PlayCircle className="w-4 h-4 text-indigo-500 shrink-0" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-[-0.03em] text-neutral-900 dark:text-white tabular-nums">
              {formatDuration(analytics.overallAvgVideoSeconds)}
            </span>
            <Badge variant="blue" size="sm">
              Video Embed
            </Badge>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Rata-rata baca materi:{' '}
            <span className="font-semibold text-neutral-700 dark:text-neutral-300">
              {formatDuration(analytics.overallAvgOpenSeconds)}
            </span>
          </p>
        </Card>

        {/* 3. Rata-rata Pengerjaan Tugas */}
        <Card className="p-5 border-t-2 border-t-amber-400">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500">
              Rata-rata Pengerjaan Tugas
            </span>
            <ClipboardCheck className="w-4 h-4 text-amber-500 shrink-0" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-[-0.03em] text-neutral-900 dark:text-white tabular-nums">
              {analytics.overallTaskCompletion}%
            </span>
            <span className="text-xs text-slate-400 tabular-nums">
              ({analytics.totalCompletedTasks}/{analytics.totalExpectedTasks})
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-amber-400 transition-all duration-300"
              style={{ width: `${Math.min(100, analytics.overallTaskCompletion)}%` }}
            />
          </div>
        </Card>

        {/* 4. Keaktifan Login & Cek Materi */}
        <Card className="p-5 border-t-2 border-t-emerald-500">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500">
              Keaktifan &amp; Cek Materi
            </span>
            <Clock className="w-4 h-4 text-emerald-500 shrink-0" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-[-0.03em] text-neutral-900 dark:text-white tabular-nums">
              {analytics.overallMaterialCheck}%
            </span>
            <Badge variant="success" size="sm">
              Materi Dicek
            </Badge>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Rata-rata login kelas:{' '}
            <span className="font-semibold text-neutral-700 dark:text-neutral-300">
              {formatDuration(analytics.overallAvgClassSeconds)}
            </span>
          </p>
        </Card>
      </div>

      {/* Detailed Breakdown Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Per-Course Analytics Bars */}
        <Card className="lg:col-span-2">
          <CardHeader className="border-b border-neutral-100 dark:border-neutral-800">
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="text-[15px]">Analitik Performa per Kelas</CardTitle>
                <CardDescription>
                  Perbandingan rata-rata nilai evaluasi, pengerjaan tugas, pengecekan materi, dan tonton video.
                </CardDescription>
              </div>
              <TrendingUp className="w-4 h-4 text-blue-600 shrink-0" />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {analytics.prioritizedCourses.length === 0 ? (
              <div className="p-8 text-center text-xs text-neutral-400">
                Belum ada data kelas untuk dianalisis.
              </div>
            ) : (
              <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {analytics.prioritizedCourses.map((row) => (
                  <div key={row.course.id} className="p-4 sm:p-5 space-y-2.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link
                        href={`/courses/${row.course.id}`}
                        className="font-bold text-neutral-900 dark:text-neutral-100 hover:text-blue-600 transition-colors"
                      >
                        [{row.course.code}] {row.course.title}
                      </Link>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                        <Badge size="sm" variant="info">
                          Nilai: {row.avgGradePercent.toFixed(1)}%
                        </Badge>
                        <Badge size="sm" variant="yellow">
                          +{row.avgBonusPoints} Poin Plus
                        </Badge>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-neutral-500">
                          <span>Rata-rata Nilai</span>
                          <span className="font-mono font-semibold text-neutral-800 dark:text-neutral-200">
                            {row.avgGradePercent.toFixed(1)}%
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-blue-600"
                            style={{ width: `${Math.min(100, row.avgGradePercent)}%` }}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-neutral-500">
                          <span>Pengerjaan Tugas &amp; Kuis</span>
                          <span className="font-mono font-semibold text-neutral-800 dark:text-neutral-200">
                            {row.taskCompletionPercent}% ({row.completedTasks}/{row.expectedTasks})
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-amber-400"
                            style={{ width: `${Math.min(100, row.taskCompletionPercent)}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-[11px] text-neutral-500 pt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <BookOpenCheck className="w-3.5 h-3.5 text-emerald-500" />
                        Cek Materi: <strong className="text-neutral-700 dark:text-neutral-300">{row.materialCheckPercent}%</strong>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <PlayCircle className="w-3.5 h-3.5 text-indigo-500" />
                        Tonton Video: <strong className="text-neutral-700 dark:text-neutral-300">{formatDuration(row.avgVideoSeconds)}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-blue-600" />
                        Login Kelas: <strong className="text-neutral-700 dark:text-neutral-300">{formatDuration(row.avgClassLoginSeconds)}</strong>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right Analytics Insights Card */}
        <Card className="flex flex-col justify-between">
          <CardHeader className="border-b border-neutral-100 dark:border-neutral-800">
            <CardTitle className="text-[15px] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>{isStudent ? 'Ringkasan Evaluasi Anda' : 'Evaluasi Kuis & Siswa Teraktif'}</span>
            </CardTitle>
            <CardDescription>
              {isStudent
                ? 'Kontribusi kuis, materi, dan video terhadap nilai akhir Anda.'
                : 'Rata-rata hasil evaluasi pilihan ganda & siswa paling aktif.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 space-y-5 flex-1">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-neutral-800/50 border border-neutral-200/70 dark:border-neutral-800 space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                Rata-rata Nilai Kuis Pilihan Ganda
              </span>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold font-mono text-blue-600 dark:text-blue-400">
                  {analytics.avgQuizPercent}%
                </span>
                <span className="text-[11px] text-neutral-500">
                  {analytics.quizAttemptsCount} percobaan selesai
                </span>
              </div>
            </div>

            {isStudent ? (
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between p-3 rounded-xl border border-neutral-200/80 dark:border-neutral-800">
                  <span className="text-neutral-500 inline-flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    Materi Dicek
                  </span>
                  <span className="font-mono font-bold text-neutral-900 dark:text-neutral-100">
                    {analytics.overallMaterialCheck}%
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl border border-neutral-200/80 dark:border-neutral-800">
                  <span className="text-neutral-500 inline-flex items-center gap-2">
                    <PlayCircle className="w-4 h-4 text-indigo-500" />
                    Durasi Video &amp; Baca
                  </span>
                  <span className="font-mono font-bold text-neutral-900 dark:text-neutral-100">
                    {formatDuration(
                      analytics.overallAvgVideoSeconds + analytics.overallAvgOpenSeconds
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl border border-amber-200/80 bg-amber-50/60 dark:border-amber-900/50 dark:bg-amber-950/20">
                  <span className="text-amber-900 dark:text-amber-200 font-medium inline-flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    Rata-rata Poin Plus
                  </span>
                  <span className="font-mono font-bold text-amber-700 dark:text-amber-300">
                    +{analytics.overallAvgBonus} poin
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                  Siswa Paling Aktif (Poin Plus Tertinggi)
                </p>
                {analytics.topStudents.length === 0 ? (
                  <p className="text-xs text-neutral-400">Belum ada aktivitas siswa tercatat.</p>
                ) : (
                  analytics.topStudents.map((stu, idx) => (
                    <div
                      key={stu.studentId}
                      className="flex items-center justify-between p-2.5 rounded-xl border border-neutral-200/80 dark:border-neutral-800 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-6 h-6 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                            {stu.name}
                          </p>
                          <p className="text-[10px] text-neutral-400">
                            Video: {formatDuration(stu.videoSeconds)} • Login:{' '}
                            {formatDuration(stu.classSeconds)}
                          </p>
                        </div>
                      </div>
                      <Badge size="sm" variant="yellow" className="shrink-0">
                        +{stu.avgBonus}
                      </Badge>
                    </div>
                  ))
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
