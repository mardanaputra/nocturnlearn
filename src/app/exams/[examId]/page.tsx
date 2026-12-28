'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useAuth } from '@/lib/context/auth-context';
import { ExamGuardShell } from '@/components/exam/ExamGuardShell';

export default function ProctoredExamSessionPage() {
  const params = useParams();
  const examId = params.examId as string;
  const { user } = useAuth();

  return (
    <DashboardLayout>
      <ExamGuardShell examId={examId} user={user} />
    </DashboardLayout>
  );
}
