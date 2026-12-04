'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useAuth } from '@/lib/context/auth-context';
import { LMSStore } from '@/lib/store/lms-store';
import { LearningItem, Course, AssessmentAttempt } from '@/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  CheckSquare,
  Clock,
  Calendar,
  Award,
  ArrowRight,
  Search,
} from 'lucide-react';

export default function AssessmentsPage() {
  const { user, role } = useAuth();
  const [quizzes, setQuizzes] = useState<LearningItem[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [attempts, setAttempts] = useState<AssessmentAttempt[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setCourses(LMSStore.getCourses());
    setQuizzes(LMSStore.getItems().filter((i) => i.type === 'assessment'));
    setAttempts(LMSStore.getAttempts());
  }, [user.id]);

  const filteredQuizzes = quizzes.filter((q) =>
    q.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
              Evaluasi & Kuis Terjadwal
            </h1>
            <p className="text-xs text-neutral-500 mt-1">
              Uji pemahaman konsep melalui kuis objektif pilihan ganda dengan penilaian otomatis instan.
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="Cari evaluasi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"
          />
        </div>

        {filteredQuizzes.length === 0 ? (
          <Card className="p-12 text-center text-xs text-neutral-400">
            Tidak ada kuis atau evaluasi ditemukan.
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredQuizzes.map((quiz) => {
              const course = courses.find((c) => c.id === quiz.course_id);
              const myAttempt = attempts.find(
                (a) => a.learning_item_id === quiz.id && a.student_id === user.id
              );
              const quizAttempts = attempts.filter((a) => a.learning_item_id === quiz.id);

              return (
                <Card key={quiz.id} hoverable featured={!myAttempt && role === 'student'} className="flex flex-col justify-between group">
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[13px] font-semibold text-neutral-900 dark:text-white truncate">
                          {course?.code || 'Kuis'}
                        </span>
                        <span className="text-slate-300">|</span>
                        <span className="text-xs text-slate-500 truncate">
                          {quiz.duration_minutes || 20} Menit
                        </span>
                      </div>
                      <Badge variant="yellow" size="sm">
                        Pilihan Ganda
                      </Badge>
                    </div>

                    <CardTitle className="text-[16px] mt-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{quiz.title}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {quiz.description || 'Kuis evaluasi pemahaman materi.'}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="py-2 space-y-3">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[26px] font-bold tracking-[-0.03em] text-neutral-900 dark:text-white tabular-nums">
                        {quiz.max_score}
                      </span>
                      <span className="text-xs text-slate-400">/ poin total</span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="truncate max-w-[60%]">{course?.title}</span>
                      {role === 'teacher' ? (
                        <span>{quizAttempts.length} siswa mengerjakan</span>
                      ) : myAttempt ? (
                        <Badge variant="success" size="sm">
                          Nilai: {myAttempt.score}/{myAttempt.max_score}
                        </Badge>
                      ) : (
                        <Badge variant="warning" size="sm">
                          Belum Dikerjakan
                        </Badge>
                      )}
                    </div>
                  </CardContent>

                  <div className="px-6 pb-6 pt-3">
                    <Link href={`/courses/${quiz.course_id}/items/${quiz.id}`} className="w-full block">
                      <Button size="md" variant={myAttempt ? 'outline' : 'blue'} className="w-full">
                        {myAttempt ? 'Lihat Hasil' : 'Mulai Evaluasi'}
                      </Button>
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
