'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useAuth } from '@/lib/context/auth-context';
import { LMSStore } from '@/lib/store/lms-store';
import { LearningItem, Course, Submission } from '@/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ClipboardList,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowRight,
  Search,
  Filter,
} from 'lucide-react';

export default function TasksPage() {
  const { user, role } = useAuth();
  const [tasks, setTasks] = useState<LearningItem[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [filterType, setFilterType] = useState<'all' | 'activity' | 'project'>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const allCourses = LMSStore.getCourses();
    setCourses(allCourses);
    const allItems = LMSStore.getItems().filter(
      (i) => i.type === 'activity' || i.type === 'project'
    );
    setTasks(allItems);
    setSubmissions(LMSStore.getSubmissions());
  }, [user.id]);

  const filteredTasks = tasks.filter((t) => {
    const matchesType = filterType === 'all' || t.type === filterType;
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
              Aktivitas Praktikum & Proyek
            </h1>
            <p className="text-xs text-neutral-500 mt-1">
              Daftar seluruh tugas, aktivitas kode, dan proyek yang perlu dikerjakan atau dinilai.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {(['all', 'activity', 'project'] as const).map((ft) => (
              <button
                key={ft}
                onClick={() => setFilterType(ft)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                  filterType === ft
                    ? 'bg-black text-white dark:bg-white dark:text-black shadow-sm'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 hover:text-black dark:hover:text-white'
                }`}
              >
                {ft === 'all' ? 'Semua' : ft === 'activity' ? 'Tugas Praktikum' : 'Proyek Akhir'}
              </button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="Cari tugas atau proyek..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white"
          />
        </div>

        {/* Task Cards */}
        {filteredTasks.length === 0 ? (
          <Card className="p-12 text-center text-xs text-neutral-400">
            Tidak ada aktivitas atau proyek yang cocok.
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTasks.map((task) => {
              const course = courses.find((c) => c.id === task.course_id);
              const studentSub = submissions.find(
                (s) => s.learning_item_id === task.id && s.student_id === user.id
              );
              const taskSubs = submissions.filter((s) => s.learning_item_id === task.id);

              return (
                <Card key={task.id} hoverable className="flex flex-col justify-between">
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <Badge variant={task.type === 'project' ? 'default' : 'secondary'} size="sm">
                        {task.type === 'project' ? 'Proyek' : 'Tugas'}
                      </Badge>
                      <span className="text-[11px] font-mono text-neutral-400">
                        Maks. {task.max_score} Poin
                      </span>
                    </div>

                    <CardTitle className="text-base">{task.title}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {task.description || task.content || 'Tidak ada deskripsi'}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="py-2 text-xs space-y-2">
                    <div className="flex items-center justify-between text-neutral-500">
                      <span>Kelas: <span className="font-semibold text-neutral-700 dark:text-neutral-300">{course?.title}</span></span>
                      {task.due_at && (
                        <span className="flex items-center gap-1 text-[11px]">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(task.due_at).toLocaleDateString('id-ID')}
                        </span>
                      )}
                    </div>
                  </CardContent>

                  <div className="p-4 bg-neutral-50/70 dark:bg-neutral-900/50 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                    <div>
                      {role === 'teacher' ? (
                        <span className="text-xs text-neutral-500">
                          {taskSubs.length} Jawaban Terkumpul
                        </span>
                      ) : (
                        <Badge
                          size="sm"
                          variant={
                            studentSub?.status === 'graded'
                              ? 'success'
                              : studentSub
                              ? 'info'
                              : 'warning'
                          }
                        >
                          {studentSub?.status === 'graded'
                            ? 'Sudah Dinilai'
                            : studentSub
                            ? 'Sudah Dikirim'
                            : 'Belum Dikirim'}
                        </Badge>
                      )}
                    </div>

                    <Link href={`/courses/${task.course_id}/items/${task.id}`}>
                      <Button size="sm" variant="outline">
                        Detail <ArrowRight className="w-3.5 h-3.5 ml-1" />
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
