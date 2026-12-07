import {
  AssessmentAttempt,
  Course,
  CourseActivitySummary,
  CourseMember,
  Grade,
  LearningItem,
  Submission,
  UserProfile,
} from '@/types';
import { formatDuration } from './format';

type CellValue = string | number | undefined | null;

export function escapeCsvCell(value: CellValue): string {
  const str = value === undefined || value === null ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCsvContent(rows: CellValue[][]): string {
  return rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
}

export function downloadCsvFile(filename: string, rows: CellValue[][]): void {
  if (typeof window === 'undefined') return;
  const csvWithBom = `\uFEFF${buildCsvContent(rows)}`;
  const blob = new Blob([csvWithBom], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeHtml(value: CellValue): string {
  const str = value === undefined || value === null ? '' : String(value);
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getGradePredicate(percent: number): string {
  if (percent >= 85) return 'A (Sangat Baik)';
  if (percent >= 75) return 'B (Baik)';
  if (percent >= 65) return 'C (Cukup)';
  if (percent >= 50) return 'D (Kurang)';
  return 'E (Perlu Pembinaan)';
}

function formatItemTypeLabel(type?: LearningItem['type']): string {
  switch (type) {
    case 'assessment':
      return 'Evaluasi Kuis';
    case 'project':
      return 'Proyek';
    case 'activity':
      return 'Tugas Praktikum';
    case 'material':
      return 'Materi';
    default:
      return 'Penilaian';
  }
}

function sanitizeFilenamePart(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'laporan';
}

function printHtmlReport(options: {
  title: string;
  subtitle: string;
  meta: { label: string; value: string }[];
  headers: string[];
  rows: CellValue[][];
  summaryText?: string;
}): void {
  if (typeof window === 'undefined') return;

  const { title, subtitle, meta, headers, rows, summaryText } = options;
  const printedAt = new Date().toLocaleString('id-ID');

  const metaHtml = meta
    .map(
      (m) => `
      <div class="meta-item">
        <div class="meta-label">${escapeHtml(m.label)}</div>
        <div class="meta-value">${escapeHtml(m.value)}</div>
      </div>`
    )
    .join('');

  const headerHtml = headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('');
  const bodyHtml = rows
    .map(
      (row) =>
        `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #0f172a;
      margin: 28px;
      font-size: 12px;
      line-height: 1.45;
    }
    .header {
      border-bottom: 2px solid #2563eb;
      padding-bottom: 14px;
      margin-bottom: 16px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 16px;
    }
    .brand {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #2563eb;
      margin-bottom: 4px;
    }
    h1 {
      font-size: 18px;
      margin: 0;
      color: #0f172a;
    }
    .subtitle {
      margin: 4px 0 0;
      font-size: 12px;
      color: #475569;
    }
    .printed {
      font-size: 10px;
      color: #64748b;
      text-align: right;
      white-space: nowrap;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 10px;
      margin-bottom: 18px;
    }
    .meta-item {
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 8px 12px;
      background: #f8fafc;
    }
    .meta-label {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #64748b;
      font-weight: 600;
    }
    .meta-value {
      font-size: 13px;
      font-weight: 700;
      color: #0f172a;
      margin-top: 2px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 6px;
    }
    th, td {
      border: 1px solid #cbd5e1;
      padding: 7px 9px;
      text-align: left;
      vertical-align: top;
      font-size: 11px;
    }
    th {
      background: #f1f5f9;
      font-weight: 700;
      text-transform: uppercase;
      font-size: 10px;
      color: #334155;
    }
    tr:nth-child(even) td {
      background: #fafafa;
    }
    .summary {
      margin-top: 14px;
      padding: 10px 12px;
      border-radius: 8px;
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      font-weight: 600;
      color: #1e3a8a;
      font-size: 12px;
    }
    @media print {
      body { margin: 12mm; }
      @page { size: auto; margin: 10mm; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">NocturnLearn LMS</div>
      <h1>${escapeHtml(title)}</h1>
      <p class="subtitle">${escapeHtml(subtitle)}</p>
    </div>
    <div class="printed">Dicetak pada:<br />${escapeHtml(printedAt)}</div>
  </div>
  <div class="meta-grid">${metaHtml}</div>
  <table>
    <thead><tr>${headerHtml}</tr></thead>
    <tbody>${bodyHtml}</tbody>
  </table>
  ${summaryText ? `<div class="summary">${escapeHtml(summaryText)}</div>` : ''}
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const triggerPrint = () => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 60_000);
  };

  setTimeout(triggerPrint, 200);
}

function buildCourseGradeMatrix(
  members: CourseMember[],
  gradableItems: LearningItem[],
  grades: Grade[],
  activitySummaries?: Record<string, CourseActivitySummary>
) {
  const headers = [
    'No',
    'Nama Siswa',
    'Email Siswa',
    ...gradableItems.map((item) => `${item.title} (Maks ${item.max_score})`),
    'Total Skor',
    'Skor Maksimal',
    'Nilai Dasar (%)',
    'Poin Plus Aktivitas',
    'Nilai Evaluasi Akhir (%)',
    'Predikat',
  ];

  const rows: CellValue[][] = members.map((member, index) => {
    let totalEarned = 0;
    let totalMax = 0;

    const itemScores = gradableItems.map((item) => {
      const grade = grades.find(
        (g) => g.learning_item_id === item.id && g.student_id === member.student_id
      );
      if (grade) {
        totalEarned += grade.score;
        totalMax += grade.max_score;
        return grade.score;
      }
      totalMax += item.max_score;
      return 0;
    });

    const basePercent = totalMax > 0 ? Number(((totalEarned / totalMax) * 100).toFixed(1)) : 0;
    const bonusPoints = activitySummaries?.[member.student_id]?.bonus_points ?? 0;
    const finalPercent = Math.min(100, Number((basePercent + bonusPoints).toFixed(1)));

    return [
      index + 1,
      member.student_name || '-',
      member.student_email || '-',
      ...itemScores,
      totalEarned,
      totalMax,
      `${basePercent}%`,
      `+${bonusPoints}`,
      `${finalPercent}%`,
      getGradePredicate(finalPercent),
    ];
  });

  return { headers, rows };
}

export function exportCourseGradebookCsv(
  course: Course | undefined,
  members: CourseMember[],
  gradableItems: LearningItem[],
  grades: Grade[],
  activitySummaries?: Record<string, CourseActivitySummary>
): void {
  const { headers, rows } = buildCourseGradeMatrix(
    members,
    gradableItems,
    grades,
    activitySummaries
  );
  const code = sanitizeFilenamePart(course?.code || 'kelas');
  downloadCsvFile(`rekap-nilai-${code}.csv`, [headers, ...rows]);
}

export function printCourseGradebookPdf(
  course: Course | undefined,
  members: CourseMember[],
  gradableItems: LearningItem[],
  grades: Grade[],
  activitySummaries?: Record<string, CourseActivitySummary>
): void {
  const { headers, rows } = buildCourseGradeMatrix(
    members,
    gradableItems,
    grades,
    activitySummaries
  );
  printHtmlReport({
    title: `Rekap Nilai Kelas ${course?.code || ''}`.trim(),
    subtitle: course?.title || 'Daftar Nilai Peserta (Termasuk Poin Plus Aktivitas)',
    meta: [
      { label: 'Kode Kelas', value: course?.code || '-' },
      { label: 'Pengajar', value: course?.teacher_name || '-' },
      { label: 'Jumlah Siswa', value: `${members.length} Siswa` },
      { label: 'Komponen Nilai', value: `${gradableItems.length} Tugas / Kuis + Poin Plus` },
    ],
    headers,
    rows,
  });
}

export function exportCourseActivityCsv(
  course: Course | undefined,
  members: CourseMember[],
  summaries: Record<string, CourseActivitySummary>,
  gradableItems: LearningItem[],
  grades: Grade[]
): void {
  const headers: CellValue[] = [
    'No',
    'Nama Siswa',
    'Email Siswa',
    'Jumlah Login',
    'Durasi Login Total',
    'Durasi Belajar di Kelas',
    'Materi Dicek',
    'Total Materi',
    'Durasi Buka Materi',
    'Durasi Tonton Video',
    'Poin Plus Aktivitas',
    'Maks Poin Plus',
    'Nilai Dasar (%)',
    'Nilai Evaluasi Akhir (%)',
    'Terakhir Aktif',
  ];

  const rows: CellValue[][] = members.map((member, idx) => {
    const s = summaries[member.student_id];
    let earned = 0;
    let max = 0;
    gradableItems.forEach((item) => {
      const g = grades.find(
        (gr) => gr.learning_item_id === item.id && gr.student_id === member.student_id
      );
      if (g) {
        earned += g.score;
        max += g.max_score;
      } else {
        max += item.max_score;
      }
    });
    const basePct = max > 0 ? Number(((earned / max) * 100).toFixed(1)) : 0;
    const bonus = s?.bonus_points ?? 0;
    const finalPct = Math.min(100, Number((basePct + bonus).toFixed(1)));

    return [
      idx + 1,
      member.student_name || '-',
      member.student_email || '-',
      s?.login_count ?? 0,
      formatDuration(s?.login_seconds),
      formatDuration(s?.class_seconds),
      s?.checked_materials ?? 0,
      s?.total_materials ?? 0,
      formatDuration(s?.material_open_seconds),
      formatDuration(s?.video_watch_seconds),
      `+${bonus}`,
      s?.max_bonus_points ?? 10,
      `${basePct}%`,
      `${finalPct}%`,
      s?.last_active_at ? new Date(s.last_active_at).toLocaleString('id-ID') : '-',
    ];
  });

  const code = sanitizeFilenamePart(course?.code || 'kelas');
  downloadCsvFile(`aktivitas-poin-plus-${code}.csv`, [headers, ...rows]);
}

export function exportAllCoursesGradebookCsv(
  courses: Course[],
  getCourseBundle: (courseId: string) => {
    members: CourseMember[];
    items: LearningItem[];
    grades: Grade[];
  }
): void {
  const headers: CellValue[] = [
    'Kode Kelas',
    'Nama Kelas',
    'Nama Siswa',
    'Email Siswa',
    'Komponen Penilaian',
    'Tipe',
    'Skor',
    'Skor Maksimal',
    'Persentase (%)',
    'Status',
    'Feedback Pengajar',
    'Tanggal Dinilai',
  ];

  const rows: CellValue[][] = [];

  courses.forEach((course) => {
    const { members, items, grades } = getCourseBundle(course.id);
    const gradableItems = items.filter((item) => item.type !== 'material');

    members.forEach((member) => {
      gradableItems.forEach((item) => {
        const grade = grades.find(
          (g) => g.learning_item_id === item.id && g.student_id === member.student_id
        );
        const score = grade ? grade.score : 0;
        const maxScore = grade ? grade.max_score : item.max_score;
        const percent = maxScore > 0 ? Number(((score / maxScore) * 100).toFixed(1)) : 0;

        rows.push([
          course.code,
          course.title,
          member.student_name || '-',
          member.student_email || '-',
          item.title,
          formatItemTypeLabel(item.type),
          score,
          maxScore,
          `${percent}%`,
          grade ? 'Sudah Dinilai' : 'Belum Dinilai',
          grade?.feedback || '-',
          grade?.graded_at ? new Date(grade.graded_at).toLocaleString('id-ID') : '-',
        ]);
      });
    });
  });

  downloadCsvFile('rekap-nilai-semua-kelas.csv', [headers, ...rows]);
}

function buildStudentGradesTable(
  grades: Grade[],
  courses: Course[]
): { headers: string[]; rows: CellValue[][]; totalEarned: number; totalMax: number; averagePercent: string } {
  const headers = [
    'No',
    'Kode Kelas',
    'Nama Kelas',
    'Judul Tugas / Kuis',
    'Tipe',
    'Skor',
    'Skor Maksimal',
    'Persentase (%)',
    'Catatan Pengajar',
    'Tanggal Dinilai',
  ];

  let totalEarned = 0;
  let totalMax = 0;

  const rows: CellValue[][] = grades.map((grade, idx) => {
    const course = courses.find((c) => c.id === grade.course_id);
    totalEarned += grade.score;
    totalMax += grade.max_score;
    const pct = grade.max_score > 0 ? ((grade.score / grade.max_score) * 100).toFixed(1) : '0.0';

    return [
      idx + 1,
      course?.code || '-',
      course?.title || 'Kelas',
      grade.item_title || '-',
      formatItemTypeLabel(grade.item_type),
      grade.score,
      grade.max_score,
      `${pct}%`,
      grade.feedback || '-',
      new Date(grade.graded_at).toLocaleString('id-ID'),
    ];
  });

  const averagePercent = totalMax > 0 ? ((totalEarned / totalMax) * 100).toFixed(1) : '0.0';
  return { headers, rows, totalEarned, totalMax, averagePercent };
}

export function exportStudentGradesCsv(
  student: UserProfile,
  grades: Grade[],
  courses: Course[],
  selectedCourse?: Course,
  bonusPoints = 0
): void {
  const { headers, rows, totalEarned, totalMax, averagePercent } = buildStudentGradesTable(
    grades,
    courses
  );

  const finalPercent = Math.min(100, Number((Number(averagePercent) + bonusPoints).toFixed(1)));

  const bonusRow: CellValue[] = [
    '',
    selectedCourse ? selectedCourse.code : 'AKTIVITAS',
    selectedCourse ? selectedCourse.title : 'Seluruh Kelas',
    'POIN PLUS AKTIVITAS (LOGIN, CEK MATERI & TONTON VIDEO)',
    'Poin Plus',
    `+${bonusPoints}`,
    '-',
    `+${bonusPoints}%`,
    'Otomatis ditambahkan ke nilai evaluasi akhir',
    '',
  ];

  const summaryRow: CellValue[] = [
    '',
    selectedCourse ? selectedCourse.code : 'SEMUA',
    selectedCourse ? selectedCourse.title : 'Semua Kelas',
    'NILAI EVALUASI AKHIR (NILAI DASAR + POIN PLUS)',
    '',
    totalEarned,
    totalMax,
    `${finalPercent}%`,
    getGradePredicate(finalPercent),
    '',
  ];

  const suffix = selectedCourse
    ? sanitizeFilenamePart(selectedCourse.code)
    : sanitizeFilenamePart(student.full_name);

  downloadCsvFile(`nilai-siswa-${suffix}.csv`, [headers, ...rows, bonusRow, summaryRow]);
}

export function printStudentGradesPdf(
  student: UserProfile,
  grades: Grade[],
  courses: Course[],
  selectedCourse?: Course,
  bonusPoints = 0
): void {
  const { headers, rows, totalEarned, totalMax, averagePercent } = buildStudentGradesTable(
    grades,
    courses
  );
  const finalPercent = Math.min(100, Number((Number(averagePercent) + bonusPoints).toFixed(1)));

  printHtmlReport({
    title: 'Laporan Hasil Belajar Siswa',
    subtitle: selectedCourse
      ? `${selectedCourse.code} - ${selectedCourse.title}`
      : 'Transkrip Nilai Seluruh Kelas',
    meta: [
      { label: 'Nama Siswa', value: student.full_name },
      { label: 'Email', value: student.email },
      { label: 'Nilai Dasar & Poin Plus', value: `${averagePercent}% + ${bonusPoints} Poin Plus` },
      { label: 'Nilai Evaluasi Akhir', value: `${finalPercent}% (${getGradePredicate(finalPercent)})` },
    ],
    headers,
    rows,
    summaryText: `Total Skor Tugas/Kuis: ${totalEarned} / ${totalMax} (${averagePercent}%) • Poin Plus Aktivitas: +${bonusPoints} • Nilai Evaluasi Akhir: ${finalPercent}%`,
  });
}

export function exportItemGradesCsv(
  course: Course,
  item: LearningItem,
  members: CourseMember[],
  grades: Grade[],
  submissions: Submission[],
  attempts: AssessmentAttempt[]
): void {
  const headers: CellValue[] = [
    'No',
    'Nama Siswa',
    'Email Siswa',
    'Status Pengumpulan',
    'Skor',
    'Skor Maksimal',
    'Persentase (%)',
    'Feedback Pengajar',
    'Waktu Kumpul / Selesai',
  ];

  const rows: CellValue[][] = members.map((member, index) => {
    const grade = grades.find(
      (g) => g.learning_item_id === item.id && g.student_id === member.student_id
    );
    const submission = submissions.find((s) => s.student_id === member.student_id);
    const attempt = attempts.find((a) => a.student_id === member.student_id);

    const score = grade ? grade.score : attempt?.score ?? 0;
    const maxScore = grade ? grade.max_score : attempt?.max_score ?? item.max_score;
    const pct = maxScore > 0 ? ((score / maxScore) * 100).toFixed(1) : '0.0';

    const status = grade
      ? 'Sudah Dinilai'
      : submission
      ? 'Menunggu Nilai'
      : attempt?.status === 'completed'
      ? 'Selesai Dikerjakan'
      : 'Belum Mengumpulkan';

    const timestamp =
      submission?.submitted_at || attempt?.submitted_at || grade?.graded_at;

    return [
      index + 1,
      member.student_name || '-',
      member.student_email || '-',
      status,
      score,
      maxScore,
      `${pct}%`,
      grade?.feedback || '-',
      timestamp ? new Date(timestamp).toLocaleString('id-ID') : '-',
    ];
  });

  const code = sanitizeFilenamePart(course.code);
  const titleSlug = sanitizeFilenamePart(item.title).slice(0, 32);
  downloadCsvFile(`nilai-${code}-${titleSlug}.csv`, [headers, ...rows]);
}
