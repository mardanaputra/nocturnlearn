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
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="Cari evaluasi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white"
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
                <Card key={quiz.id} hoverable className="flex flex-col justify-between">
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <Badge variant="warning" size="sm">
                        Pilihan Ganda
                      </Badge>
                      <span className="text-[11px] font-mono font-semibold text-neutral-400">
                        {quiz.max_score} Poin
                      </span>
                    </div>

                    <CardTitle className="text-base">{quiz.title}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {quiz.description || 'Kuis evaluasi pemahaman materi.'}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="py-2 text-xs space-y-2 text-neutral-500">
                    <div className="flex items-center justify-between">
                      <span>Kelas: <span className="font-semibold text-neutral-700 dark:text-neutral-300">{course?.title}</span></span>
                      {quiz.duration_minutes && (
                        <span className="flex items-center gap-1 font-mono text-[11px]">
                          <Clock className="w-3.5 h-3.5" />
                          {quiz.duration_minutes} Menit
                        </span>
                      )}
                    </div>
                  </CardContent>

                  <div className="p-4 bg-neutral-50/70 dark:bg-neutral-900/50 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                    <div>
                      {role === 'teacher' ? (
                        <span className="text-xs text-neutral-500">
                          {quizAttempts.length} Siswa Mengerjakan
                        </span>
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

                    <Link href={`/courses/${quiz.course_id}/items/${quiz.id}`}>
                      <Button size="sm">
                        {myAttempt ? 'Lihat Hasil' : 'Mulai Evaluasi'}
                        <ArrowRight className="w-3.5 h-3.5 ml-1" />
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
