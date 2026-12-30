import { NextRequest, NextResponse } from 'next/server';
import { resolveRequestSupabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const VALID_TOPICS = new Set([
  'algorithms_ds',
  'dbms_sql',
  'os_concurrency',
  'computer_networks',
  'oop_system_design',
  'software_engineering',
]);
const VALID_DIFFICULTIES = new Set(['easy', 'medium', 'hard']);
const VALID_TYPES = new Set(['mcq', 'code_output', 'short_answer']);

export async function GET(request: NextRequest) {
  try {
    const ctx = await resolveRequestSupabase(request);
    if (ctx.configError) {
      return NextResponse.json({ error: ctx.configError }, { status: 503 });
    }
    if (!ctx.user || !ctx.db) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (ctx.user.role !== 'teacher' && ctx.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Hanya pengajar atau admin yang dapat mengakses Bank Soal.' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const topic = searchParams.get('topic') || '';
    const difficulty = searchParams.get('difficulty') || '';
    const type = searchParams.get('type') || '';
    const search = (searchParams.get('search') || '').trim().toLowerCase();

    let query = ctx.db
      .from('question_bank')
      .select('*')
      .order('created_at', { ascending: false });

    if (topic && VALID_TOPICS.has(topic)) {
      query = query.eq('topic', topic);
    }
    if (difficulty && VALID_DIFFICULTIES.has(difficulty)) {
      query = query.eq('difficulty', difficulty);
    }
    if (type && VALID_TYPES.has(type)) {
      query = query.eq('type', type);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const filtered = (data || []).filter((item) => {
      if (!search) return true;
      const tagsText = Array.isArray(item.tags) ? item.tags.join(' ') : '';
      return (
        String(item.prompt_md || '').toLowerCase().includes(search) ||
        String(item.course_slug || '').toLowerCase().includes(search) ||
        tagsText.toLowerCase().includes(search)
      );
    });

    return NextResponse.json({ questions: filtered });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal memuat Bank Soal.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const ctx = await resolveRequestSupabase(request);
    if (ctx.configError) {
      return NextResponse.json({ error: ctx.configError }, { status: 503 });
    }
    if (!ctx.user || !ctx.db) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (ctx.user.role !== 'teacher' && ctx.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const {
      course_slug,
      topic,
      difficulty,
      type,
      prompt_md,
      code_snippet,
      options_json,
      correct_answer_hash_or_key,
      explanation_md,
      points,
      tags,
    } = body;

    if (!VALID_TOPICS.has(topic)) {
      return NextResponse.json({ error: 'Topik soal tidak valid.' }, { status: 400 });
    }
    if (!VALID_DIFFICULTIES.has(difficulty)) {
      return NextResponse.json({ error: 'Tingkat kesulitan tidak valid.' }, { status: 400 });
    }
    if (!VALID_TYPES.has(type)) {
      return NextResponse.json({ error: 'Tipe soal tidak valid.' }, { status: 400 });
    }
    if (!prompt_md?.trim() || !course_slug?.trim()) {
      return NextResponse.json(
        { error: 'Kode mata kuliah dan isi pertanyaan wajib diisi.' },
        { status: 400 }
      );
    }
    if (type !== 'short_answer' && !String(correct_answer_hash_or_key || '').trim()) {
      return NextResponse.json(
        { error: 'Kunci jawaban atau hash wajib diisi untuk soal otomatis.' },
        { status: 400 }
      );
    }

    const { data, error } = await ctx.db
      .from('question_bank')
      .insert({
        created_by: ctx.user.id,
        course_slug: String(course_slug).trim().toUpperCase(),
        topic,
        difficulty,
        type,
        prompt_md: String(prompt_md).trim(),
        code_snippet: code_snippet ? String(code_snippet) : null,
        options_json: type === 'mcq' ? options_json || [] : null,
        correct_answer_hash_or_key:
          type === 'short_answer'
            ? String(correct_answer_hash_or_key || 'manual_review').trim()
            : String(correct_answer_hash_or_key).trim(),
        explanation_md: explanation_md ? String(explanation_md).trim() : null,
        points: Math.max(1, Number(points) || 10),
        tags: Array.isArray(tags)
          ? tags.map((t) => String(t).trim()).filter(Boolean)
          : [],
      })
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ question: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal membuat soal.' },
      { status: 500 }
    );
  }
}
