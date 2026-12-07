'use client';

import React, { useState, useEffect } from 'react';
import { BookOpen, CheckSquare, ClipboardList, FileText, Trash2 } from 'lucide-react';
import { CourseSection, LearningItem, LearningItemType } from '@/types';
import { Dialog } from '@/components/ui/dialog';
import { Input, Textarea } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { LMSStore } from '@/lib/store/lms-store';
import { parseYouTubeVideo } from '@/lib/utils/video';

export interface LearningItemFormValues {
  section_id: string;
  type: LearningItemType;
  title: string;
  description: string;
  content: string;
  video_url?: string;
  max_score: number;
  due_at?: string;
  duration_minutes?: number;
}

interface LearningItemFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: LearningItemFormValues) => void;
  mode: 'create' | 'edit';
  initialItem?: LearningItem | null;
  defaultSectionId?: string;
  sections?: CourseSection[];
}

interface DeleteLearningItemModalProps {
  item: LearningItem | null;
  onClose: () => void;
  onConfirm: (item: LearningItem) => void;
}

function toDateTimeLocalValue(iso?: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

const ITEM_TYPE_OPTIONS: { type: LearningItemType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { type: 'material', label: 'Materi', icon: FileText },
  { type: 'activity', label: 'Aktivitas/Tugas', icon: ClipboardList },
  { type: 'project', label: 'Project', icon: BookOpen },
  { type: 'assessment', label: 'Kuis Pilihan Ganda', icon: CheckSquare },
];

function createDefaultAssessmentQuestion(learningItemId: string, points: number) {
  const stamp = Date.now();
  LMSStore.addQuestion({
    learning_item_id: learningItemId,
    question_text: 'Pertanyaan pertama untuk evaluasi ini:',
    question_type: 'multiple_choice',
    points,
    options: [
      { id: `opt-${stamp}-1`, question_id: 'temp', option_text: 'Opsi Jawaban A (Benar)', is_correct: true, position: 1 },
      { id: `opt-${stamp}-2`, question_id: 'temp', option_text: 'Opsi Jawaban B', is_correct: false, position: 2 },
      { id: `opt-${stamp}-3`, question_id: 'temp', option_text: 'Opsi Jawaban C', is_correct: false, position: 3 },
      { id: `opt-${stamp}-4`, question_id: 'temp', option_text: 'Opsi Jawaban D', is_correct: false, position: 4 },
    ],
  });
}

export function persistLearningItemForm(
  values: LearningItemFormValues,
  options: { courseId: string; editingItem?: LearningItem | null }
): void {
  const { courseId, editingItem } = options;

  if (editingItem) {
    const clearLegacyVideoFileUrl = Boolean(
      !editingItem.file_name && parseYouTubeVideo(editingItem.file_url)
    );

    LMSStore.updateLearningItem(editingItem.id, {
      section_id: values.section_id,
      type: values.type,
      title: values.title,
      description: values.description,
      content: values.content,
      video_url: values.video_url,
      ...(clearLegacyVideoFileUrl ? { file_url: undefined } : {}),
      max_score: values.max_score,
      due_at: values.due_at,
      duration_minutes: values.duration_minutes,
    });

    if (values.type === 'assessment' && LMSStore.getQuestions(editingItem.id).length === 0) {
      createDefaultAssessmentQuestion(editingItem.id, values.max_score || 100);
    }
    return;
  }

  const newItem = LMSStore.createLearningItem({
    course_id: courseId,
    section_id: values.section_id,
    type: values.type,
    title: values.title,
    description: values.description,
    content: values.content,
    video_url: values.video_url,
    max_score: values.max_score,
    due_at: values.due_at,
    duration_minutes: values.duration_minutes,
    status: 'published',
  });

  if (values.type === 'assessment') {
    createDefaultAssessmentQuestion(newItem.id, values.max_score || 100);
  }
}

export function LearningItemFormModal({
  isOpen,
  onClose,
  onSubmit,
  mode,
  initialItem,
  defaultSectionId = '',
  sections = [],
}: LearningItemFormModalProps) {
  const [sectionId, setSectionId] = useState(defaultSectionId);
  const [type, setType] = useState<LearningItemType>('material');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [maxScore, setMaxScore] = useState(100);
  const [dueAt, setDueAt] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(20);

  useEffect(() => {
    if (!isOpen) return;

    if (mode === 'edit' && initialItem) {
      const existingVideoUrl =
        initialItem.video_url ||
        (parseYouTubeVideo(initialItem.file_url) ? initialItem.file_url || '' : '');

      setSectionId(initialItem.section_id);
      setType(initialItem.type);
      setTitle(initialItem.title);
      setDescription(initialItem.description || '');
      setContent(initialItem.content || '');
      setVideoUrl(existingVideoUrl);
      setMaxScore(initialItem.max_score > 0 ? initialItem.max_score : 100);
      setDueAt(toDateTimeLocalValue(initialItem.due_at));
      setDurationMinutes(initialItem.duration_minutes || 20);
      return;
    }

    setSectionId(defaultSectionId || sections[0]?.id || '');
    setType('material');
    setTitle('');
    setDescription('');
    setContent('');
    setVideoUrl('');
    setMaxScore(100);
    setDueAt('');
    setDurationMinutes(20);
  }, [isOpen, mode, initialItem, defaultSectionId, sections]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetSectionId = sectionId || initialItem?.section_id || '';
    if (!title.trim() || !targetSectionId) return;

    onSubmit({
      section_id: targetSectionId,
      type,
      title: title.trim(),
      description: description.trim(),
      content: content.trim(),
      video_url: videoUrl.trim() || undefined,
      max_score: type === 'material' ? 0 : Number(maxScore),
      due_at: type !== 'material' && dueAt ? new Date(dueAt).toISOString() : undefined,
      duration_minutes: type === 'assessment' ? Number(durationMinutes) : undefined,
    });
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'edit' ? 'Edit Konten Pembelajaran' : 'Terbitkan Konten Pembelajaran'}
      description={
        mode === 'edit'
          ? 'Perbarui detail materi, video embed, instruksi, atau pengaturan penilaian konten ini.'
          : 'Pilih tipe konten yang ingin Anda tambahkan ke dalam modul ini.'
      }
      maxWidth="lg"
    >
      <form onSubmit={handleFormSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
            Tipe Pembelajaran
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {ITEM_TYPE_OPTIONS.map((t) => (
              <button
                key={t.type}
                type="button"
                onClick={() => setType(t.type)}
                className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all ${
                  type === t.type
                    ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black shadow-sm'
                    : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                <t.icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        {mode === 'edit' && sections.length > 1 && (
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
              Modul Tujuan
            </label>
            <select
              value={sectionId}
              onChange={(e) => setSectionId(e.target.value)}
              className="w-full rounded-xl border border-[#e2e5ea] dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3.5 py-2.5 text-sm text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {sections.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.title}
                </option>
              ))}
            </select>
          </div>
        )}

        <Input
          label="Judul Konten"
          placeholder="Contoh: Implementasi DFS & BFS pada Graph"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <Input
          label="Deskripsi Singkat"
          placeholder="Ringkasan atau tujuan dari konten ini..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <Textarea
          label="Isi Konten / Instruksi Lengkap (Mendukung Markdown)"
          placeholder="Tuliskan instruksi tugas, teks materi, atau rincian spesifikasi..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={5}
        />

        <Input
          label="URL Video YouTube / Shorts (Opsional)"
          placeholder="https://youtube.com/shorts/... atau https://www.youtube.com/watch?v=..."
          value={videoUrl}
          onChange={(e) => setVideoUrl(e.target.value)}
          helperText="Jika diisi, video akan otomatis tampil ter-embed di halaman materi/tugas."
        />

        {type !== 'material' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Skor Maksimum"
              type="number"
              min={1}
              value={maxScore}
              onChange={(e) => setMaxScore(Number(e.target.value))}
              required
            />

            <Input
              label="Tenggat Pengumpulan"
              type="datetime-local"
              value={dueAt}
              onChange={(e) => setDueAt(e.target.value)}
            />
          </div>
        )}

        {type === 'assessment' && (
          <Input
            label="Durasi Pengerjaan (Menit)"
            type="number"
            min={1}
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(Number(e.target.value))}
            helperText="Kuis akan otomatis dinilai saat siswa mengumpulkan jawaban."
          />
        )}

        <div className="flex justify-end gap-2 pt-3 border-t border-neutral-100 dark:border-neutral-800">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit">
            {mode === 'edit' ? 'Simpan Perubahan' : 'Terbitkan Konten'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export function DeleteLearningItemModal({
  item,
  onClose,
  onConfirm,
}: DeleteLearningItemModalProps) {
  return (
    <Dialog
      isOpen={Boolean(item)}
      onClose={onClose}
      title="Hapus Konten Pembelajaran?"
      description="Tindakan ini tidak dapat dibatalkan."
      maxWidth="sm"
    >
      {item && (
        <div className="space-y-4">
          <div className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 p-3.5 text-xs text-red-700 dark:text-red-300 space-y-1">
            <p className="font-semibold text-neutral-900 dark:text-neutral-100">{item.title}</p>
            <p>
              Menghapus konten ini juga akan menghapus data progres baca, pengumpulan tugas, soal kuis, dan nilai terkait di perangkat ini.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Batal
            </Button>
            <Button type="button" variant="danger" onClick={() => onConfirm(item)}>
              <Trash2 className="w-3.5 h-3.5" />
              <span>Ya, Hapus Konten</span>
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
