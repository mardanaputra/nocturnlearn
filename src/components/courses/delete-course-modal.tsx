'use client';

import React from 'react';
import { Trash2 } from 'lucide-react';
import { Course } from '@/types';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface DeleteCourseModalProps {
  course: Course | null;
  sectionsCount?: number;
  itemsCount?: number;
  membersCount?: number;
  onClose: () => void;
  onConfirm: (course: Course) => void;
}

export function DeleteCourseModal({
  course,
  sectionsCount = 0,
  itemsCount = 0,
  membersCount = 0,
  onClose,
  onConfirm,
}: DeleteCourseModalProps) {
  return (
    <Dialog
      isOpen={Boolean(course)}
      onClose={onClose}
      title="Hapus Kelas Pembelajaran?"
      description="Tindakan ini tidak dapat dibatalkan."
      maxWidth="sm"
    >
      {course && (
        <div className="space-y-4">
          <div className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 p-3.5 text-xs text-red-700 dark:text-red-300 space-y-1.5">
            <p className="font-semibold text-neutral-900 dark:text-neutral-100">
              [{course.code}] {course.title}
            </p>
            <p>
              Menghapus kelas ini akan menghapus permanen{' '}
              <span className="font-semibold">{sectionsCount} modul</span>,{' '}
              <span className="font-semibold">{itemsCount} konten pembelajaran</span>,{' '}
              <span className="font-semibold">{membersCount} peserta terdaftar</span>, serta seluruh pengumpulan tugas dan nilai di dalamnya.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Batal
            </Button>
            <Button type="button" variant="danger" onClick={() => onConfirm(course)}>
              <Trash2 className="w-3.5 h-3.5" />
              <span>Ya, Hapus Kelas</span>
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
