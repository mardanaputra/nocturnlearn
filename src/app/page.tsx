'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useAuth } from '@/lib/context/auth-context';
import { LMSStore } from '@/lib/store/lms-store';
import { Course, LearningItem, Submission } from '@/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog } from '@/components/ui/dialog';
import { Input, Textarea } from '@/components/ui/input';
import {
  BookOpen,
  Users,
  CheckSquare,
  Clock,
  Plus,
  ArrowRight,
  Sparkles,
  ClipboardList,
  Award,
  KeyRound,
  FileCheck,
} from 'lucide-react';

export default function DashboardPage() {
  const { user, role } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [items, setItems] = useState<LearningItem[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  // Modals state
  const [isCreateCourseOpen, setIsCreateCourseOpen] = useState(false);
  const [isJoinCourseOpen, setIsJoinCourseOpen] = useState(false);
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseDesc, setNewCourseDesc] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [joinMessage, setJoinMessage] = useState<{ text: string; error?: boolean } | null>(null);

  const loadData = () => {
    if (role === 'teacher') {
      setCourses(LMSStore.getTeacherCourses(user.id));
    } else if (role === 'student') {
      setCourses(LMSStore.getStudentEnrolledCourses(user.id));
    } else {
      setCourses(LMSStore.getCourses());
    }
    setItems(LMSStore.getItems());
    setSubmissions(LMSStore.getSubmissions());
  };

  useEffect(() => {
    loadData();
  }, [user.id, role]);

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseTitle.trim()) return;

    LMSStore.createCourse({
      title: newCourseTitle.trim(),
      description: newCourseDesc.trim(),
      teacherId: user.id,
      teacherName: user.full_name,
    });

    setNewCourseTitle('');
    setNewCourseDesc('');
    setIsCreateCourseOpen(false);
    loadData();
  };

  const handleJoinCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;

    const result = LMSStore.joinCourseByCode(user, joinCode.trim());
    if (result.success) {
      setJoinMessage({ text: result.message });
      setTimeout(() => {
        setIsJoinCourseOpen(false);
        setJoinCode('');
        setJoinMessage(null);
        loadData();
      }, 1000);
    } else {
      setJoinMessage({ text: result.message, error: true });
    }
  };

  // Pending submissions needing grading for teacher
  const pendingSubmissions = submissions.filter((s) => s.status === 'submitted');

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-in fade-in duration-200">
        {/* Welcome Hero Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-neutral-900 text-white p-6 sm:p-8 border border-neutral-800 shadow-lg">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/10 text-white text-xs font-mono">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Selamat Datang di NocturnLearn</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Halo, {user.full_name}
              </h1>
              <p className="text-sm text-neutral-300 max-w-xl leading-relaxed">
                {role === 'teacher'
                  ? 'Kelola materi pembelajaran, bagikan aktivitas & evaluasi, dan rekap penilaian peserta kelas Anda secara terstruktur.'
                  : role === 'student'
                  ? 'Pantau materi aktif, kumpulkan tugas dan project, serta ikuti evaluasi terjadwal dalam satu tempat.'
                  : 'Pantau operasional platform, kelola peran pengguna, dan tinjau seluruh kelas aktif.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {role === 'teacher' && (
                <Button
                  onClick={() => setIsCreateCourseOpen(true)}
                  className="bg-white text-black hover:bg-neutral-200"
                >
                  <Plus className="w-4 h-4 mr-1.5" />
                  Buat Kelas Baru
                </Button>
              )}

              {role === 'student' && (
                <Button
                  onClick={() => setIsJoinCourseOpen(true)}
                  className="bg-white text-black hover:bg-neutral-200"
                >
                  <KeyRound className="w-4 h-4 mr-1.5" />
                  Gabung Kode Kelas
                </Button>
              )}

              {role === 'admin' && (
                <Link href="/admin/users">
                  <Button className="bg-white text-black hover:bg-neutral-200">
                    <Users className="w-4 h-4 mr-1.5" />
                    Kelola Pengguna
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* Decorative geometric bat silhouette in background */}
          <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 opacity-10 pointer-events-none text-white">
            <svg width="340" height="226" viewBox="0 0 706 469" fill="currentColor">
              <path d="M260.5,512.0 L261.0,511.5 L261.5,511.0 L262.5,511.0 L263.0,510.5 L263.5,510.0 L264.0,509.5 L264.5,509.0 L265.0,508.5 L265.5,508.0 L266.0,507.5 L266.5,507.0 L267.0,506.5 L267.5,506.0 L268.0,505.5 L268.5,505.0 L269.5,505.0 L270.0,504.5 L270.5,504.0 L271.0,503.5 L271.5,503.0 L272.0,502.5 L272.5,502.0 L273.0,501.5 L273.5,501.0 L274.0,500.5 L274.5,500.0 L275.0,499.5 L275.5,499.0 L276.5,499.0 L277.0,498.5 L277.5,498.0 L278.0,497.5 L278.5,497.0 L279.0,496.5 L279.5,496.0 L280.0,495.5 L280.5,495.0 L281.0,494.5 L281.5,494.0 L282.0,493.5 L282.5,493.0 L283.0,492.5 L283.5,492.0 L284.0,491.5 L284.5,491.0 L285.0,490.5 L285.5,490.0 L286.0,489.5 L286.5,489.0 L287.5,489.0 L288.0,488.5 L288.5,488.0 L289.0,487.5 L289.0,486.5 L289.5,486.0 L290.0,485.5 L290.5,485.0 L291.5,485.0 L292.0,484.5 L292.0,483.5 L292.5,483.0 L293.0,482.5 L293.5,482.0 L294.5,482.0 L295.0,481.5 L295.5,481.0 L296.0,480.5 L296.5,480.0 L297.0,479.5 L297.5,479.0 L298.0,478.5 L298.5,478.0 L299.0,477.5 L299.5,477.0 L300.0,476.5 L300.5,476.0 L301.0,475.5 L301.5,475.0 L302.0,474.5 L302.5,474.0 L303.0,473.5 L303.5,473.0 L304.0,472.5 L304.0,471.5 L304.5,471.0 L305.0,470.5 L305.5,470.0 L306.0,469.5 L306.5,469.0 L307.0,468.5 L307.5,468.0 L308.0,467.5 L308.5,467.0 L309.0,466.5 L309.5,466.0 L310.0,465.5 L310.5,465.0 L311.0,464.5 L311.5,464.0 L312.0,463.5 L312.5,463.0 L313.0,462.5 L313.5,462.0 L314.0,461.5 L314.5,461.0 L315.0,460.5 L315.0,459.5 L315.5,459.0 L316.0,458.5 L316.5,458.0 L317.0,457.5 L317.5,457.0 L318.0,456.5 L318.5,456.0 L319.0,455.5 L319.5,455.0 L320.0,454.5 L320.5,454.0 L321.0,453.5 L321.5,453.0 L322.0,452.5 L322.0,451.5 L322.5,451.0 L323.0,450.5 L323.5,450.0 L324.0,449.5 L324.5,449.0 L325.0,448.5 L325.5,448.0 L326.0,447.5 L326.5,447.0 L327.0,446.5 L327.5,446.0 L328.0,445.5 L328.5,445.0 L329.0,444.5 L329.0,443.5 L329.5,443.0 L330.0,442.5 L330.5,442.0 L331.0,441.5 L331.5,441.0 L332.0,440.5 L332.5,440.0 L333.0,439.5 L333.5,439.0 L334.0,438.5 L334.0,437.5 L334.5,437.0 L335.0,436.5 L335.5,436.0 L336.0,435.5 L336.5,435.0 L337.0,434.5 L337.5,434.0 L338.0,433.5 L338.5,433.0 L339.0,432.5 L339.5,432.0 L340.0,431.5 L340.0,430.5 L340.5,430.0 L341.0,429.5 L341.5,429.0 L342.0,428.5 L342.5,428.0 L343.0,427.5 L343.5,427.0 L344.0,426.5 L344.5,426.0 L345.0,425.5 L345.0,424.5 L345.5,424.0 L346.0,423.5 L346.5,423.0 L347.0,422.5 L347.5,422.0 L348.0,421.5 L348.5,421.0 L349.0,420.5 L349.0,419.5 L349.5,419.0 L350.0,418.5 L350.5,418.0 L351.0,417.5 L351.5,417.0 L352.0,416.5 L352.5,416.0 L353.5,416.0 L354.0,416.5 L354.5,417.0 L355.0,417.5 L355.5,418.0 L356.0,418.5 L356.5,419.0 L357.0,419.5 L357.0,420.5 L357.5,421.0 L358.0,421.5 L358.5,422.0 L359.0,422.5 L359.5,423.0 L360.0,423.5 L360.5,424.0 L361.0,424.5 L361.0,425.5 L361.5,426.0 L362.0,426.5 L362.5,427.0 L363.0,427.5 L363.5,428.0 L364.0,428.5 L364.5,429.0 L365.0,429.5 L365.5,430.0 L366.0,430.5 L366.5,431.0 L367.0,431.5 L367.0,432.5 L367.5,433.0 L368.0,433.5 L368.5,434.0 L369.0,434.5 L369.5,435.0 L370.0,435.5 L370.5,436.0 L371.0,436.5 L371.5,437.0 L372.0,437.5 L372.5,438.0 L373.0,438.5 L373.0,439.5 L373.5,440.0 L374.0,440.5 L374.5,441.0 L375.0,441.5 L375.5,442.0 L376.0,442.5 L376.5,443.0 L377.0,443.5 L377.5,444.0 L378.0,444.5 L378.5,445.0 L379.0,445.5 L379.0,446.5 L379.5,447.0 L380.0,447.5 L380.5,448.0 L381.0,448.5 L381.5,449.0 L382.0,449.5 L382.5,450.0 L383.0,450.5 L383.5,451.0 L384.0,451.5 L384.0,452.5 L384.5,453.0 L385.0,453.5 L385.5,454.0 L386.0,454.5 L386.5,455.0 L387.0,455.5 L387.5,456.0 L388.0,456.5 L388.5,457.0 L389.0,457.5 L389.5,458.0 L390.0,458.5 L390.5,459.0 L391.0,459.5 L391.5,460.0 L392.0,460.5 L392.0,461.5 L392.5,462.0 L393.0,462.5 L393.5,463.0 L394.0,463.5 L394.5,464.0 L395.0,464.5 L395.5,465.0 L396.0,465.5 L396.5,466.0 L397.0,466.5 L397.5,467.0 L398.0,467.5 L398.5,468.0 L399.0,468.5 L399.5,469.0 L400.0,469.5 L400.5,470.0 L401.0,470.5 L401.5,471.0 L402.0,471.5 L402.0,472.5 L402.5,473.0 L403.0,473.5 L403.5,474.0 L404.5,474.0 L405.0,474.5 L405.5,475.0 L406.0,475.5 L406.0,476.5 L406.5,477.0 L407.0,477.5 L407.5,478.0 L408.5,478.0 L409.0,478.5 L409.0,479.5 L409.5,480.0 L410.0,480.5 L410.5,481.0 L411.0,481.5 L411.5,482.0 L412.5,482.0 L413.0,482.5 L413.0,483.5 L413.5,484.0 L414.0,484.5 L414.5,485.0 L415.5,485.0 L416.0,485.5 L416.5,486.0 L417.0,486.5 L417.5,487.0 L418.0,487.5 L418.5,488.0 L419.0,488.5 L419.5,489.0 L420.0,489.5 L420.5,490.0 L421.0,490.5 L421.5,491.0 L422.0,491.5 L422.5,492.0 L423.0,492.5 L423.5,493.0 L424.0,493.5 L424.5,494.0 L425.0,494.5 L425.5,495.0 L426.0,495.5 L426.5,496.0 L427.0,496.5 L427.5,497.0 L428.0,497.5 L428.5,498.0 L429.0,498.5 L429.5,499.0 L430.5,499.0 L431.0,499.5 L431.5,500.0 L432.0,500.5 L432.5,501.0 L433.0,501.5 L433.5,502.0 L434.0,502.5 L434.5,503.0 L435.0,503.5 L435.5,504.0 L436.0,504.5 L436.5,505.0 L437.5,505.0 L438.0,505.5 L438.5,506.0 L439.0,506.5 L439.5,507.0 L440.0,507.5 L440.5,508.0 L441.0,508.5 L441.5,509.0 L442.0,509.5 L442.5,510.0 L443.5,510.0 L444.0,510.5 L444.5,511.0 L445.0,511.5 L445.5,512.0 L446.0,511.5 L446.0,510.5 L445.5,510.0 L445.0,509.5 L445.0,508.5 L445.0,507.5 L444.5,507.0 L444.0,506.5 L443.5,506.0 L443.0,505.5 L443.0,504.5 L442.5,504.0 L442.0,503.5 L442.0,502.5 L441.5,502.0 L441.0,501.5 L441.0,500.5 L441.0,499.5 L440.5,499.0 L440.0,498.5 L440.0,497.5 L439.5,497.0 L439.0,496.5 L438.5,496.0 L438.0,495.5 L438.0,494.5 L438.0,493.5 L437.5,493.0 L437.0,492.5 L437.0,491.5 L436.5,491.0 L436.0,490.5 L436.0,489.5 L435.5,489.0 L435.0,488.5 L435.0,487.5 L434.5,487.0 L434.0,486.5 L434.0,485.5 L434.0,484.5 L433.5,484.0 L433.0,483.5 L433.0,482.5 L432.5,482.0 L432.0,481.5 L432.0,480.5 L431.5,480.0 L431.0,479.5 L431.0,478.5 L430.5,478.0 L430.0,477.5 L430.0,476.5 L430.0,475.5 L429.5,475.0 L429.0,474.5 L429.0,473.5 L428.5,473.0 L428.0,472.5 L428.0,471.5 L427.5,471.0 L427.0,470.5 L427.0,469.5 L426.5,469.0 L426.0,468.5 L426.0,467.5 L426.0,466.5 L425.5,466.0 L425.0,465.5 L425.0,464.5 L424.5,464.0 L424.0,463.5 L424.0,462.5 L424.0,461.5 L423.5,461.0 L423.0,460.5 L423.0,459.5 L423.0,458.5 L422.5,458.0 L422.0,457.5 L422.0,456.5 L421.5,456.0 L421.0,455.5 L421.0,454.5 L421.0,453.5 L420.5,453.0 L420.0,452.5 L420.0,451.5 L419.5,451.0 L419.0,450.5 L419.0,449.5 L419.0,448.5 L419.0,447.5 L418.5,447.0 L418.0,446.5 L418.0,445.5 L417.5,445.0 L417.0,444.5 L417.0,443.5 L417.0,442.5 L416.5,442.0 L416.0,441.5 L416.0,440.5 L416.0,439.5 L415.5,439.0 L415.0,438.5 L415.0,437.5 L415.0,436.5 L415.0,435.5 L414.5,435.0 L414.0,434.5 L414.0,433.5 L414.0,432.5 L413.5,432.0 L413.0,431.5 L413.0,430.5 L413.0,429.5 L412.5,429.0 L412.0,428.5 L412.0,427.5 L412.0,426.5 L412.0,425.5 L411.5,425.0 L411.0,424.5 L411.0,423.5 L411.0,422.5 L411.0,421.5 L411.0,420.5 L410.5,420.0 L410.0,419.5 L410.0,418.5 L410.0,417.5 L410.0,416.5 L410.0,415.5 L409.5,415.0 L409.0,414.5 L409.0,413.5 L409.0,412.5 L409.0,411.5 L409.0,410.5 L409.0,409.5 L409.0,408.5 L409.0,407.5 L408.5,407.0 L408.0,406.5 L408.0,405.5 L408.0,404.5 L408.0,403.5 L408.5,403.0 L409.0,402.5 L409.0,401.5 L409.0,400.5 L409.0,399.5 L409.0,398.5 L409.0,397.5 L409.0,396.5 L409.5,396.0 L410.0,395.5 L410.0,394.5 L410.0,393.5 L410.5,393.0 L411.0,392.5 L411.0,391.5 L411.0,390.5 L411.5,390.0 L412.0,389.5 L412.0,388.5 L412.0,387.5 L412.5,387.0 L413.0,386.5 L413.0,385.5 L413.5,385.0 L414.0,384.5 L414.0,383.5 L414.5,383.0 L415.0,382.5 L415.0,381.5 L415.5,381.0 L416.0,380.5 L416.0,379.5 L416.5,379.0 L417.0,378.5 L417.5,378.0 L418.0,377.5 L418.5,377.0 L419.0,376.5 L419.0,375.5 L419.5,375.0 L420.0,374.5 L420.5,374.0 L421.0,373.5 L421.5,373.0 L422.0,372.5 L422.5,372.0 L423.0,371.5 L423.0,370.5 L423.5,370.0 L424.0,369.5 L424.5,369.0 L425.0,368.5 L425.5,368.0 L426.0,367.5 L426.5,367.0 L427.0,366.5 L427.5,366.0 L428.0,365.5 L428.5,365.0 L429.0,364.5 L429.5,364.0 L430.0,363.5 L430.5,363.0 L431.5,363.0 L432.0,362.5 L432.5,362.0 L433.0,361.5 L433.5,361.0 L434.0,360.5 L434.5,360.0 L435.5,360.0 L436.0,359.5 L436.5,359.0 L437.0,358.5 L437.5,358.0 L438.5,358.0 L439.0,357.5 L439.5,357.0 L440.5,357.0 L441.0,356.5 L441.5,356.0 L442.0,355.5 L442.5,355.0 L443.5,355.0 L444.0,354.5 L444.5,354.0 L445.5,354.0 L446.0,353.5 L446.5,353.0 L447.5,353.0 L448.0,352.5 L448.5,352.0 L449.0,351.5 L449.5,351.0 L450.0,350.5 L449.5,350.0 L448.5,350.0 L448.0,350.5 L447.5,351.0 L446.5,351.0 L445.5,351.0 L445.0,351.5 L444.5,352.0 L443.5,352.0 L443.0,352.5 L442.5,353.0 L441.5,353.0 L440.5,353.0 L439.5,353.0 L438.5,353.0 L438.0,353.5 L437.5,354.0 L436.5,354.0 L435.5,354.0 L434.5,354.0 L433.5,354.0 L433.0,354.5 L432.5,355.0 L431.5,355.0 L430.5,355.0 L429.5,355.0 L428.5,355.0 L427.5,355.0 L426.5,355.0 L425.5,355.0 L424.5,355.0 L423.5,355.0 L422.5,355.0 L421.5,355.0 L420.5,355.0 L419.5,355.0 L418.5,355.0 L417.5,355.0 L416.5,355.0 L416.0,354.5 L415.5,354.0 L414.5,354.0 L413.5,354.0 L412.5,354.0 L411.5,354.0 L411.0,353.5 L410.5,353.0 L409.5,353.0 L408.5,353.0 L407.5,353.0 L406.5,353.0 L406.0,352.5 L405.5,352.0 L404.5,352.0 L404.0,351.5 L403.5,351.0 L402.5,351.0 L401.5,351.0 L401.0,350.5 L400.5,350.0 L399.5,350.0 L399.0,349.5 L398.5,349.0 L397.5,349.0 L397.0,348.5 L396.5,348.0 L395.5,348.0 L395.0,347.5 L394.5,347.0 L394.0,346.5 L393.5,346.0 L392.5,346.0 L392.0,345.5 L391.5,345.0 L391.0,344.5 L390.5,344.0 L389.5,344.0 L389.0,343.5 L388.5,343.0 L388.0,342.5 L387.5,342.0 L387.0,341.5 L386.5,341.0 L386.0,340.5 L385.5,340.0 L385.0,339.5 L384.5,339.0 L384.0,338.5 L383.5,338.0 L383.0,337.5 L382.5,337.0 L382.0,336.5 L381.5,336.0 L381.0,335.5 L381.0,334.5 L380.5,334.0 L380.0,333.5 L379.5,333.0 L379.0,332.5 L378.5,332.0 L378.0,331.5 L378.0,330.5 L377.5,330.0 L377.0,329.5 L376.5,329.0 L376.0,328.5 L375.5,328.0 L375.0,327.5 L375.0,326.5 L374.5,326.0 L374.0,325.5 L374.0,324.5 L373.5,324.0 L373.0,323.5 L372.5,323.0 L372.0,322.5 L372.0,321.5 L371.5,321.0 L371.0,320.5 L371.0,319.5 L370.5,319.0 L370.0,318.5 L370.0,317.5 L369.5,317.0 L369.0,316.5 L368.5,316.0 L368.0,315.5 L368.0,314.5 L368.0,313.5 L367.5,313.0 L367.0,312.5 L367.0,311.5 L366.5,311.0 L366.0,310.5 L366.0,309.5 L365.5,309.0 L365.0,308.5 L365.0,307.5 L364.5,307.0 L364.0,306.5 L364.0,305.5 L364.0,304.5 L363.5,304.0 L363.0,303.5 L363.0,302.5 L363.0,301.5 L362.5,301.0 L362.0,300.5 L362.0,299.5 L361.5,299.0 L361.0,298.5 L361.0,297.5 L361.0,296.5 L360.5,296.0 L360.0,295.5 L360.0,294.5 L360.0,293.5 L359.5,293.0 L359.0,292.5 L359.0,291.5 L359.0,290.5 L358.5,290.0 L358.0,289.5 L358.0,288.5 L358.0,287.5 L357.5,287.0 L357.0,286.5 L357.0,285.5 L357.0,284.5 L356.5,284.0 L356.0,283.5 L356.0,282.5 L356.0,281.5 L356.0,280.5 L356.0,279.5 L355.5,279.0 L355.0,278.5 L355.0,277.5 L355.0,276.5 L354.5,276.0 L354.0,275.5 L354.0,274.5 L354.0,273.5 L354.0,272.5 L353.5,272.0 L353.0,272.5 L352.5,273.0 L352.0,273.5 L352.0,274.5 L352.0,275.5 L351.5,276.0 L351.0,276.5 L351.0,277.5 L351.0,278.5 L351.0,279.5 L350.5,280.0 L350.0,280.5 L350.0,281.5 L350.0,282.5 L350.0,283.5 L349.5,284.0 L349.0,284.5 L349.0,285.5 L349.0,286.5 L348.5,287.0 L348.0,287.5 L348.0,288.5 L348.0,289.5 L347.5,290.0 L347.0,290.5 L347.0,291.5 L347.0,292.5 L346.5,293.0 L346.0,293.5 L346.0,294.5 L346.0,295.5 L346.0,296.5 L345.5,297.0 L345.0,297.5 L345.0,298.5 L344.5,299.0 L344.0,299.5 L344.0,300.5 L344.0,301.5 L343.5,302.0 L343.0,302.5 L343.0,303.5 L342.5,304.0 L342.0,304.5 L342.0,305.5 L342.0,306.5 L341.5,307.0 L341.0,307.5 L341.0,308.5 L340.5,309.0 L340.0,309.5 L340.0,310.5 L339.5,311.0 L339.0,311.5 L339.0,312.5 L339.0,313.5 L338.5,314.0 L338.0,314.5 L338.0,315.5 L337.5,316.0 L337.0,316.5 L336.5,317.0 L336.0,317.5 L336.0,318.5 L335.5,319.0 L335.0,319.5 L335.0,320.5 L334.5,321.0 L334.0,321.5 L334.0,322.5 L333.5,323.0 L333.0,323.5 L332.5,324.0 L332.0,324.5 L332.0,325.5 L331.5,326.0 L331.0,326.5 L331.0,327.5 L330.5,328.0 L330.0,328.5 L329.5,329.0 L329.0,329.5 L329.0,330.5 L328.5,331.0 L328.0,331.5 L327.5,332.0 L327.0,332.5 L326.5,333.0 L326.0,333.5 L326.0,334.5 L325.5,335.0 L325.0,335.5 L324.5,336.0 L324.0,336.5 L323.5,337.0 L323.0,337.5 L322.5,338.0 L322.0,338.5 L321.5,339.0 L321.0,339.5 L320.5,340.0 L320.0,340.5 L319.5,341.0 L319.0,341.5 L318.5,342.0 L318.0,342.5 L317.5,343.0 L317.0,343.5 L316.5,344.0 L316.0,344.5 L315.5,345.0 L314.5,345.0 L314.0,345.5 L313.5,346.0 L312.5,346.0 L312.0,346.5 L311.5,347.0 L311.0,347.5 L310.5,348.0 L309.5,348.0 L309.0,348.5 L308.5,349.0 L307.5,349.0 L307.0,349.5 L306.5,350.0 L305.5,350.0 L305.0,350.5 L304.5,351.0 L303.5,351.0 L302.5,351.0 L302.0,351.5 L301.5,352.0 L300.5,352.0 L300.0,352.5 L299.5,353.0 L298.5,353.0 L297.5,353.0 L296.5,353.0 L296.0,353.5 L295.5,354.0 L294.5,354.0 L293.5,354.0 L292.5,354.0 L291.5,354.0 L291.0,354.5 L290.5,355.0 L289.5,355.0 L288.5,355.0 L287.5,355.0 L286.5,355.0 L285.5,355.0 L284.5,355.0 L283.5,355.0 L282.5,355.0 L281.5,355.0 L280.5,355.0 L279.5,355.0 L278.5,355.0 L277.5,355.0 L276.5,355.0 L275.5,355.0 L274.5,355.0 L273.5,355.0 L273.0,354.5 L272.5,354.0 L271.5,354.0 L270.5,354.0 L269.5,354.0 L268.5,354.0 L268.0,353.5 L267.5,353.0 L266.5,353.0 L265.5,353.0 L264.5,353.0 L264.0,352.5 L263.5,352.0 L262.5,352.0 L261.5,352.0 L261.0,351.5 L260.5,351.0 L259.5,351.0 L258.5,351.0 L258.0,350.5 L257.5,350.0 L256.5,350.0 L256.0,350.5 L256.5,351.0 L257.0,351.5 L257.5,352.0 L258.5,352.0 L259.0,352.5 L259.5,353.0 L260.0,353.5 L260.5,354.0 L261.5,354.0 L262.0,354.5 L262.5,355.0 L263.5,355.0 L264.0,355.5 L264.5,356.0 L265.5,356.0 L266.0,356.5 L266.5,357.0 L267.0,357.5 L267.5,358.0 L268.5,358.0 L269.0,358.5 L269.5,359.0 L270.0,359.5 L270.5,360.0 L271.5,360.0 L272.0,360.5 L272.5,361.0 L273.0,361.5 L273.5,362.0 L274.0,362.5 L274.5,363.0 L275.5,363.0 L276.0,363.5 L276.5,364.0 L277.0,364.5 L277.5,365.0 L278.0,365.5 L278.5,366.0 L279.0,366.5 L279.5,367.0 L280.0,367.5 L280.5,368.0 L281.0,368.5 L281.5,369.0 L282.0,369.5 L282.5,370.0 L283.0,370.5 L283.5,371.0 L284.0,371.5 L284.5,372.0 L285.0,372.5 L285.0,373.5 L285.5,374.0 L286.0,374.5 L286.5,375.0 L287.0,375.5 L287.5,376.0 L288.0,376.5 L288.0,377.5 L288.5,378.0 L289.0,378.5 L289.5,379.0 L290.0,379.5 L290.0,380.5 L290.5,381.0 L291.0,381.5 L291.0,382.5 L291.5,383.0 L292.0,383.5 L292.0,384.5 L292.5,385.0 L293.0,385.5 L293.0,386.5 L293.5,387.0 L294.0,387.5 L294.0,388.5 L294.5,389.0 L295.0,389.5 L295.0,390.5 L295.0,391.5 L295.0,392.5 L295.5,393.0 L296.0,393.5 L296.0,394.5 L296.0,395.5 L296.5,396.0 L297.0,396.5 L297.0,397.5 L297.0,398.5 L297.0,399.5 L297.0,400.5 L297.5,401.0 L298.0,401.5 L298.0,402.5 L298.0,403.5 L298.0,404.5 L298.0,405.5 L298.0,406.5 L298.0,407.5 L298.0,408.5 L297.5,409.0 L297.0,409.5 L297.0,410.5 L297.0,411.5 L297.0,412.5 L297.0,413.5 L297.0,414.5 L297.0,415.5 L296.5,416.0 L296.0,416.5 L296.0,417.5 L296.0,418.5 L296.0,419.5 L295.5,420.0 L295.0,420.5 L295.0,421.5 L295.0,422.5 L295.0,423.5 L295.0,424.5 L294.5,425.0 L294.0,425.5 L294.0,426.5 L294.0,427.5 L294.0,428.5 L294.0,429.5 L293.5,430.0 L293.0,430.5 L293.0,431.5 L293.0,432.5 L292.5,433.0 L292.0,433.5 L292.0,434.5 L292.0,435.5 L291.5,436.0 L291.0,436.5 L291.0,437.5 L291.0,438.5 L291.0,439.5 L290.5,440.0 L290.0,440.5 L290.0,441.5 L290.0,442.5 L289.5,443.0 L289.0,443.5 L289.0,444.5 L288.5,445.0 L288.0,445.5 L288.0,446.5 L288.0,447.5 L287.5,448.0 L287.0,448.5 L287.0,449.5 L287.0,450.5 L286.5,451.0 L286.0,451.5 L286.0,452.5 L286.0,453.5 L285.5,454.0 L285.0,454.5 L285.0,455.5 L284.5,456.0 L284.0,456.5 L284.0,457.5 L284.0,458.5 L283.5,459.0 L283.0,459.5 L283.0,460.5 L283.0,461.5 L282.5,462.0 L282.0,462.5 L282.0,463.5 L281.5,464.0 L281.0,464.5 L281.0,465.5 L280.5,466.0 L280.0,466.5 L280.0,467.5 L280.0,468.5 L279.5,469.0 L279.0,469.5 L279.0,470.5 L279.0,471.5 L278.5,472.0 L278.0,472.5 L277.5,473.0 L277.0,473.5 L277.0,474.5 L277.0,475.5 L276.5,476.0 L276.0,476.5 L276.0,477.5 L276.0,478.5 L275.5,479.0 L275.0,479.5 L274.5,480.0 L274.0,480.5 L274.0,481.5 L273.5,482.0 L273.0,482.5 L273.0,483.5 L273.0,484.5 L272.5,485.0 L272.0,485.5 L272.0,486.5 L271.5,487.0 L271.0,487.5 L271.0,488.5 L270.5,489.0 L270.0,489.5 L270.0,490.5 L269.5,491.0 L269.0,491.5 L269.0,492.5 L269.0,493.5 L268.5,494.0 L268.0,494.5 L268.0,495.5 L267.5,496.0 L267.0,496.5 L267.0,497.5 L266.5,498.0 L266.0,498.5 L266.0,499.5 L265.5,500.0 L265.0,500.5 L265.0,501.5 L264.5,502.0 L264.0,502.5 L264.0,503.5 L263.5,504.0 L263.0,504.5 L263.0,505.5 L262.5,506.0 L262.0,506.5 L262.0,507.5 L261.5,508.0 L261.0,508.5 L261.0,509.5 L260.5,510.0 L260.0,510.5 L260.0,511.5 L260.5,512.0 Z" fillRule="evenodd" />
            </svg>
          </div>
        </div>

        {/* Quick Metrics Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
                {role === 'teacher' ? 'Kelas Diajar' : role === 'student' ? 'Kelas Diikuti' : 'Total Kelas'}
              </span>
              <BookOpen className="w-4 h-4 text-neutral-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-bold tracking-tight">{courses.length}</span>
              <span className="text-xs text-neutral-400">Aktif</span>
            </div>
          </Card>

          <Card className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
                {role === 'teacher' ? 'Perlu Dinilai' : 'Tugas & Project'}
              </span>
              <ClipboardList className="w-4 h-4 text-neutral-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-bold tracking-tight">
                {role === 'teacher'
                  ? pendingSubmissions.length
                  : items.filter((i) => i.type === 'activity' || i.type === 'project').length}
              </span>
              <span className="text-xs text-neutral-400">Item</span>
            </div>
          </Card>

          <Card className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
                Evaluasi Kuis
              </span>
              <CheckSquare className="w-4 h-4 text-neutral-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-bold tracking-tight">
                {items.filter((i) => i.type === 'assessment').length}
              </span>
              <span className="text-xs text-neutral-400">Tersedia</span>
            </div>
          </Card>

          <Card className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
                {role === 'teacher' ? 'Buku Nilai' : 'Nilai Saya'}
              </span>
              <Award className="w-4 h-4 text-neutral-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-bold tracking-tight">
                {LMSStore.getGrades().length}
              </span>
              <span className="text-xs text-neutral-400">Terekam</span>
            </div>
          </Card>
        </div>

        {/* Main Courses Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
                {role === 'teacher' ? 'Kelas yang Anda Kelola' : role === 'student' ? 'Kelas yang Anda Ikuti' : 'Daftar Seluruh Kelas'}
              </h2>
              <p className="text-xs text-neutral-500">
                Pilih kelas untuk melihat materi, aktivitas, dan evaluasi.
              </p>
            </div>
            <Link
              href="/courses"
              className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white inline-flex items-center gap-1"
            >
              Lihat Semua <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {courses.length === 0 ? (
            <Card className="p-8 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-400">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold">Belum Ada Kelas</h3>
              <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                {role === 'teacher'
                  ? 'Anda belum membuat kelas pembelajaran. Klik tombol di bawah untuk membuat kelas pertama.'
                  : 'Anda belum terdaftar pada kelas mana pun. Gunakan kode kelas dari pengajar Anda.'}
              </p>
              {role === 'teacher' ? (
                <Button size="sm" onClick={() => setIsCreateCourseOpen(true)}>
                  Buat Kelas Sekarang
                </Button>
              ) : (
                <Button size="sm" onClick={() => setIsJoinCourseOpen(true)}>
                  Gabung dengan Kode
                </Button>
              )}
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {courses.map((course) => {
                const members = LMSStore.getCourseMembers(course.id);
                const courseItems = LMSStore.getItems(course.id);

                return (
                  <Card key={course.id} hoverable className="flex flex-col justify-between group">
                    <CardHeader>
                      <div className="flex items-center justify-between mb-1.5">
                        <Badge variant="outline" size="sm" className="font-mono text-[10px]">
                          {course.code}
                        </Badge>
                        <Badge
                          variant={course.status === 'published' ? 'success' : 'secondary'}
                          size="sm"
                        >
                          {course.status === 'published' ? 'Dipublikasi' : course.status}
                        </Badge>
                      </div>
                      <CardTitle className="group-hover:text-black dark:group-hover:text-white transition-colors">
                        {course.title}
                      </CardTitle>
                      <CardDescription className="line-clamp-2">
                        {course.description || 'Tidak ada deskripsi'}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="py-2 text-xs text-neutral-500 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-neutral-400" />
                          <span>{members.length} Siswa</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          <ClipboardList className="w-3.5 h-3.5 text-neutral-400" />
                          <span>{courseItems.length} Konten</span>
                        </span>
                      </div>
                      <div className="text-[11px] text-neutral-400 pt-1 border-t border-neutral-100 dark:border-neutral-800">
                        Pengajar: <span className="font-medium text-neutral-600 dark:text-neutral-300">{course.teacher_name}</span>
                      </div>
                    </CardContent>

                    <CardFooter>
                      <Link href={`/courses/${course.id}`} className="w-full">
                        <Button variant="outline" size="sm" className="w-full group-hover:bg-neutral-900 group-hover:text-white dark:group-hover:bg-neutral-100 dark:group-hover:text-neutral-900 transition-colors">
                          Buka Kelas
                          <ArrowRight className="w-3.5 h-3.5 ml-1" />
                        </Button>
                      </Link>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Secondary Row: Pending Review & Upcoming Activities */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Submissions Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">
                  {role === 'teacher' ? 'Submission Tugas Terbaru' : 'Aktivitas & Tugas Anda'}
                </CardTitle>
                <Link href="/tasks" className="text-xs text-neutral-500 hover:text-black">
                  Lihat Semua
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {submissions.slice(0, 4).map((sub) => {
                  const item = items.find((i) => i.id === sub.learning_item_id);
                  return (
                    <div key={sub.id} className="p-4 flex items-center justify-between gap-3 text-xs">
                      <div className="space-y-1">
                        <p className="font-medium text-neutral-900 dark:text-neutral-100">
                          {item?.title || 'Tugas Praktikum'}
                        </p>
                        <p className="text-neutral-500 text-[11px]">
                          Dari: <span className="font-medium">{sub.student_name}</span> • {new Date(sub.submitted_at).toLocaleDateString('id-ID')}
                        </p>
                      </div>
                      <Badge
                        size="sm"
                        variant={sub.status === 'graded' ? 'success' : 'warning'}
                      >
                        {sub.status === 'graded' ? 'Dinilai' : 'Menunggu Nilai'}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Quick Evaluasi / Assessment Showcase */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Evaluasi & Kuis Pilihan Ganda</CardTitle>
                <Link href="/assessments" className="text-xs text-neutral-500 hover:text-black">
                  Buka Kuis
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {items
                  .filter((i) => i.type === 'assessment')
                  .slice(0, 4)
                  .map((quiz) => (
                    <div key={quiz.id} className="p-4 flex items-center justify-between gap-3 text-xs">
                      <div className="space-y-1">
                        <p className="font-medium text-neutral-900 dark:text-neutral-100">
                          {quiz.title}
                        </p>
                        <p className="text-neutral-500 text-[11px]">
                          Durasi: {quiz.duration_minutes || 20} Menit • Max: {quiz.max_score} Poin
                        </p>
                      </div>
                      <Link href={`/courses/${quiz.course_id}/items/${quiz.id}`}>
                        <Button size="sm" variant="outline">
                          Mulai
                        </Button>
                      </Link>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modal Buat Kelas (Teacher) */}
      <Dialog
        isOpen={isCreateCourseOpen}
        onClose={() => setIsCreateCourseOpen(false)}
        title="Buat Kelas Pembelajaran Baru"
        description="Buat ruang belajar baru untuk mengelola materi, aktivitas, dan evaluasi siswa."
      >
        <form onSubmit={handleCreateCourse} className="space-y-4">
          <Input
            label="Judul / Nama Kelas"
            placeholder="Contoh: Algoritma & Struktur Data Lanjutan"
            value={newCourseTitle}
            onChange={(e) => setNewCourseTitle(e.target.value)}
            required
          />
          <Textarea
            label="Deskripsi Kelas"
            placeholder="Jelaskan silabus singkat atau capaian pembelajaran kelas ini..."
            value={newCourseDesc}
            onChange={(e) => setNewCourseDesc(e.target.value)}
            rows={3}
          />
          <div className="p-3 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-xs text-neutral-600 dark:text-neutral-400">
            💡 Sistem akan membuatkan kode kelas unik secara otomatis untuk dibagikan kepada peserta.
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCreateCourseOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit">Terbitkan Kelas</Button>
          </div>
        </form>
      </Dialog>

      {/* Modal Gabung Kelas (Student) */}
      <Dialog
        isOpen={isJoinCourseOpen}
        onClose={() => setIsJoinCourseOpen(false)}
        title="Gabung Kelas dengan Kode"
        description="Masukkan kode kelas yang diberikan oleh pengajar Anda (misal: NOC-ALGO1)."
      >
        <form onSubmit={handleJoinCourse} className="space-y-4">
          <Input
            label="Kode Kelas"
            placeholder="NOC-XXXXX"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            required
            className="font-mono text-center tracking-widest text-base"
          />

          {joinMessage && (
            <div
              className={`p-3 rounded-lg text-xs font-medium ${
                joinMessage.error
                  ? 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400'
                  : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400'
              }`}
            >
              {joinMessage.text}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsJoinCourseOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit">Gabung Kelas</Button>
          </div>
        </form>
      </Dialog>
    </DashboardLayout>
  );
}
