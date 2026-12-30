import { NextRequest, NextResponse } from 'next/server';
import { resolveRequestSupabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function PATCH(
  request: NextRequest,
  context: { params: { id: string } }
) {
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

    const { id } = context.params;
    const body = await request.json();

    const updates: Record<string, unknown> = {};
    if (body.course_slug !== undefined) updates.course_slug = String(body.course_slug).trim().toUpperCase();
    if (body.topic !== undefined) updates.topic = body.topic;
    if (body.difficulty !== undefined) updates.difficulty = body.difficulty;
    if (body.type !== undefined) updates.type = body.type;
    if (body.prompt_md !== undefined) updates.prompt_md = String(body.prompt_md).trim();
    if (body.code_snippet !== undefined) updates.code_snippet = body.code_snippet || null;
    if (body.options_json !== undefined) updates.options_json = body.options_json;
    if (body.correct_answer_hash_or_key !== undefined) {
      updates.correct_answer_hash_or_key = String(body.correct_answer_hash_or_key).trim();
    }
    if (body.explanation_md !== undefined) updates.explanation_md = body.explanation_md || null;
    if (body.points !== undefined) updates.points = Math.max(1, Number(body.points) || 10);
    if (Array.isArray(body.tags)) {
      updates.tags = body.tags.map((t: unknown) => String(t).trim()).filter(Boolean);
    }

    const { data, error } = await ctx.db
      .from('question_bank')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ question: data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal memperbarui soal.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: { id: string } }
) {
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

    const { id } = context.params;
    const { error } = await ctx.db.from('question_bank').delete().eq('id', id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ deleted: true, id });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal menghapus soal.' },
      { status: 500 }
    );
  }
}
