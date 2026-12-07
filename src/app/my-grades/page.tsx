'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useAuth } from '@/lib/context/auth-context';
import { LMSStore } from '@/lib/store/lms-store';
import { Grade, Course } from '@/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowRight, MessageSquare, Download, Printer } from 'lucide-react';
import { exportStudentGradesCsv, printStudentGradesPdf } from '@/lib/utils/grade-export';

export default function MyGradesPage() {
  const { user } = useAuth();
  const [grades, setGrades] = useState<Grade[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('all');

  useEffect(() => {
    setGrades(LMSStore.getStudentGrades(user.id));
    setCourses(LMSStore.getCourses());
  }, [user.id]);

  const studentCourseIds = Array.from(new Set(grades.map((g) => g.course_id)));
  const studentCourses = courses.filter((c) => studentCourseIds.includes(c.id));
  const filteredGrades =
    selectedCourseId === 'all'
      ? grades
      : grades.filter((g) => g.course_id === selectedCourseId);
  const selectedCourse = courses.find((c) => c.id === selectedCourseId);

  let totalEarned = 0;
  let totalMax = 0;
  filteredGrades.forEach((g) => {
    totalEarned += g.score;
    totalMax += g.max_score;
  });

  const overallAverage = totalMax > 0 ? ((totalEarned / totalMax) * 100).toFixed(1) : '0';

  const handleDownloadCSV = () => {
    if (filteredGrades.length === 0) return;
    exportStudentGradesCsv(user, filteredGrades, courses, selectedCourse);
  };

  const handlePrintPDF = () => {
    if (filteredGrades.length === 0) return;
    printStudentGradesPdf(user, filteredGrades, courses, selectedCourse);
  };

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

          <div className="flex flex-wrap items-center gap-2">
            {studentCourses.length > 1 && (
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                aria-label="Filter berdasarkan kelas"
                className="px-3 py-1.5 text-xs rounded-full border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-100 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                <option value="all">Semua Kelas</option>
                {studentCourses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} - {c.title}
                  </option>
                ))}
              </select>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={handlePrintPDF}
              disabled={filteredGrades.length === 0}
            >
              <Printer className="w-4 h-4 mr-1.5" />
              Cetak / PDF
            </Button>
            <Button
              size="sm"
              variant="blue"
              onClick={handleDownloadCSV}
              disabled={filteredGrades.length === 0}
            >
              <Download className="w-4 h-4 mr-1.5" />
              Unduh Nilai (CSV)
            </Button>
          </div>
        </div>

        {/* Summary Card */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-5 border-t-2 border-t-blue-600">
            <span className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
              Total Tugas & Kuis Dinilai
            </span>
            <div className="mt-2 text-3xl font-extrabold font-mono text-neutral-900 dark:text-neutral-100 tabular-nums">
              {filteredGrades.length}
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
              {filteredGrades.length === 0 ? (
                <div className="p-12 text-center text-xs text-neutral-400">
                  Belum ada nilai yang diterbitkan untuk akun Anda.
                </div>
              ) : (
                filteredGrades.map((grade) => {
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
