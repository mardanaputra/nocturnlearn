'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useAuth } from '@/lib/context/auth-context';
import { LMSStore } from '@/lib/store/lms-store';
import { Grade, Course, LearningItem } from '@/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Award, ArrowRight, BookOpen, Sparkles, MessageSquare } from 'lucide-react';

export default function MyGradesPage() {
  const { user } = useAuth();
  const [grades, setGrades] = useState<Grade[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [items, setItems] = useState<LearningItem[]>([]);

  useEffect(() => {
    setGrades(LMSStore.getStudentGrades(user.id));
    setCourses(LMSStore.getCourses());
    setItems(LMSStore.getItems());
  }, [user.id]);

  let totalEarned = 0;
  let totalMax = 0;
  grades.forEach((g) => {
    totalEarned += g.score;
    totalMax += g.max_score;
  });

  const overallAverage = totalMax > 0 ? ((totalEarned / totalMax) * 100).toFixed(1) : '0';

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
              Hasil Belajar & Nilai Saya
            </h1>
            <p className="text-xs text-neutral-500 mt-1">
              Catatan nilai resmi dari tugas praktikum, proyek akhir, dan evaluasi pilihan ganda.
            </p>
          </div>
        </div>

        {/* Summary Card */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-5 border-t-2 border-t-blue-600">
            <span className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
              Total Tugas & Kuis Dinilai
            </span>
            <div className="mt-2 text-3xl font-extrabold font-mono text-neutral-900 dark:text-neutral-100 tabular-nums">
              {grades.length}
            </div>
          </Card>

          <Card className="p-5 border-t-2 border-t-amber-400">
            <span className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
              Total Poin Terkumpul
            </span>
            <div className="mt-2 text-3xl font-extrabold font-mono text-neutral-900 dark:text-neutral-100 tabular-nums">
              {totalEarned} <span className="text-sm font-normal text-neutral-400">/ {totalMax}</span>
            </div>
          </Card>

          <Card className="p-5 border-t-2 border-t-blue-600">
            <span className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
              Rata-rata Kumulatif
            </span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold font-mono text-blue-600 dark:text-blue-400 tabular-nums">
                {overallAverage}%
              </span>
              <Badge variant={Number(overallAverage) >= 75 ? 'success' : 'warning'} size="sm">
                {Number(overallAverage) >= 75 ? 'Sangat Baik' : 'Cukup'}
              </Badge>
            </div>
          </Card>
        </div>

        {/* Detailed Grades List */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Rincian Nilai & Feedback Pengajar</CardTitle>
            <CardDescription>
              Umpan balik langsung dari guru dan pengajar untuk mendukung progres belajar Anda.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {grades.length === 0 ? (
                <div className="p-12 text-center text-xs text-neutral-400">
                  Belum ada nilai yang diterbitkan untuk akun Anda.
                </div>
              ) : (
                grades.map((grade) => {
                  const course = courses.find((c) => c.id === grade.course_id);
                  const percentage = ((grade.score / grade.max_score) * 100).toFixed(0);

                  return (
                    <div key={grade.id} className="p-5 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                              {course?.title || 'Kelas'}
                            </span>
                            <Badge
                              size="sm"
                              variant={grade.item_type === 'assessment' ? 'warning' : 'default'}
                            >
                              {grade.item_type === 'assessment'
                                ? 'Evaluasi Kuis'
                                : grade.item_type === 'project'
                                ? 'Proyek'
                                : 'Tugas Praktikum'}
                            </Badge>
                          </div>

                          <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                            {grade.item_title}
                          </h3>
                        </div>

                        <div className="flex items-baseline gap-2 self-start sm:self-auto">
                          <span className="text-xl font-bold font-mono text-neutral-900 dark:text-neutral-100">
                            {grade.score}
                          </span>
                          <span className="text-xs text-neutral-400">/ {grade.max_score}</span>
                          <Badge
                            size="sm"
                            variant={Number(percentage) >= 75 ? 'success' : 'secondary'}
                            className="ml-1"
                          >
                            {percentage}%
                          </Badge>
                        </div>
                      </div>

                      {grade.feedback && (
                        <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800 text-xs text-neutral-700 dark:text-neutral-300 flex items-start gap-2.5">
                          <MessageSquare className="w-3.5 h-3.5 text-neutral-400 mt-0.5 shrink-0" />
                          <div>
                            <span className="font-semibold block text-[11px] text-neutral-500 uppercase">
                              Catatan Pengajar:
                            </span>
                            <p className="mt-0.5 italic">&ldquo;{grade.feedback}&rdquo;</p>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-[11px] text-neutral-400 pt-1">
                        <span>Dinilai pada {new Date(grade.graded_at).toLocaleString('id-ID')}</span>
                        <Link
                          href={`/courses/${grade.course_id}/items/${grade.learning_item_id}`}
                          className="font-medium text-neutral-600 dark:text-neutral-300 hover:underline inline-flex items-center gap-1"
                        >
                          Lihat Halaman Tugas <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
