'use client';

import {
  UserProfile,
  Course,
  CourseMember,
  CourseSection,
  LearningItem,
  Submission,
  AssessmentQuestion,
  AssessmentAttempt,
  Grade,
  MaterialRead,
  StudentActivityLog,
  MaterialActivity,
  CourseActivitySummary,
  UserRole,
} from '@/types';
import {
  INITIAL_PROFILES,
  INITIAL_COURSES,
  INITIAL_MEMBERS,
  INITIAL_SECTIONS,
  INITIAL_ITEMS,
  INITIAL_QUESTIONS,
  INITIAL_SUBMISSIONS,
  INITIAL_ATTEMPTS,
  INITIAL_GRADES,
  INITIAL_READS,
  INITIAL_ACTIVITY_LOGS,
  INITIAL_MATERIAL_ACTIVITIES,
} from './mock-data';
import { buildCsvContent } from '@/lib/utils/grade-export';
import { parseYouTubeVideo } from '@/lib/utils/video';

const STORAGE_KEYS = {
  CURRENT_USER: 'nocturn_current_user',
  PROFILES: 'nocturn_profiles',
  COURSES: 'nocturn_courses',
  MEMBERS: 'nocturn_members',
  SECTIONS: 'nocturn_sections',
  ITEMS: 'nocturn_items',
  QUESTIONS: 'nocturn_questions',
  SUBMISSIONS: 'nocturn_submissions',
  ATTEMPTS: 'nocturn_attempts',
  GRADES: 'nocturn_grades',
  READS: 'nocturn_reads',
  ACTIVITY_LOGS: 'nocturn_activity_logs',
  MATERIAL_ACTIVITIES: 'nocturn_material_activities',
  BONUS_CONFIG: 'nocturn_course_bonus_config',
  DELETED_IDS: 'nocturn_deleted_ids',
};

// Helper for safe localStorage access in SSR/Next.js
function getStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading ${key} from localStorage`, error);
    return defaultValue;
  }
}

function setStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error writing ${key} to localStorage`, error);
  }
}

export class LMSStore {
  // Current logged in user
  static getCurrentUser(): UserProfile {
    const stored = getStorage<UserProfile | null>(STORAGE_KEYS.CURRENT_USER, null);
    if (stored) return stored;
    // Default to teacher for initial discovery, or student
    return INITIAL_PROFILES[0]; // Budi Santoso (Teacher)
  }

  static setCurrentUser(user: UserProfile): void {
    setStorage(STORAGE_KEYS.CURRENT_USER, user);
  }

  static logout(): void {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  }

  // Profiles
  static getProfiles(): UserProfile[] {
    return getStorage<UserProfile[]>(STORAGE_KEYS.PROFILES, INITIAL_PROFILES);
  }

  static updateProfileRole(userId: string, newRole: UserRole): void {
    const profiles = this.getProfiles().map((p) =>
      p.id === userId ? { ...p, role: newRole } : p
    );
    setStorage(STORAGE_KEYS.PROFILES, profiles);

    // If active user is updated
    const currentUser = this.getCurrentUser();
    if (currentUser.id === userId) {
      this.setCurrentUser({ ...currentUser, role: newRole });
    }
  }

  // Courses
  static getCourses(): Course[] {
    return getStorage<Course[]>(STORAGE_KEYS.COURSES, INITIAL_COURSES);
  }

  static getCourse(id: string): Course | undefined {
    return this.getCourses().find((c) => c.id === id);
  }

  static getTeacherCourses(teacherId: string): Course[] {
    return this.getCourses().filter((c) => c.teacher_id === teacherId);
  }

  static getStudentEnrolledCourses(studentId: string): Course[] {
    const members = this.getMembers().filter(
      (m) => m.student_id === studentId && m.status === 'active'
    );
    const courseIds = new Set(members.map((m) => m.course_id));
    return this.getCourses().filter((c) => courseIds.has(c.id));
  }

