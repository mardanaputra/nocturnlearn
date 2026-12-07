'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useAuth } from '@/lib/context/auth-context';
import { LMSStore } from '@/lib/store/lms-store';
import { Course, CourseActivitySummary, CourseMember, LearningItem, Grade } from '@/types';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, Printer } from 'lucide-react';
import { formatDuration } from '@/lib/utils/format';
import {
  exportCourseGradebookCsv,
  exportAllCoursesGradebookCsv,
  printCourseGradebookPdf,
} from '@/lib/utils/grade-export';

export default function GradebookPage() {
  const { user, role } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [members, setMembers] = useState<CourseMember[]>([]);
  const [items, setItems] = useState<LearningItem[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    let availableCourses = LMSStore.getCourses();
    if (role === 'teacher') {
      availableCourses = LMSStore.getTeacherCourses(user.id);
    }
    setCourses(availableCourses);
    if (availableCourses.length > 0 && !selectedCourseId) {
      setSelectedCourseId(availableCourses[0].id);
    }
  }, [user.id, role]);

  useEffect(() => {
    if (selectedCourseId) {
      setMembers(LMSStore.getCourseMembers(selectedCourseId));
      setItems(LMSStore.getItems(selectedCourseId).filter((i) => i.type !== 'material'));
      setGrades(LMSStore.getCourseGrades(selectedCourseId));
    }
  }, [selectedCourseId]);

  const filteredMembers = members.filter((m) =>
    (m.student_name || '').toLowerCase().includes(search.toLowerCase()) ||
    (m.student_email || '').toLowerCase().includes(search.toLowerCase())
  );

  const selectedCourse = courses.find((c) => c.id === selectedCourseId);

  const activitySummaries: Record<string, CourseActivitySummary> = {};
  if (selectedCourseId) {
    filteredMembers.forEach((m) => {
      activitySummaries[m.student_id] = LMSStore.getStudentCourseActivitySummary(
        selectedCourseId,
        m.student_id
      );
    });
  }

  const handleExportCSV = () => {
    if (!selectedCourseId) return;
    exportCourseGradebookCsv(selectedCourse, filteredMembers, items, grades, activitySummaries);
  };

  const handleExportAllCoursesCSV = () => {
    if (courses.length === 0) return;
    exportAllCoursesGradebookCsv(courses, (cid) => ({
      members: LMSStore.getCourseMembers(cid),
      items: LMSStore.getItems(cid),
      grades: LMSStore.getCourseGrades(cid),
    }));
  };

  const handlePrintPDF = () => {
    if (!selectedCourseId) return;
    printCourseGradebookPdf(selectedCourse, filteredMembers, items, grades, activitySummaries);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
              Buku Nilai & Rekapitulasi Pembelajaran
            </h1>
            <p className="text-xs text-neutral-500 mt-1">
              Rekap seluruh nilai tugas praktikum, proyek akhir, dan evaluasi pilihan ganda per peserta kelas.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              onClick={handleExportAllCoursesCSV}
              disabled={courses.length === 0}
              size="sm"
            >
              <Download className="w-4 h-4 mr-1.5" />
              Semua Kelas (CSV)
            </Button>
            <Button
              variant="outline"
              onClick={handlePrintPDF}
              disabled={filteredMembers.length === 0}
              size="sm"
            >
              <Printer className="w-4 h-4 mr-1.5" />
              Cetak / PDF
            </Button>
            <Button
              variant="blue"
              onClick={handleExportCSV}
              disabled={filteredMembers.length === 0}
              size="sm"
            >
              <Download className="w-4 h-4 mr-1.5" />
              Unduh Nilai Kelas (CSV)
            </Button>
          </div>
        </div>

        {/* Course Selector & Search Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <label className="text-xs font-semibold text-neutral-500 whitespace-nowrap">
              Pilih Kelas:
            </label>
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="px-3.5 py-2 text-xs rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} - {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="w-full sm:w-64">
            <input
              type="text"
              placeholder="Cari siswa..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>
        </div>

        {/* Matrix Gradebook Table */}
        {members.length === 0 ? (
          <Card className="p-12 text-center text-xs text-neutral-400">
            Belum ada peserta terdaftar di kelas yang dipilih.
          </Card>
        ) : (
          <Card className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-neutral-100/80 dark:bg-neutral-800/60 border-b border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-3.5 pl-5">Nama Mahasiswa</th>
                  {items.map((item) => (
                    <th key={item.id} className="p-3.5 text-center min-w-[140px]">
                      <span className="line-clamp-1">{item.title}</span>
                      <span className="font-normal text-[9px] text-neutral-400">
                        (Maks {item.max_score})
                      </span>
                    </th>
                  ))}
                  <th className="p-3.5 text-center min-w-[130px]">
                    Poin Plus Aktivitas
                  </th>
                  <th className="p-3.5 pr-5 text-center">Evaluasi Akhir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {filteredMembers.map((member) => {
                  const activity = activitySummaries[member.student_id];
                  let totalEarned = 0;
                  let totalMax = 0;

                  return (
                    <tr key={member.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                      <td className="p-3.5 pl-5 font-semibold text-neutral-900 dark:text-neutral-100">
                        {member.student_name}
                        <span className="block text-[10px] text-neutral-400 font-normal">
                          {member.student_email}
                        </span>
                      </td>

                      {items.map((item) => {
                        const g = grades.find(
                          (grade) =>
                            grade.learning_item_id === item.id &&
                            grade.student_id === member.student_id
                        );

                        if (g) {
                          totalEarned += g.score;
                          totalMax += g.max_score;
                        } else {
                          totalMax += item.max_score;
                        }

                        return (
                          <td key={item.id} className="p-3.5 text-center font-mono">
                            {g ? (
                              <div className="inline-flex flex-col items-center">
                                <span className="px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 font-bold">
                                  {g.score}
                                </span>
                                {g.feedback && (
                                  <span className="text-[9px] text-neutral-400 italic mt-0.5 max-w-[120px] truncate" title={g.feedback}>
                                    &ldquo;{g.feedback}&rdquo;
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-neutral-400 font-light">-</span>
                            )}
                          </td>
                        );
                      })}

                      <td className="p-3.5 text-center font-mono">
                        <div className="inline-flex flex-col items-center gap-0.5">
                          <Badge size="sm" variant="yellow">
                            +{activity?.bonus_points ?? 0}
                          </Badge>
                          <span className="text-[9px] text-neutral-400 whitespace-nowrap">
                            {activity?.checked_materials ?? 0}/{activity?.total_materials ?? 0} materi •{' '}
                            {formatDuration(activity?.video_watch_seconds)} video
                          </span>
                        </div>
                      </td>

                      <td className="p-3.5 pr-5 text-center font-bold font-mono">
                        {(() => {
                          const basePct = totalMax > 0 ? (totalEarned / totalMax) * 100 : 0;
                          const finalPct = Math.min(100, basePct + (activity?.bonus_points ?? 0));
                          return (
                            <div className="inline-flex flex-col items-center gap-0.5">
                              <Badge
                                variant={finalPct >= 70 ? 'success' : 'warning'}
                                size="sm"
                              >
                                {finalPct.toFixed(1)}%
                              </Badge>
                              <span className="text-[9px] font-normal text-neutral-400">
                                Dasar {basePct.toFixed(1)}% + {activity?.bonus_points ?? 0}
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
        )}
      </div>
    </DashboardLayout>
  );
}
