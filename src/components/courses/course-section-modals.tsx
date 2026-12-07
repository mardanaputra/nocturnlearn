'use client';

import React, { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import { CourseSection } from '@/types';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export interface SectionFormValues {
  title: string;
  position: number;
}

interface SectionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: SectionFormValues) => void;
  mode: 'create' | 'edit';
  initialSection?: CourseSection | null;
  totalSections: number;
}

interface DeleteSectionModalProps {
  section: CourseSection | null;
  itemCount: number;
  onClose: () => void;
  onConfirm: (section: CourseSection) => void;
}

export function SectionFormModal({
  isOpen,
  onClose,
  onSubmit,
  mode,
  initialSection,
  totalSections,
}: SectionFormModalProps) {
  const [title, setTitle] = useState('');
  const [position, setPosition] = useState(1);

  useEffect(() => {
    if (!isOpen) return;

    if (mode === 'edit' && initialSection) {
      setTitle(initialSection.title);
      setPosition(initialSection.position);
      return;
    }

    setTitle('');
    setPosition(totalSections + 1);
  }, [isOpen, mode, initialSection, totalSections]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSubmit({
      title: title.trim(),
      position: Number(position) || 1,
    });
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'edit' ? 'Edit Modul Pembelajaran' : 'Tambah Modul / Bab Baru'}
      description={
        mode === 'edit'
          ? 'Ubah judul atau urutan modul dalam kurikulum kelas ini.'
          : 'Kelompokkan materi dan aktivitas pembelajaran dalam modul yang terstruktur.'
      }
    >
      <form onSubmit={handleFormSubmit} className="space-y-4">
        <Input
          label="Judul Modul"
          placeholder="Misal: Modul 2: Dynamic Programming"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        {mode === 'edit' && totalSections > 1 && (
          <Input
            label="Urutan Modul"
            type="number"
            min={1}
            max={totalSections}
            value={position}
            onChange={(e) => setPosition(Number(e.target.value))}
            helperText={`Pilih posisi 1 sampai ${totalSections}. Modul lain akan menyesuaikan otomatis.`}
            required
          />
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit">
            {mode === 'edit' ? 'Simpan Perubahan' : 'Simpan Modul'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export function DeleteSectionModal({
  section,
  itemCount,
  onClose,
  onConfirm,
}: DeleteSectionModalProps) {
  return (
    <Dialog
      isOpen={Boolean(section)}
      onClose={onClose}
      title="Hapus Modul Pembelajaran?"
      description="Tindakan ini tidak dapat dibatalkan."
      maxWidth="sm"
    >
      {section && (
        <div className="space-y-4">
          <div className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 p-3.5 text-xs text-red-700 dark:text-red-300 space-y-1">
            <p className="font-semibold text-neutral-900 dark:text-neutral-100">{section.title}</p>
            <p>
              {itemCount > 0
                ? `Menghapus modul ini juga akan menghapus ${itemCount} konten pembelajaran di dalamnya beserta data progres, tugas, dan nilai terkait.`
                : 'Modul kosong ini akan dihapus permanen dari kurikulum kelas.'}
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Batal
            </Button>
            <Button type="button" variant="danger" onClick={() => onConfirm(section)}>
              <Trash2 className="w-3.5 h-3.5" />
              <span>Ya, Hapus Modul</span>
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
