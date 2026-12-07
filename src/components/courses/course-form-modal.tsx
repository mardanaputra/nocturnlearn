'use client';

import React, { useState, useEffect } from 'react';
import { Course, CourseStatus } from '@/types';
import { LMSStore } from '@/lib/store/lms-store';
import { Dialog } from '@/components/ui/dialog';
import { Input, Textarea } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export interface CourseFormValues {
  title: string;
  description: string;
  code: string;
  status: CourseStatus;
}

interface CourseFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: CourseFormValues) => void;
  mode: 'create' | 'edit';
  initialCourse?: Course | null;
}

const STATUS_OPTIONS: { value: CourseStatus; label: string }[] = [
  { value: 'published', label: 'Aktif (Dipublikasikan)' },
  { value: 'draft', label: 'Draft (Disembunyikan)' },
  { value: 'archived', label: 'Diarsipkan' },
];

export function CourseFormModal({
  isOpen,
  onClose,
  onSubmit,
  mode,
  initialCourse,
}: CourseFormModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<CourseStatus>('published');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');

    if (mode === 'edit' && initialCourse) {
      setTitle(initialCourse.title);
      setDescription(initialCourse.description || '');
      setCode(initialCourse.code);
      setStatus(initialCourse.status);
      return;
    }

    setTitle('');
    setDescription('');
    setCode('');
    setStatus('published');
  }, [isOpen, mode, initialCourse]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const normalizedCode = code.trim().toUpperCase();
    if (mode === 'edit' && !normalizedCode) {
      setErrorMsg('Kode kelas tidak boleh kosong.');
      return;
    }

    if (normalizedCode) {
      const duplicate = LMSStore.getCourses().find(
        (c) =>
          c.code.trim().toUpperCase() === normalizedCode &&
          c.id !== initialCourse?.id
      );
      if (duplicate) {
        setErrorMsg(`Kode kelas "${normalizedCode}" sudah digunakan oleh kelas lain.`);
        return;
      }
    }

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      code: normalizedCode,
      status,
    });
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'edit' ? 'Edit Informasi Kelas' : 'Buat Kelas Baru'}
      description={
        mode === 'edit'
          ? 'Perbarui nama kelas, kode gabung, deskripsi, atau status publikasi kelas.'
          : 'Lengkapi informasi kelas pembelajaran Anda.'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Nama Kelas"
          placeholder="Misal: Basis Data Relasional & SQL"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div className={mode === 'edit' ? 'grid grid-cols-1 sm:grid-cols-2 gap-4' : ''}>
          <Input
            label={mode === 'edit' ? 'Kode Kelas' : 'Kode Kelas (Opsional)'}
            placeholder="Otomatis jika dikosongkan (misal NOC-ALGO2)"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase());
              setErrorMsg('');
            }}
            required={mode === 'edit'}
            className="font-mono uppercase tracking-wider"
          />

          {mode === 'edit' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
                Status Kelas
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as CourseStatus)}
                className="w-full rounded-xl border border-[#e2e5ea] dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3.5 py-2.5 text-sm text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <Textarea
          label="Deskripsi Singkat"
          placeholder="Jelaskan tujuan dan materi inti yang akan dipelajari..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />

        {errorMsg && (
          <div className="rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 px-3 py-2 text-xs text-red-600 dark:text-red-400">
            {errorMsg}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit">
            {mode === 'edit' ? 'Simpan Perubahan' : 'Buat Kelas'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
