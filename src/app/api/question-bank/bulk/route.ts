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
    const items = Array.isArray(body) ? body : body?.questions;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Payload harus berupa array JSON soal atau { questions: [...] }.' },
        { status: 400 }
      );
    }

    const rowsToInsert = items.map((item, idx) => {
      if (!VALID_TOPICS.has(item.topic)) {
        throw new Error(`Item #${idx + 1}: topic "${item.topic}" tidak valid.`);
      }
      if (!VALID_DIFFICULTIES.has(item.difficulty)) {
        throw new Error(`Item #${idx + 1}: difficulty "${item.difficulty}" tidak valid.`);
      }
      if (!VALID_TYPES.has(item.type)) {
        throw new Error(`Item #${idx + 1}: type "${item.type}" tidak valid.`);
      }
      if (!item.prompt_md || !item.course_slug) {
        throw new Error(`Item #${idx + 1}: course_slug dan prompt_md wajib diisi.`);
      }

      return {
        created_by: ctx.user!.id,
        course_slug: String(item.course_slug).trim().toUpperCase(),
        topic: item.topic,
        difficulty: item.difficulty,
        type: item.type,
        prompt_md: String(item.prompt_md).trim(),
        code_snippet: item.code_snippet ? String(item.code_snippet) : null,
        options_json: item.type === 'mcq' ? item.options_json || [] : null,
        correct_answer_hash_or_key:
          item.type === 'short_answer'
            ? String(item.correct_answer_hash_or_key || 'manual_review').trim()
            : String(item.correct_answer_hash_or_key || '').trim(),
        explanation_md: item.explanation_md ? String(item.explanation_md).trim() : null,
        points: Math.max(1, Number(item.points) || 10),
        tags: Array.isArray(item.tags)
          ? item.tags.map((t: unknown) => String(t).trim()).filter(Boolean)
          : [],
      };
    });

    const { data, error } = await ctx.db
      .from('question_bank')
      .insert(rowsToInsert)
      .select('id, topic, difficulty, type, course_slug');

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(
      { insertedCount: (data || []).length, questions: data || [] },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal melakukan impor massal JSON.' },
      { status: 400 }
    );
  }
}
