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

          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white dark:bg-neutral-900 border border-[#e6e8ec] dark:border-neutral-800 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            {(['all', 'activity', 'project'] as const).map((ft) => (
              <button
                key={ft}
                onClick={() => setFilterType(ft)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition-all ${
                  filterType === ft
                    ? 'bg-slate-100 dark:bg-neutral-800 text-neutral-900 dark:text-white'
                    : 'text-slate-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                {ft === 'all' ? 'Semua' : ft === 'activity' ? 'Tugas Praktikum' : 'Proyek Akhir'}
              </button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="Cari tugas atau proyek..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"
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
                <Card key={task.id} hoverable featured={task.type === 'project'} className="flex flex-col justify-between group">
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[13px] font-semibold text-neutral-900 dark:text-white truncate">
                          {course?.code || 'Kelas'}
                        </span>
                        <span className="text-slate-300">|</span>
                        <span className="text-xs text-slate-500 truncate">{course?.title}</span>
                      </div>
                      <Badge variant={task.type === 'project' ? 'blue' : 'yellow'} size="sm">
                        {task.type === 'project' ? 'Proyek Akhir' : 'Tugas'}
                      </Badge>
                    </div>

                    <CardTitle className="text-[16px] mt-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{task.title}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {task.description || task.content || 'Tidak ada deskripsi'}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="py-2 space-y-3">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[26px] font-bold tracking-[-0.03em] text-neutral-900 dark:text-white tabular-nums">
                        {task.max_score}
                      </span>
                      <span className="text-xs text-slate-400">/ poin maks</span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-500">
                      {role === 'teacher' ? (
                        <span>{taskSubs.length} jawaban terkumpul</span>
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
                      {task.due_at && (
                        <span className="flex items-center gap-1 text-[11px] text-slate-400">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(task.due_at).toLocaleDateString('id-ID')}
                        </span>
                      )}
                    </div>
                  </CardContent>

                  <div className="px-6 pb-6 pt-3">
                    <Link href={`/courses/${task.course_id}/items/${task.id}`} className="w-full block">
                      <Button size="md" variant={task.type === 'project' ? 'blue' : 'outline'} className="w-full">
                        Buka Detail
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
