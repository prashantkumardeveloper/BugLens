import { NextResponse } from 'next/server';
import { debugCodeRequestSchema } from '@/lib/validation';
import { debugSourceCode } from '@/services/ai-analyzer';

export async function POST(request: Request) {
  try {
    const json = await request.json().catch(() => null);
    if (!json || typeof json !== 'object') {
      return NextResponse.json(
        { error: 'Invalid JSON request body.' },
        { status: 400 },
      );
    }

    const parsed = debugCodeRequestSchema.safeParse(json);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error: firstIssue?.message ?? 'Validation failed for code debug request.',
        },
        { status: 400 },
      );
    }

    const result = await debugSourceCode(parsed.data);
    return NextResponse.json(result, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: 'Unable to debug source code right now.' },
      { status: 500 },
    );
  }
}
