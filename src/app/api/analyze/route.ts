import { NextResponse } from 'next/server';
import {
  analyzeRequestSchema,
  inferLanguageFromExtension,
  validateUploadedFile,
} from '@/lib/validation';
import { analyzeErrorLog } from '@/services/ai-analyzer';
import type { SupportedLanguage } from '@/types/analysis';

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get('content-type') ?? '';
    let rawBody: Record<string, unknown>;

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file');
      const pastedLog = formData.get('errorLog');
      const sourceCode = formData.get('sourceCode');
      const language = formData.get('language');

      let fileText = '';
      let uploadedFileName: string | undefined;

      if (file instanceof File && file.size > 0) {
        const validation = validateUploadedFile({
          name: file.name,
          size: file.size,
          type: file.type,
        });
        if (!validation.valid) {
          return NextResponse.json(
            { error: validation.error ?? 'Invalid uploaded file.' },
            { status: 400 },
          );
        }
        uploadedFileName = file.name;
        fileText = await file.text();
      }

      const combinedLog =
        typeof pastedLog === 'string' && pastedLog.trim().length > 0
          ? pastedLog
          : fileText;

      const selectedLanguage =
        typeof language === 'string' && language !== 'auto'
          ? (language as SupportedLanguage)
          : uploadedFileName
            ? inferLanguageFromExtension(uploadedFileName)
            : 'auto';

      rawBody = {
        errorLog: combinedLog,
        sourceCode:
          typeof sourceCode === 'string' && sourceCode.trim().length > 0
            ? sourceCode
            : undefined,
        language: selectedLanguage,
        fileName: uploadedFileName,
      };
    } else {
      const json = await request.json().catch(() => null);
      if (!json || typeof json !== 'object') {
        return NextResponse.json(
          { error: 'Invalid JSON request body.' },
          { status: 400 },
        );
      }
      rawBody = json as Record<string, unknown>;
    }

    const parsed = analyzeRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error: firstIssue?.message ?? 'Validation failed for error analysis request.',
        },
        { status: 400 },
      );
    }

    const result = await analyzeErrorLog(parsed.data);
    return NextResponse.json(result, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: 'Unable to process error analysis request right now.' },
      { status: 500 },
    );
  }
}
