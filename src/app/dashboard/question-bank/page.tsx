'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Database,
  Plus,
  Upload,
  Search,
  Pencil,
  Trash2,
  ShieldCheck,
  Code2,
  CheckCircle2,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useAuth } from '@/lib/context/auth-context';
import { examApiFetch } from '@/lib/exam/client-api';
import {
  DIFFICULTY_LABELS,
  McqOption,
  QUESTION_TYPE_LABELS,
  QuestionBankItem,
  QuestionDifficulty,
  QuestionTopic,
  QuestionType,
  TOPIC_LABELS,
} from '@/types/exam';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog } from '@/components/ui/dialog';
import { Input, Textarea } from '@/components/ui/input';

const SAMPLE_BULK_JSON = `[
  {
    "course_slug": "NOC-ALGO1",
    "topic": "algorithms_ds",
    "difficulty": "medium",
    "type": "mcq",
    "prompt_md": "Kompleksitas waktu worst-case untuk pencarian pada AVL Tree dengan n node adalah:",
    "options_json": [
      { "id": "a", "label": "A", "text": "O(n)" },
      { "id": "b", "label": "B", "text": "O(log n)" },
      { "id": "c", "label": "C", "text": "O(n log n)" },
      { "id": "d", "label": "D", "text": "O(1)" }
    ],
    "correct_answer_hash_or_key": "b",
    "explanation_md": "AVL Tree selalu menjaga balance factor {-1,0,1} sehingga tinggi pohon tetap O(log n).",
    "points": 10,
    "tags": ["avl-tree", "bst"]
  }
]`;

const DEFAULT_MCQ_OPTIONS: McqOption[] = [
  { id: 'a', label: 'A', text: '' },
  { id: 'b', label: 'B', text: '' },
  { id: 'c', label: 'C', text: '' },
  { id: 'd', label: 'D', text: '' },
];

