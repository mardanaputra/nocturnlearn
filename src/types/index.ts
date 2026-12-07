export type UserRole = 'student' | 'teacher' | 'admin';

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  avatar_url?: string;
  bio?: string;
  created_at: string;
}

export type CourseStatus = 'draft' | 'published' | 'archived';

export interface Course {
  id: string;
  teacher_id: string;
  teacher_name?: string;
  code: string;
  title: string;
  description?: string;
  cover_image?: string;
  status: CourseStatus;
  created_at: string;
  updated_at?: string;
  members_count?: number;
}

export type MemberStatus = 'active' | 'dropped' | 'completed';

export interface CourseMember {
  id: string;
  course_id: string;
  student_id: string;
  student_name?: string;
  student_email?: string;
  student_avatar?: string;
  status: MemberStatus;
  joined_at: string;
}

export interface CourseSection {
  id: string;
  course_id: string;
  title: string;
  position: number;
  created_at: string;
  items?: LearningItem[];
}

export type LearningItemType = 'material' | 'activity' | 'project' | 'assessment';
export type LearningItemStatus = 'draft' | 'published' | 'archived';

export interface LearningItem {
  id: string;
  section_id: string;
  course_id: string;
  type: LearningItemType;
  title: string;
  description?: string;
  content?: string;
  video_url?: string;
  file_url?: string;
  file_name?: string;
  due_at?: string;
  max_score: number;
  duration_minutes?: number;
  status: LearningItemStatus;
  position: number;
  created_at: string;
  updated_at?: string;
}

export type SubmissionStatus = 'submitted' | 'late' | 'graded' | 'resubmission_requested';

export interface Submission {
  id: string;
  learning_item_id: string;
  student_id: string;
  student_name?: string;
  student_avatar?: string;
  text_response?: string;
  file_path?: string;
  file_name?: string;
  submitted_at: string;
  status: SubmissionStatus;
}

export interface AssessmentOption {
  id: string;
  question_id: string;
  option_text: string;
  is_correct?: boolean;
  position: number;
}

export interface AssessmentQuestion {
  id: string;
  learning_item_id: string;
  question_text: string;
  question_type: 'multiple_choice';
  points: number;
  position: number;
  options: AssessmentOption[];
}

export interface AssessmentAttempt {
  id: string;
  learning_item_id: string;
  student_id: string;
  student_name?: string;
  started_at: string;
  submitted_at?: string;
  score: number;
  max_score: number;
  status: 'in_progress' | 'completed';
}

export interface AssessmentAnswer {
  id: string;
  attempt_id: string;
  question_id: string;
  selected_option_id: string;
  is_correct?: boolean;
  points_awarded?: number;
}

export interface Grade {
  id: string;
  course_id: string;
  learning_item_id: string;
  item_title?: string;
  item_type?: LearningItemType;
  student_id: string;
  student_name?: string;
  student_email?: string;
  submission_id?: string;
  attempt_id?: string;
  score: number;
  max_score: number;
  feedback?: string;
  graded_by?: string;
  graded_at: string;
}

export interface MaterialRead {
  id: string;
  learning_item_id: string;
  student_id: string;
  completed_at: string;
}