  static createCourse(data: {
    title: string;
    description: string;
    teacherId: string;
    teacherName: string;
    code?: string;
    status?: Course['status'];
  }): Course {
    const courses = this.getCourses();
    const randomCode = `NOC-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    const newCourse: Course = {
      id: `course-${Date.now()}`,
      teacher_id: data.teacherId,
      teacher_name: data.teacherName,
      code: data.code?.trim().toUpperCase() || randomCode,
      title: data.title,
      description: data.description,
      status: data.status || 'published',
      created_at: new Date().toISOString(),
    };

    courses.unshift(newCourse);
    setStorage(STORAGE_KEYS.COURSES, courses);

    // Create default first section
    this.createSection({
      courseId: newCourse.id,
      title: 'Modul 1: Pendahuluan & Silabus',
    });

    return newCourse;
  }

  static updateCourse(id: string, updates: Partial<Course>): void {
    const courses = this.getCourses().map((c) =>
      c.id === id ? { ...c, ...updates, updated_at: new Date().toISOString() } : c
    );
    setStorage(STORAGE_KEYS.COURSES, courses);
  }

  static deleteCourse(courseId: string): void {
    const courseItems = this.getItems(courseId);
    courseItems.forEach((item) => this.deleteLearningItem(item.id));

    const courseSections = this.getSections(courseId);
    this.markDeletedIds([courseId, ...courseSections.map((s) => s.id)]);

    setStorage(
      STORAGE_KEYS.COURSES,
      this.getCourses().filter((c) => c.id !== courseId)
    );
    setStorage(
      STORAGE_KEYS.SECTIONS,
      this.getSections().filter((s) => s.course_id !== courseId)
    );
    setStorage(
      STORAGE_KEYS.MEMBERS,
      this.getMembers().filter((m) => m.course_id !== courseId)
    );
    setStorage(
      STORAGE_KEYS.GRADES,
      this.getGrades().filter((g) => g.course_id !== courseId)
    );
    setStorage(
      STORAGE_KEYS.ACTIVITY_LOGS,
      this.getActivityLogs().filter((a) => a.course_id !== courseId)
    );
    setStorage(
      STORAGE_KEYS.MATERIAL_ACTIVITIES,
      this.getMaterialActivities().filter((m) => m.course_id !== courseId)
    );
  }

  // Course Members
  static getMembers(): CourseMember[] {
    return getStorage<CourseMember[]>(STORAGE_KEYS.MEMBERS, INITIAL_MEMBERS);
  }

  static getCourseMembers(courseId: string): CourseMember[] {
    return this.getMembers().filter((m) => m.course_id === courseId && m.status === 'active');
  }

  static joinCourseByCode(student: UserProfile, code: string): { success: boolean; message: string; course?: Course } {
    const course = this.getCourses().find(
      (c) => c.code.trim().toUpperCase() === code.trim().toUpperCase()
    );

    if (!course) {
      return { success: false, message: 'Kode kelas tidak ditemukan. Pastikan kode sudah benar.' };
    }

    const members = this.getMembers();
    const existing = members.find(
      (m) => m.course_id === course.id && m.student_id === student.id
    );

    if (existing && existing.status === 'active') {
      return { success: false, message: 'Anda sudah terdaftar di kelas ini.' };
    }

    if (existing && existing.status !== 'active') {
      const updated = members.map((m) =>
        m.id === existing.id ? { ...m, status: 'active' as const } : m
      );
      setStorage(STORAGE_KEYS.MEMBERS, updated);
      return { success: true, message: `Berhasil bergabung kembali ke ${course.title}!`, course };
    }

    const newMember: CourseMember = {
      id: `mem-${Date.now()}`,
      course_id: course.id,
      student_id: student.id,
      student_name: student.full_name,
      student_email: student.email,
      student_avatar: student.avatar_url,
      status: 'active',
      joined_at: new Date().toISOString(),
    };

    members.push(newMember);
    setStorage(STORAGE_KEYS.MEMBERS, members);

    return { success: true, message: `Berhasil bergabung ke ${course.title}!`, course };
  }

  static removeMember(courseId: string, studentId: string): void {
    const members = this.getMembers().map((m) =>
      m.course_id === courseId && m.student_id === studentId
        ? { ...m, status: 'dropped' as const }
        : m
    );
    setStorage(STORAGE_KEYS.MEMBERS, members);
  }

  // Sections
  static getSections(courseId?: string): CourseSection[] {
    const sections = getStorage<CourseSection[]>(STORAGE_KEYS.SECTIONS, INITIAL_SECTIONS);
    if (courseId) {
      return sections
        .filter((s) => s.course_id === courseId)
        .sort((a, b) => a.position - b.position);
    }
    return sections;
  }

  static createSection(data: { courseId: string; title: string }): CourseSection {
    const sections = this.getSections();
    const courseSections = sections.filter((s) => s.course_id === data.courseId);
    const newSection: CourseSection = {
      id: `sec-${Date.now()}`,
      course_id: data.courseId,
      title: data.title,
      position: courseSections.length + 1,
      created_at: new Date().toISOString(),
    };
    sections.push(newSection);
    setStorage(STORAGE_KEYS.SECTIONS, sections);
    return newSection;
  }

  static updateSection(
    sectionId: string,
    updates: { title?: string; position?: number }
  ): void {
    const allSections = this.getSections();
    const target = allSections.find((s) => s.id === sectionId);
    if (!target) return;

    const updatedTitle = updates.title !== undefined ? updates.title : target.title;
    const otherCourses = allSections.filter((s) => s.course_id !== target.course_id);
    const courseSections = allSections
      .filter((s) => s.course_id === target.course_id)
      .sort((a, b) => a.position - b.position);

    const withoutTarget = courseSections.filter((s) => s.id !== sectionId);
    const desiredIndex =
      updates.position !== undefined && !Number.isNaN(updates.position)
        ? Math.max(0, Math.min(withoutTarget.length, Math.round(updates.position) - 1))
        : courseSections.findIndex((s) => s.id === sectionId);

    const updatedTarget: CourseSection = {
      ...target,
      title: updatedTitle,
    };
    withoutTarget.splice(desiredIndex < 0 ? withoutTarget.length : desiredIndex, 0, updatedTarget);

    const renumbered = withoutTarget.map((s, idx) => ({
      ...s,
      position: idx + 1,
    }));

    setStorage(STORAGE_KEYS.SECTIONS, [...otherCourses, ...renumbered]);
  }

  static deleteSection(sectionId: string): void {
    const allSections = this.getSections();
    const target = allSections.find((s) => s.id === sectionId);
    if (!target) return;

    const sectionItems = this.getItems(target.course_id).filter(
      (item) => item.section_id === sectionId
    );
    sectionItems.forEach((item) => this.deleteLearningItem(item.id));
    this.markDeletedIds([sectionId]);

    const otherCourses = allSections.filter((s) => s.course_id !== target.course_id);
    const remainingCourseSections = allSections
      .filter((s) => s.course_id === target.course_id && s.id !== sectionId)
      .sort((a, b) => a.position - b.position)
      .map((s, idx) => ({ ...s, position: idx + 1 }));

    setStorage(STORAGE_KEYS.SECTIONS, [...otherCourses, ...remainingCourseSections]);
  }

  // Learning Items
  static getItems(courseId?: string): LearningItem[] {
    const items = getStorage<LearningItem[]>(STORAGE_KEYS.ITEMS, INITIAL_ITEMS);
    if (courseId) {
      return items
        .filter((item) => item.course_id === courseId)
        .sort((a, b) => a.position - b.position);
    }
    return items;
  }

  static getItem(itemId: string): LearningItem | undefined {
    return this.getItems().find((i) => i.id === itemId);
  }

  static createLearningItem(item: Omit<LearningItem, 'id' | 'created_at' | 'position'>): LearningItem {
    const items = this.getItems();
    const sectionItems = items.filter((i) => i.section_id === item.section_id);
    const newItem: LearningItem = {
      ...item,
      id: `item-${Date.now()}`,
      position: sectionItems.length + 1,
      created_at: new Date().toISOString(),
    };
    items.push(newItem);
    setStorage(STORAGE_KEYS.ITEMS, items);
    return newItem;
  }

  static updateLearningItem(itemId: string, updates: Partial<LearningItem>): void {
    const items = this.getItems().map((i) =>
      i.id === itemId ? { ...i, ...updates, updated_at: new Date().toISOString() } : i
    );
    setStorage(STORAGE_KEYS.ITEMS, items);
  }

  static deleteLearningItem(itemId: string): void {
    this.markDeletedIds([itemId]);
    const items = this.getItems().filter((i) => i.id !== itemId);
    setStorage(STORAGE_KEYS.ITEMS, items);

    setStorage(
      STORAGE_KEYS.READS,
      this.getReads().filter((r) => r.learning_item_id !== itemId)
    );
    setStorage(
      STORAGE_KEYS.SUBMISSIONS,
      this.getSubmissions().filter((s) => s.learning_item_id !== itemId)
    );
    setStorage(
      STORAGE_KEYS.QUESTIONS,
      this.getQuestions().filter((q) => q.learning_item_id !== itemId)
    );
    setStorage(
      STORAGE_KEYS.ATTEMPTS,
      this.getAttempts().filter((a) => a.learning_item_id !== itemId)
    );
    setStorage(
      STORAGE_KEYS.GRADES,
      this.getGrades().filter((g) => g.learning_item_id !== itemId)
    );
    setStorage(
      STORAGE_KEYS.MATERIAL_ACTIVITIES,
      this.getMaterialActivities().filter((m) => m.learning_item_id !== itemId)
    );
  }

  // Material Reads
  static getReads(): MaterialRead[] {
    return getStorage<MaterialRead[]>(STORAGE_KEYS.READS, INITIAL_READS);
  }

  static isMaterialRead(itemId: string, studentId: string): boolean {
    return this.getReads().some(
      (r) => r.learning_item_id === itemId && r.student_id === studentId
    );
  }

  static markMaterialAsRead(itemId: string, studentId: string): void {
    const item = this.getItem(itemId);
    if (item) {
      const activities = this.getMaterialActivities();
      const idx = activities.findIndex(
        (m) => m.learning_item_id === itemId && m.student_id === studentId
      );
      if (idx >= 0) {
        activities[idx] = {
          ...activities[idx],
          checked: true,
          last_opened_at: new Date().toISOString(),
        };
        setStorage(STORAGE_KEYS.MATERIAL_ACTIVITIES, activities);
      } else {
        this.recordItemOpened(item.course_id, itemId, studentId);
      }
    }

    if (this.isMaterialRead(itemId, studentId)) return;
    const reads = this.getReads();
    reads.push({
      id: `read-${Date.now()}`,
      learning_item_id: itemId,
      student_id: studentId,
      completed_at: new Date().toISOString(),
    });
    setStorage(STORAGE_KEYS.READS, reads);
  }

  // Student Activity, Video Watch Time, & Bonus Points
  static getCourseMaxBonusPoints(courseId: string): number {
    const config = getStorage<Record<string, number>>(STORAGE_KEYS.BONUS_CONFIG, {});
    const val = config[courseId];
    return typeof val === 'number' && !Number.isNaN(val) ? Math.max(0, Math.min(30, val)) : 10;
  }

  static setCourseMaxBonusPoints(courseId: string, maxBonus: number): void {
    const safe = Math.max(0, Math.min(30, Math.round(maxBonus)));
    const config = getStorage<Record<string, number>>(STORAGE_KEYS.BONUS_CONFIG, {});
    config[courseId] = safe;
    setStorage(STORAGE_KEYS.BONUS_CONFIG, config);
  }

  static getActivityLogs(): StudentActivityLog[] {
    return getStorage<StudentActivityLog[]>(STORAGE_KEYS.ACTIVITY_LOGS, INITIAL_ACTIVITY_LOGS);
  }

  static getMaterialActivities(courseId?: string): MaterialActivity[] {
    const list = getStorage<MaterialActivity[]>(
      STORAGE_KEYS.MATERIAL_ACTIVITIES,
      INITIAL_MATERIAL_ACTIVITIES
    );
    return courseId ? list.filter((m) => m.course_id === courseId) : list;
  }

  static recordUserLogin(studentId: string): void {
    if (typeof window === 'undefined' || !studentId) return;
    const now = new Date().toISOString();
    const logs = this.getActivityLogs();
    const globalIdx = logs.findIndex((l) => l.student_id === studentId && !l.course_id);

    if (globalIdx >= 0) {
      logs[globalIdx] = {
        ...logs[globalIdx],
        login_count: logs[globalIdx].login_count + 1,
        last_login_at: now,
        last_active_at: now,
      };
    } else {
      logs.push({
        id: `act-global-${studentId}-${Date.now()}`,
        student_id: studentId,
        login_count: 1,
        login_seconds: 0,
        last_login_at: now,
        last_active_at: now,
      });
    }
    setStorage(STORAGE_KEYS.ACTIVITY_LOGS, logs);
  }

  static trackActiveTime(data: { studentId: string; courseId?: string; seconds: number }): void {
    if (typeof window === 'undefined' || !data.studentId || data.seconds <= 0) return;
    const now = new Date().toISOString();
    const logs = this.getActivityLogs();

    const upsertLog = (courseId?: string) => {
      const idx = logs.findIndex(
        (l) => l.student_id === data.studentId && (l.course_id || '') === (courseId || '')
      );
      if (idx >= 0) {
        logs[idx] = {
          ...logs[idx],
          login_seconds: logs[idx].login_seconds + data.seconds,
          last_active_at: now,
        };
      } else {
        logs.push({
          id: `act-${courseId || 'global'}-${data.studentId}-${Date.now()}`,
          student_id: data.studentId,
          course_id: courseId,
          login_count: 1,
          login_seconds: data.seconds,
          last_login_at: now,
          last_active_at: now,
        });
      }
    };

    upsertLog(undefined);
    if (data.courseId) {
      upsertLog(data.courseId);
    }

    setStorage(STORAGE_KEYS.ACTIVITY_LOGS, logs);
  }

  static recordItemOpened(courseId: string, itemId: string, studentId: string): void {
    if (typeof window === 'undefined' || !courseId || !itemId || !studentId) return;
    const now = new Date().toISOString();
    const activities = this.getMaterialActivities();
    const idx = activities.findIndex(
      (m) => m.learning_item_id === itemId && m.student_id === studentId
    );

    if (idx >= 0) {
      activities[idx] = {
        ...activities[idx],
        opened_count: activities[idx].opened_count + 1,
        checked: true,
        last_opened_at: now,
      };
    } else {
      activities.push({
        id: `mat-act-${itemId}-${studentId}-${Date.now()}`,
        course_id: courseId,
        learning_item_id: itemId,
        student_id: studentId,
        opened_count: 1,
        checked: true,
        open_seconds: 0,
        video_watch_seconds: 0,
        last_opened_at: now,
      });
    }
    setStorage(STORAGE_KEYS.MATERIAL_ACTIVITIES, activities);
  }

  static trackMaterialTime(data: {
    courseId: string;
    itemId: string;
    studentId: string;
    openSeconds: number;
    videoWatchSeconds: number;
  }): void {
    if (typeof window === 'undefined' || !data.studentId) return;
    const now = new Date().toISOString();
    const activities = this.getMaterialActivities();
    const idx = activities.findIndex(
      (m) => m.learning_item_id === data.itemId && m.student_id === data.studentId
    );

    if (idx >= 0) {
      activities[idx] = {
        ...activities[idx],
        checked: true,
        open_seconds: activities[idx].open_seconds + Math.max(0, data.openSeconds),
        video_watch_seconds:
          activities[idx].video_watch_seconds + Math.max(0, data.videoWatchSeconds),
        last_opened_at: now,
      };
    } else {
      activities.push({
        id: `mat-act-${data.itemId}-${data.studentId}-${Date.now()}`,
        course_id: data.courseId,
        learning_item_id: data.itemId,
        student_id: data.studentId,
        opened_count: 1,
        checked: true,
        open_seconds: Math.max(0, data.openSeconds),
        video_watch_seconds: Math.max(0, data.videoWatchSeconds),
        last_opened_at: now,
      });
    }
    setStorage(STORAGE_KEYS.MATERIAL_ACTIVITIES, activities);
  }

  static getStudentCourseActivitySummary(courseId: string, studentId: string): CourseActivitySummary {
    const allLogs = this.getActivityLogs();
    const globalLog = allLogs.find((l) => l.student_id === studentId && !l.course_id);
    const courseLog = allLogs.find((l) => l.student_id === studentId && l.course_id === courseId);

    const courseItems = this.getItems(courseId);
    const materialItems = courseItems.filter((i) => i.type === 'material');
    const reads = this.getReads();
    const matActivities = this.getMaterialActivities(courseId).filter(
      (m) => m.student_id === studentId
    );

    const itemDetails = materialItems.map((item) => {
      const act = matActivities.find((m) => m.learning_item_id === item.id);
      const isCompleted = reads.some(
        (r) => r.learning_item_id === item.id && r.student_id === studentId
      );
      const checked = Boolean(act?.checked || isCompleted);
      return {
        item_id: item.id,
        title: item.title,
        has_video: Boolean(parseYouTubeVideo(item.video_url || item.file_url)),
        checked,
        is_completed: isCompleted,
        opened_count: act?.opened_count || (isCompleted ? 1 : 0),
        open_seconds: act?.open_seconds || 0,
        video_watch_seconds: act?.video_watch_seconds || 0,
        last_opened_at: act?.last_opened_at,
      };
    });

    // Also include watch/open time recorded on non-material items if any have video
    const otherVideoActivities = matActivities.filter(
      (m) => !materialItems.some((mat) => mat.id === m.learning_item_id)
    );

    const checkedMaterials = itemDetails.filter((d) => d.checked).length;
    const materialOpenSeconds =
      itemDetails.reduce((sum, d) => sum + d.open_seconds, 0) +
      otherVideoActivities.reduce((sum, m) => sum + m.open_seconds, 0);
    const videoWatchSeconds =
      itemDetails.reduce((sum, d) => sum + d.video_watch_seconds, 0) +
      otherVideoActivities.reduce((sum, m) => sum + m.video_watch_seconds, 0);

    const classSeconds = Math.max(
      courseLog?.login_seconds || 0,
      materialOpenSeconds
    );

    const maxBonusPoints = this.getCourseMaxBonusPoints(courseId);
    const totalMaterials = materialItems.length;

    const materialCheckPoints =
      totalMaterials > 0
        ? (checkedMaterials / totalMaterials) * (maxBonusPoints * 0.4)
        : 0;

    const targetContentSeconds = Math.max(120, totalMaterials * 120);
    const totalContentSeconds = materialOpenSeconds + videoWatchSeconds;
    const durationPoints =
      totalContentSeconds > 0
        ? Math.min(1, totalContentSeconds / targetContentSeconds) * (maxBonusPoints * 0.4)
        : 0;

    const attendancePoints =
      classSeconds > 0
        ? Math.min(1, classSeconds / 300) * (maxBonusPoints * 0.2)
        : 0;

    const rawTotal = materialCheckPoints + durationPoints + attendancePoints;
    const bonusPoints = Math.min(maxBonusPoints, Number(rawTotal.toFixed(1)));

    return {
      student_id: studentId,
      course_id: courseId,
      login_count: globalLog?.login_count || courseLog?.login_count || 0,
      login_seconds: globalLog?.login_seconds || classSeconds,
      class_seconds: classSeconds,
      total_materials: totalMaterials,
      checked_materials: checkedMaterials,
      material_open_seconds: materialOpenSeconds,
      video_watch_seconds: videoWatchSeconds,
      bonus_points: bonusPoints,
      max_bonus_points: maxBonusPoints,
      breakdown: {
        material_check_points: Number(materialCheckPoints.toFixed(1)),
        duration_points: Number(durationPoints.toFixed(1)),
        attendance_points: Number(attendancePoints.toFixed(1)),
      },
      last_login_at: globalLog?.last_login_at || courseLog?.last_login_at,
      last_active_at: courseLog?.last_active_at || globalLog?.last_active_at,
      items: itemDetails,
    };
  }

  // Submissions (Activities & Projects)
  static getSubmissions(): Submission[] {
    return getStorage<Submission[]>(STORAGE_KEYS.SUBMISSIONS, INITIAL_SUBMISSIONS);
  }

  static getItemSubmissions(itemId: string): Submission[] {
    return this.getSubmissions().filter((s) => s.learning_item_id === itemId);
  }

  static getStudentSubmission(itemId: string, studentId: string): Submission | undefined {
    return this.getSubmissions().find(
      (s) => s.learning_item_id === itemId && s.student_id === studentId
    );
  }

  static submitWork(data: {
    learningItemId: string;
    studentId: string;
    studentName: string;
    studentAvatar?: string;
    textResponse?: string;
    fileName?: string;
    filePath?: string;
  }): Submission {
    const submissions = this.getSubmissions();
    const existingIndex = submissions.findIndex(
      (s) => s.learning_item_id === data.learningItemId && s.student_id === data.studentId
    );

    const submission: Submission = {
      id: existingIndex >= 0 ? submissions[existingIndex].id : `sub-${Date.now()}`,
      learning_item_id: data.learningItemId,
      student_id: data.studentId,
      student_name: data.studentName,
      student_avatar: data.studentAvatar,
      text_response: data.textResponse,
      file_name: data.fileName,
      file_path: data.filePath || (data.fileName ? `/uploads/${data.fileName}` : undefined),
      submitted_at: new Date().toISOString(),
      status: 'submitted',
    };

    if (existingIndex >= 0) {
      submissions[existingIndex] = submission;
    } else {
      submissions.push(submission);
    }

    setStorage(STORAGE_KEYS.SUBMISSIONS, submissions);
    return submission;
  }

  // Assessment Questions & Attempts
  static getQuestions(itemId?: string): AssessmentQuestion[] {
    const questions = getStorage<AssessmentQuestion[]>(STORAGE_KEYS.QUESTIONS, INITIAL_QUESTIONS);
    if (itemId) {
      return questions
        .filter((q) => q.learning_item_id === itemId)
        .sort((a, b) => a.position - b.position);
    }
    return questions;
  }

  static addQuestion(question: Omit<AssessmentQuestion, 'id' | 'position'>): AssessmentQuestion {
    const questions = this.getQuestions();
    const existing = questions.filter((q) => q.learning_item_id === question.learning_item_id);
    const newQ: AssessmentQuestion = {
      ...question,
      id: `q-${Date.now()}`,
      position: existing.length + 1,
    };
    questions.push(newQ);
    setStorage(STORAGE_KEYS.QUESTIONS, questions);
    return newQ;
  }

  static getAttempts(): AssessmentAttempt[] {
    return getStorage<AssessmentAttempt[]>(STORAGE_KEYS.ATTEMPTS, INITIAL_ATTEMPTS);
  }

  static getStudentAttempt(itemId: string, studentId: string): AssessmentAttempt | undefined {
    return this.getAttempts().find(
      (a) => a.learning_item_id === itemId && a.student_id === studentId
    );
  }

  static submitAssessment(data: {
    learningItemId: string;
    courseId: string;
    itemTitle: string;
    student: UserProfile;
    answers: Record<string, string>; // questionId -> selectedOptionId
  }): { attempt: AssessmentAttempt; score: number; maxScore: number } {
    const questions = this.getQuestions(data.learningItemId);
    let totalScore = 0;
    let maxScore = 0;

    questions.forEach((q) => {
      maxScore += q.points;
      const selectedOptionId = data.answers[q.id];
      const correctOption = q.options.find((opt) => opt.is_correct);
      if (selectedOptionId && correctOption && selectedOptionId === correctOption.id) {
        totalScore += q.points;
      }
    });

    const attempt: AssessmentAttempt = {
      id: `att-${Date.now()}`,
      learning_item_id: data.learningItemId,
      student_id: data.student.id,
      student_name: data.student.full_name,
      started_at: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
      submitted_at: new Date().toISOString(),
      score: totalScore,
      max_score: maxScore,
      status: 'completed',
    };

    const attempts = this.getAttempts().filter(
      (a) => !(a.learning_item_id === data.learningItemId && a.student_id === data.student.id)
    );
    attempts.push(attempt);
    setStorage(STORAGE_KEYS.ATTEMPTS, attempts);

    // Save auto-calculated grade
    this.saveGrade({
      courseId: data.courseId,
      learningItemId: data.learningItemId,
      itemTitle: data.itemTitle,
      itemType: 'assessment',
      studentId: data.student.id,
      studentName: data.student.full_name,
      studentEmail: data.student.email,
      attemptId: attempt.id,
      score: totalScore,
      maxScore: maxScore,
      feedback: `Nilai evaluasi otomatis: ${totalScore} dari ${maxScore} poin.`,
      gradedBy: 'system',
    });

    return { attempt, score: totalScore, maxScore };
  }

  // Grades (Gradebook)
  static getGrades(): Grade[] {
    return getStorage<Grade[]>(STORAGE_KEYS.GRADES, INITIAL_GRADES);
  }

  static getCourseGrades(courseId: string): Grade[] {
    return this.getGrades().filter((g) => g.course_id === courseId);
  }

  static getStudentGrades(studentId: string): Grade[] {
    return this.getGrades().filter((g) => g.student_id === studentId);
  }

  static saveGrade(data: {
    courseId: string;
    learningItemId: string;
    itemTitle?: string;
    itemType?: 'material' | 'activity' | 'project' | 'assessment';
    studentId: string;
    studentName?: string;
    studentEmail?: string;
    submissionId?: string;
    attemptId?: string;
    score: number;
    maxScore: number;
    feedback?: string;
    gradedBy?: string;
  }): Grade {
    const grades = this.getGrades();
    const existingIndex = grades.findIndex(
      (g) => g.learning_item_id === data.learningItemId && g.student_id === data.studentId
    );

    const grade: Grade = {
      id: existingIndex >= 0 ? grades[existingIndex].id : `grd-${Date.now()}`,
      course_id: data.courseId,
      learning_item_id: data.learningItemId,
      item_title: data.itemTitle,
      item_type: data.itemType,
      student_id: data.studentId,
      student_name: data.studentName,
      student_email: data.studentEmail,
      submission_id: data.submissionId,
      attempt_id: data.attemptId,
      score: data.score,
      max_score: data.maxScore,
      feedback: data.feedback,
      graded_by: data.gradedBy,
      graded_at: new Date().toISOString(),
    };

    if (existingIndex >= 0) {
      grades[existingIndex] = grade;
    } else {
      grades.push(grade);
    }

    setStorage(STORAGE_KEYS.GRADES, grades);

    // Also update submission status if applicable
    if (data.submissionId) {
      const submissions = this.getSubmissions().map((s) =>
        s.id === data.submissionId ? { ...s, status: 'graded' as const } : s
      );
      setStorage(STORAGE_KEYS.SUBMISSIONS, submissions);
    }

    return grade;
  }

  // Export CSV
  static exportGradesCSV(courseId: string): string {
    const members = this.getCourseMembers(courseId);
    const items = this.getItems(courseId).filter((i) => i.type !== 'material');
    const grades = this.getCourseGrades(courseId);

    const headers = [
      'No',
      'Nama Siswa',
      'Email Siswa',
      ...items.map((i) => `${i.title} (Max ${i.max_score})`),
      'Total Skor',
      'Skor Maksimal',
      'Total Rata-rata',
    ];
    const rows: (string | number)[][] = [headers];

    members.forEach((member, idx) => {
      let totalEarned = 0;
      let totalMax = 0;
      const scores = items.map((item) => {
        const g = grades.find(
          (grade) => grade.learning_item_id === item.id && grade.student_id === member.student_id
        );
        if (g) {
          totalEarned += g.score;
          totalMax += g.max_score;
          return g.score;
        }
        totalMax += item.max_score;
        return 0;
      });

      const avgPercent = totalMax > 0 ? ((totalEarned / totalMax) * 100).toFixed(1) + '%' : '0%';
      rows.push([
        idx + 1,
        member.student_name || '-',
        member.student_email || '-',
        ...scores,
        totalEarned,
        totalMax,
        avgPercent,
      ]);
    });

    return `\uFEFF${buildCsvContent(rows)}`;
  }

  private static getDeletedIds(): string[] {
    return getStorage<string[]>(STORAGE_KEYS.DELETED_IDS, []);
  }

  private static markDeletedIds(ids: string[]): void {
    if (ids.length === 0) return;
    const merged = Array.from(new Set([...this.getDeletedIds(), ...ids]));
    setStorage(STORAGE_KEYS.DELETED_IDS, merged);
  }

  // Merge any newly added catalog courses/sections/items/questions into localStorage
  static ensureCatalogMerged(): void {
    if (typeof window === 'undefined') return;
    const deleted = new Set(this.getDeletedIds());

    const mergeById = <T extends { id: string; course_id?: string }>(
      key: string,
      initial: T[]
    ): T[] => {
      const existing = getStorage<T[] | null>(key, null);
      if (!existing) return initial;
      const existingIds = new Set(existing.map((x) => x.id));
      const missing = initial.filter(
        (x) =>
          !existingIds.has(x.id) &&
          !deleted.has(x.id) &&
          (!x.course_id || !deleted.has(x.course_id))
      );
      if (missing.length > 0) {
        const merged = [...existing, ...missing];
        setStorage(key, merged);
        return merged;
      }
      return existing;
    };

    mergeById(STORAGE_KEYS.COURSES, INITIAL_COURSES);
    mergeById(STORAGE_KEYS.SECTIONS, INITIAL_SECTIONS);
    mergeById(STORAGE_KEYS.ITEMS, INITIAL_ITEMS);
    mergeById(STORAGE_KEYS.QUESTIONS, INITIAL_QUESTIONS);
    mergeById(STORAGE_KEYS.MEMBERS, INITIAL_MEMBERS);
  }

  // Sync Supabase Auth profile ID with demo store records for matching seeded emails
  static syncUserIdentity(profile: UserProfile): void {
    if (typeof window === 'undefined') return;
    this.ensureCatalogMerged();

    const teacherMap: Record<string, string> = {
      'budi@nocturnlearn.id': 'user-teacher-1',
      'dewi@nocturnlearn.id': 'user-teacher-2',
    };
    const studentMap: Record<string, string> = {
      'siti@nocturnlearn.id': 'user-student-1',
      'ahmad@nocturnlearn.id': 'user-student-2',
      'rizky@nocturnlearn.id': 'user-student-3',
    };

    const legacyTeacherId = teacherMap[profile.email];
    if (legacyTeacherId) {
      const courses = this.getCourses().map((c) =>
        c.teacher_id === legacyTeacherId
          ? { ...c, teacher_id: profile.id, teacher_name: profile.full_name }
          : c
      );
      setStorage(STORAGE_KEYS.COURSES, courses);
      return;
    }

    const legacyStudentId = studentMap[profile.email];
    if (legacyStudentId) {
      const members = this.getMembers().map((m) =>
        m.student_id === legacyStudentId
          ? { ...m, student_id: profile.id, student_name: profile.full_name }
          : m
      );
      setStorage(STORAGE_KEYS.MEMBERS, members);

      const subs = this.getSubmissions().map((s) =>
        s.student_id === legacyStudentId
          ? { ...s, student_id: profile.id, student_name: profile.full_name }
          : s
      );
      setStorage(STORAGE_KEYS.SUBMISSIONS, subs);

      const attempts = this.getAttempts().map((a) =>
        a.student_id === legacyStudentId
          ? { ...a, student_id: profile.id, student_name: profile.full_name }
          : a
      );
      setStorage(STORAGE_KEYS.ATTEMPTS, attempts);

      const grades = this.getGrades().map((g) =>
        g.student_id === legacyStudentId
          ? { ...g, student_id: profile.id, student_name: profile.full_name }
          : g
      );
      setStorage(STORAGE_KEYS.GRADES, grades);

      const reads = this.getReads().map((r) =>
        r.student_id === legacyStudentId ? { ...r, student_id: profile.id } : r
      );
      setStorage(STORAGE_KEYS.READS, reads);

      const activityLogs = this.getActivityLogs().map((a) =>
        a.student_id === legacyStudentId ? { ...a, student_id: profile.id } : a
      );
      setStorage(STORAGE_KEYS.ACTIVITY_LOGS, activityLogs);

      const materialActivities = this.getMaterialActivities().map((m) =>
        m.student_id === legacyStudentId ? { ...m, student_id: profile.id } : m
      );
      setStorage(STORAGE_KEYS.MATERIAL_ACTIVITIES, materialActivities);
    }
  }

  // Reset to initial mock data (for quick reset in testing)
  static resetToDemoData(): void {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    window.localStorage.removeItem(STORAGE_KEYS.PROFILES);
    window.localStorage.removeItem(STORAGE_KEYS.COURSES);
    window.localStorage.removeItem(STORAGE_KEYS.MEMBERS);
    window.localStorage.removeItem(STORAGE_KEYS.SECTIONS);
    window.localStorage.removeItem(STORAGE_KEYS.ITEMS);
    window.localStorage.removeItem(STORAGE_KEYS.QUESTIONS);
    window.localStorage.removeItem(STORAGE_KEYS.SUBMISSIONS);
    window.localStorage.removeItem(STORAGE_KEYS.ATTEMPTS);
    window.localStorage.removeItem(STORAGE_KEYS.GRADES);
    window.localStorage.removeItem(STORAGE_KEYS.READS);
    window.localStorage.removeItem(STORAGE_KEYS.ACTIVITY_LOGS);
    window.localStorage.removeItem(STORAGE_KEYS.MATERIAL_ACTIVITIES);
    window.localStorage.removeItem(STORAGE_KEYS.BONUS_CONFIG);
    window.localStorage.removeItem(STORAGE_KEYS.DELETED_IDS);
  }
}
