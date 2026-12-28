export type QuestionTopic =
  | 'algorithms_ds'
  | 'dbms_sql'
  | 'os_concurrency'
  | 'computer_networks'
  | 'oop_system_design'
  | 'software_engineering';

export type QuestionDifficulty = 'easy' | 'medium' | 'hard';
export type QuestionType = 'mcq' | 'code_output' | 'short_answer';

export type ExamAttemptStatus =
  | 'in_progress'
  | 'submitted'
  | 'auto_submitted'
  | 'flagged';

export type TelemetryEventType =
  | 'tab_hidden'
  | 'window_blur'
  | 'fullscreen_exit'
  | 'copy_attempt'
  | 'paste_attempt'
  | 'context_menu'
  | 'devtools_resize'
  | 'heartbeat_miss'
  | 'seb_mismatch';

export interface McqOption {
  id: string;
  label: string;
  text: string;
}

export interface QuestionBankItem {
  id: string;
  created_by?: string | null;
  course_slug: string;
  topic: QuestionTopic;
  difficulty: QuestionDifficulty;
  type: QuestionType;
  prompt_md: string;
  code_snippet?: string | null;
  options_json?: McqOption[] | null;
  correct_answer_hash_or_key?: string;
  explanation_md?: string | null;
  points: number;
  tags: string[];
  created_at: string;
  updated_at?: string;
}

export interface StudentExamQuestion {
  id: string;
  order_index: number;
  course_slug: string;
  topic: QuestionTopic;
  difficulty: QuestionDifficulty;
  type: QuestionType;
  prompt_md: string;
  code_snippet?: string | null;
  options_json?: McqOption[] | null;
  points: number;
  tags: string[];
}

export interface ExamConfig {
  id: string;
  created_by?: string | null;
  title: string;
  course_slug: string;
  duration_minutes: number;
  max_violations: number;
  require_seb_header: boolean;
  allow_fullscreen: boolean;
  shuffle_questions: boolean;
  shuffle_options: boolean;
  require_entitlement?: boolean;
  starts_at?: string | null;
  ends_at?: string | null;
  is_published: boolean;
  created_at?: string;
  question_count?: number;
  total_points?: number;
  my_attempt?: {
    id: string;
    status: ExamAttemptStatus;
    score: number | null;
    max_score: number | null;
    violation_count: number;
    started_at: string;
    submitted_at?: string | null;
    expires_at: string;
  } | null;
}

export interface ExamAnswerRecord {
  question_id: string;
  answer_payload: {
    selectedOptionId?: string;
    text?: string;
  };
  is_flagged_for_review: boolean;
  updated_at?: string;
}

export interface ExamAttemptSummary {
  attempt_id: string;
  status: ExamAttemptStatus;
  score: number;
  max_score: number;
  pending_review_count: number;
  violation_count: number;
  submitted_at: string | null;
  breakdown?: {
    question_id: string;
    prompt_md: string;
    type: QuestionType;
    points: number;
    points_awarded: number;
    is_correct: boolean | null;
    needs_manual_review: boolean;
    student_answer: string;
    explanation_md?: string | null;
  }[];
}

export const TOPIC_LABELS: Record<QuestionTopic, string> = {
  algorithms_ds: 'Struktur Data & Algoritma',
  dbms_sql: 'Basis Data & SQL',
  os_concurrency: 'Sistem Operasi & Konkurensi',
  computer_networks: 'Jaringan Komputer',
  oop_system_design: 'OOP & System Design',
  software_engineering: 'Rekayasa Perangkat Lunak',
};

export const DIFFICULTY_LABELS: Record<QuestionDifficulty, string> = {
  easy: 'Mudah',
  medium: 'Menengah',
  hard: 'Sulit',
};

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  mcq: 'Pilihan Ganda',
  code_output: 'Output Kode / Trace',
  short_answer: 'Esai Singkat (Review Dosen)',
};