export default function QuestionBankPage() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const [questions, setQuestions] = useState<QuestionBankItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filters
  const [topicFilter, setTopicFilter] = useState<string>('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [search, setSearch] = useState('');

  // CRUD Modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<QuestionBankItem | null>(null);
  const [courseSlug, setCourseSlug] = useState('NOC-ALGO1');
  const [topic, setTopic] = useState<QuestionTopic>('algorithms_ds');
  const [difficulty, setDifficulty] = useState<QuestionDifficulty>('medium');
  const [type, setType] = useState<QuestionType>('mcq');
  const [promptMd, setPromptMd] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [options, setOptions] = useState<McqOption[]>(DEFAULT_MCQ_OPTIONS);
  const [answerKey, setAnswerKey] = useState('a');
  const [explanationMd, setExplanationMd] = useState('');
  const [points, setPoints] = useState(10);
  const [tagsInput, setTagsInput] = useState('');
  const [saving, setSaving] = useState(false);

  // Bulk JSON Import Modal
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [bulkJson, setBulkJson] = useState(SAMPLE_BULK_JSON);
  const [bulkStatus, setBulkStatus] = useState<string | null>(null);
  const [bulkImporting, setBulkImporting] = useState(false);

  const loadQuestions = useCallback(async () => {
    if (authLoading || !isAuthenticated || user.id === 'guest') return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const params = new URLSearchParams();
      if (topicFilter) params.set('topic', topicFilter);
      if (difficultyFilter) params.set('difficulty', difficultyFilter);
      if (typeFilter) params.set('type', typeFilter);
      if (search.trim()) params.set('search', search.trim());

      const res = await examApiFetch(`/api/question-bank?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Gagal memuat Bank Soal.');
      } else {
        setQuestions(data.questions || []);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat Bank Soal.');
    } finally {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, user.id, topicFilter, difficultyFilter, typeFilter, search]);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  const openCreateModal = () => {
    setEditingItem(null);
    setCourseSlug('NOC-ALGO1');
    setTopic('algorithms_ds');
    setDifficulty('medium');
    setType('mcq');
    setPromptMd('');
    setCodeSnippet('');
    setOptions(DEFAULT_MCQ_OPTIONS.map((o) => ({ ...o })));
    setAnswerKey('a');
    setExplanationMd('');
    setPoints(10);
    setTagsInput('');
    setIsFormOpen(true);
  };

  const openEditModal = (item: QuestionBankItem) => {
    setEditingItem(item);
    setCourseSlug(item.course_slug);
    setTopic(item.topic);
    setDifficulty(item.difficulty);
    setType(item.type);
    setPromptMd(item.prompt_md);
    setCodeSnippet(item.code_snippet || '');
    setOptions(
      Array.isArray(item.options_json) && item.options_json.length > 0
        ? item.options_json
        : DEFAULT_MCQ_OPTIONS.map((o) => ({ ...o }))
    );
    setAnswerKey(item.correct_answer_hash_or_key || '');
    setExplanationMd(item.explanation_md || '');
    setPoints(item.points);
    setTagsInput((item.tags || []).join(', '));
    setIsFormOpen(true);
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        course_slug: courseSlug.trim().toUpperCase(),
        topic,
        difficulty,
        type,
        prompt_md: promptMd.trim(),
        code_snippet: codeSnippet.trim() || null,
        options_json: type === 'mcq' ? options : null,
        correct_answer_hash_or_key:
          type === 'short_answer' ? answerKey.trim() || 'manual_review' : answerKey.trim(),
        explanation_md: explanationMd.trim() || null,
        points: Number(points) || 10,
        tags: tagsInput
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      };

      const res = editingItem
        ? await examApiFetch(`/api/question-bank/${editingItem.id}`, {
            method: 'PATCH',
            body: JSON.stringify(payload),
          })
        : await examApiFetch('/api/question-bank', {
            method: 'POST',
            body: JSON.stringify(payload),
          });

      if (res.ok) {
        setIsFormOpen(false);
        loadQuestions();
      } else {
        const d = await res.json();
        alert(d.error || 'Gagal menyimpan soal.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteQuestion = async (item: QuestionBankItem) => {
    if (!window.confirm(`Hapus soal "${item.prompt_md.slice(0, 60)}..."?`)) return;
    const res = await examApiFetch(`/api/question-bank/${item.id}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      loadQuestions();
    }
  };

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    setBulkStatus(null);
    setBulkImporting(true);
    try {
      const parsed = JSON.parse(bulkJson);
      const res = await examApiFetch('/api/question-bank/bulk', {
        method: 'POST',
        body: JSON.stringify(parsed),
      });
      const data = await res.json();
      if (!res.ok) {
        setBulkStatus(`Error: ${data.error}`);
      } else {
        setBulkStatus(`Berhasil mengimpor ${data.insertedCount} soal ke Bank Soal!`);
        loadQuestions();
      }
    } catch (err) {
      setBulkStatus(err instanceof Error ? `JSON tidak valid: ${err.message}` : 'JSON tidak valid.');
    } finally {
      setBulkImporting(false);
    }
  };

  const handleJsonFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBulkJson(reader.result);
      }
    };
    reader.readAsText(file);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="blue" size="sm">
                <Database className="w-3 h-3" />
                Bank Soal Teknik Informatika
              </Badge>
              <span className="text-xs text-neutral-400">Terproteksi RLS Dosen &amp; Admin</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100 mt-1">
              Manajemen Bank Soal &amp; Kunci Jawaban
            </h1>
            <p className="text-xs text-neutral-500 mt-1">
              Kelola soal Pilihan Ganda, Output Kode, dan Esai Singkat lintas 6 bidang inti Teknik Informatika.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link href="/exams">
              <Button size="sm" variant="outline">
                <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
                Portal Ujian
              </Button>
            </Link>
            <Button size="sm" variant="outline" onClick={() => setIsBulkOpen(true)}>
              <Upload className="w-3.5 h-3.5 mr-1.5" />
              Impor JSON
            </Button>
            <Button size="sm" variant="blue" onClick={openCreateModal}>
              <Plus className="w-4 h-4 mr-1" />
              Tambah Soal
            </Button>
          </div>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Card className="p-4 border-t-2 border-t-blue-600">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              Total Soal Tersedia
            </span>
            <div className="mt-1.5 text-2xl font-bold font-mono">{questions.length}</div>
          </Card>
          <Card className="p-4 border-t-2 border-t-indigo-500">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              Pilihan Ganda
            </span>
            <div className="mt-1.5 text-2xl font-bold font-mono">
              {questions.filter((q) => q.type === 'mcq').length}
            </div>
          </Card>
          <Card className="p-4 border-t-2 border-t-amber-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              Output Kode
            </span>
            <div className="mt-1.5 text-2xl font-bold font-mono">
              {questions.filter((q) => q.type === 'code_output').length}
            </div>
          </Card>
          <Card className="p-4 border-t-2 border-t-emerald-500">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              Esai Analitis
            </span>
            <div className="mt-1.5 text-2xl font-bold font-mono">
              {questions.filter((q) => q.type === 'short_answer').length}
            </div>
          </Card>
        </div>

        {/* Filters */}
        <Card className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                placeholder="Cari soal, kode kelas, atau tag..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900"
            >
              <option value="">Semua Topik Informatika</option>
              {(Object.keys(TOPIC_LABELS) as QuestionTopic[]).map((t) => (
                <option key={t} value={t}>
                  {TOPIC_LABELS[t]}
                </option>
              ))}
            </select>

            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900"
            >
              <option value="">Semua Kesulitan</option>
              {(Object.keys(DIFFICULTY_LABELS) as QuestionDifficulty[]).map((d) => (
                <option key={d} value={d}>
                  {DIFFICULTY_LABELS[d]}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900"
            >
              <option value="">Semua Tipe Soal</option>
              {(Object.keys(QUESTION_TYPE_LABELS) as QuestionType[]).map((tp) => (
                <option key={tp} value={tp}>
                  {QUESTION_TYPE_LABELS[tp]}
                </option>
              ))}
            </select>
          </div>
        </Card>

        {errorMsg && (
          <Card className="p-4 border-red-200 bg-red-50/70 text-xs text-red-700">
            {errorMsg}
          </Card>
        )}

        {/* Question List */}
        <Card>
          <CardContent className="p-0 divide-y divide-neutral-100 dark:divide-neutral-800">
            {loading ? (
              <div className="p-10 text-center text-xs text-neutral-400">
                Memuat bank soal dari Supabase...
              </div>
            ) : questions.length === 0 ? (
              <div className="p-10 text-center text-xs text-neutral-400">
                Belum ada soal yang cocok dengan filter saat ini.
              </div>
            ) : (
              questions.map((q) => (
                <div
                  key={q.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-neutral-50/70 dark:hover:bg-neutral-800/30 transition-colors"
                >
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-600 text-white">
                        {q.course_slug}
                      </span>
                      <Badge size="sm" variant="outline">
                        {TOPIC_LABELS[q.topic]}
                      </Badge>
                      <Badge size="sm" variant="info">
                        {QUESTION_TYPE_LABELS[q.type]}
                      </Badge>
                      <Badge
                        size="sm"
                        variant={
                          q.difficulty === 'hard'
                            ? 'warning'
                            : q.difficulty === 'easy'
                            ? 'success'
                            : 'default'
                        }
                      >
                        {DIFFICULTY_LABELS[q.difficulty]} • {q.points} Poin
                      </Badge>
                    </div>

                    <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 whitespace-pre-line">
                      {q.prompt_md}
                    </p>

                    {q.code_snippet && (
                      <div className="flex items-center gap-1.5 text-[11px] font-mono text-indigo-600 dark:text-indigo-400">
                        <Code2 className="w-3.5 h-3.5" />
                        <span className="truncate">{q.code_snippet.split('\n')[0]}</span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-neutral-500">
                      <span>
                        Kunci/Hash:{' '}
                        <code className="px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 font-mono text-neutral-800 dark:text-neutral-200">
                          {q.correct_answer_hash_or_key}
                        </code>
                      </span>
                      {q.tags && q.tags.length > 0 && (
                        <span>Tags: {q.tags.map((t) => `#${t}`).join(' ')}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditModal(q)}
                      title="Edit Soal"
                      className="w-8 h-8 rounded-full inline-flex items-center justify-center border border-[#e2e5ea] dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-500 hover:text-blue-600 hover:border-blue-300 transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteQuestion(q)}
                      title="Hapus Soal"
                      className="w-8 h-8 rounded-full inline-flex items-center justify-center border border-[#e2e5ea] dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-500 hover:text-red-600 hover:border-red-300 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Modal Tambah / Edit Soal */}
      <Dialog
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingItem ? 'Edit Soal Bank Informatika' : 'Tambah Soal Baru'}
        description="Kunci jawaban disimpan di server dan tidak pernah dikirim ke client selama ujian berlangsung."
        maxWidth="lg"
      >
        <form onSubmit={handleSaveQuestion} className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Kode Mata Kuliah"
              value={courseSlug}
              onChange={(e) => setCourseSlug(e.target.value.toUpperCase())}
              required
            />
            <Input
              label="Poin"
              type="number"
              min={1}
              value={points}
              onChange={(e) => setPoints(Number(e.target.value))}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="space-y-1">
              <label className="font-semibold uppercase text-neutral-600 block">Topik</label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value as QuestionTopic)}
                className="w-full px-3 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900"
              >
                {(Object.keys(TOPIC_LABELS) as QuestionTopic[]).map((t) => (
                  <option key={t} value={t}>
                    {TOPIC_LABELS[t]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold uppercase text-neutral-600 block">Kesulitan</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as QuestionDifficulty)}
                className="w-full px-3 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900"
              >
                {(Object.keys(DIFFICULTY_LABELS) as QuestionDifficulty[]).map((d) => (
                  <option key={d} value={d}>
                    {DIFFICULTY_LABELS[d]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold uppercase text-neutral-600 block">Tipe Soal</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as QuestionType)}
                className="w-full px-3 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900"
              >
                {(Object.keys(QUESTION_TYPE_LABELS) as QuestionType[]).map((tp) => (
                  <option key={tp} value={tp}>
                    {QUESTION_TYPE_LABELS[tp]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Textarea
            label="Pertanyaan (Markdown)"
            rows={4}
            value={promptMd}
            onChange={(e) => setPromptMd(e.target.value)}
            required
          />

          <Textarea
            label="Potongan Kode / Snippet (Opsional)"
            rows={3}
            value={codeSnippet}
            onChange={(e) => setCodeSnippet(e.target.value)}
            className="font-mono text-xs"
          />

          {type === 'mcq' && (
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                Opsi Pilihan Ganda
              </label>
              <div className="space-y-2">
                {options.map((opt, idx) => (
                  <div key={opt.id} className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-neutral-100 dark:bg-neutral-800 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      {opt.label}
                    </span>
                    <input
                      type="text"
                      value={opt.text}
                      onChange={(e) => {
                        const next = [...options];
                        next[idx] = { ...opt, text: e.target.value };
                        setOptions(next);
                      }}
                      placeholder={`Teks opsi ${opt.label}...`}
                      className="flex-1 px-3 py-2 text-xs rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900"
                      required
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <Input
            label={
              type === 'mcq'
                ? 'ID Opsi Benar (misal: a, b, c, d)'
                : type === 'code_output'
                ? 'Output Tepat atau sha256:<hex>'
                : 'Penanda Review (default: manual_review)'
            }
            value={answerKey}
            onChange={(e) => setAnswerKey(e.target.value)}
            required={type !== 'short_answer'}
          />

          <Textarea
            label="Pembahasan (Ditampilkan Setelah Submit)"
            rows={2}
            value={explanationMd}
            onChange={(e) => setExplanationMd(e.target.value)}
          />

          <Input
            label="Tags (pisahkan dengan koma)"
            placeholder="dijkstra, graph, greedy"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="blue" isLoading={saving}>
              Simpan Soal
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal Bulk JSON Import */}
      <Dialog
        isOpen={isBulkOpen}
        onClose={() => setIsBulkOpen(false)}
        title="Impor Massal Soal via JSON"
        description="Tempel array JSON soal atau unggah berkas .json untuk dimasukkan ke Bank Soal."
        maxWidth="lg"
      >
        <form onSubmit={handleBulkImport} className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleJsonFileUpload}
              className="text-xs text-neutral-500"
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setBulkJson(SAMPLE_BULK_JSON)}
            >
              Gunakan Contoh Format
            </Button>
          </div>

          <Textarea
            label="Payload JSON"
            rows={10}
            value={bulkJson}
            onChange={(e) => setBulkJson(e.target.value)}
            className="font-mono text-xs"
            required
          />

          {bulkStatus && (
            <div
              className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                bulkStatus.startsWith('Error') || bulkStatus.startsWith('JSON')
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{bulkStatus}</span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setIsBulkOpen(false)}>
              Tutup
            </Button>
            <Button type="submit" variant="blue" isLoading={bulkImporting}>
              <Upload className="w-3.5 h-3.5 mr-1.5" />
              Impor Soal Sekarang
            </Button>
          </div>
        </form>
      </Dialog>
    </DashboardLayout>
  );
}
