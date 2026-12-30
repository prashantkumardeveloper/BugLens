import { randomUUID } from 'node:crypto';
import { getServerEnvConfig, resolveActiveProvider } from '@/config/env';
import { ERROR_CATEGORIES } from '@/config/site';
import { extractDetectedFacts } from '@/lib/error-parser';
import {
  runFallbackCodeDebug,
  runFallbackErrorAnalysis,
} from '@/services/fallback-analyzer';
import type {
  AnalyzeRequestPayload,
  CodeDebugResult,
  DebugCodeRequestPayload,
  ErrorAnalysisResult,
  ErrorCategory,
  SeverityLevel,
} from '@/types/analysis';

interface RawAIErrorPayload {
  errorSummary?: unknown;
  errorType?: unknown;
  errorCategory?: unknown;
  severity?: unknown;
  rootCause?: unknown;
  whyItOccurred?: unknown;
  stepByStepFix?: unknown;
  correctedCodeExample?: unknown;
  preventionTips?: unknown;
}

interface RawAIDebugPayload {
  summary?: unknown;
  issuesFound?: unknown;
  fixedCode?: unknown;
  highlights?: unknown;
  explanation?: unknown;
  preventionTips?: unknown;
}

function normalizeSeverity(val: unknown): SeverityLevel {
  if (val === 'critical' || val === 'warning' || val === 'info') {
    return val;
  }
  return 'critical';
}

function normalizeCategory(val: unknown, fallback: ErrorCategory): ErrorCategory {
  if (typeof val === 'string' && (ERROR_CATEGORIES as string[]).includes(val)) {
    return val as ErrorCategory;
  }
  return fallback;
}

function normalizeStringArray(val: unknown, fallback: string[]): string[] {
  if (Array.isArray(val)) {
    const cleaned = val
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean);
    if (cleaned.length > 0) return cleaned.slice(0, 8);
  }
  return fallback;
}

function extractJsonObject(text: string): Record<string, unknown> | null {
  const trimmed = text.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    const parsed = JSON.parse(candidate.slice(start, end + 1));
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

async function callGeminiJson(
  prompt: string,
  apiKey: string,
  model: string,
): Promise<Record<string, unknown>> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      signal: AbortSignal.timeout(20_000),
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    });
  } catch (err) {
    if (err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError')) {
      throw new Error('Gemini API request timed out after 20s');
    }
    throw new Error('Unable to reach Gemini API');
  }

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error('Gemini API rate limit or quota exceeded (429)');
    }
    if (response.status === 401 || response.status === 403) {
      throw new Error(`Gemini API authentication failed (${response.status})`);
    }
    throw new Error(`Gemini API responded with status ${response.status}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  const parsed = extractJsonObject(rawText);
  if (!parsed) {
    throw new Error('Gemini API returned invalid JSON output');
  }
  return parsed;
}

async function callOpenAIJson(
  prompt: string,
  apiKey: string,
  model: string,
  baseUrl: string,
): Promise<Record<string, unknown>> {
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    signal: AbortSignal.timeout(20_000),
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            'You are BugLens, a precise software debugging assistant. Respond only with valid JSON matching the requested schema. Never invent filenames or line numbers not present in the user input.',
        },
        { role: 'user', content: prompt },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API responded with status ${response.status}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const rawText = data.choices?.[0]?.message?.content ?? '';
  const parsed = extractJsonObject(rawText);
  if (!parsed) {
    throw new Error('OpenAI API returned invalid JSON output');
  }
  return parsed;
}

export async function analyzeErrorLog(
  payload: AnalyzeRequestPayload,
): Promise<ErrorAnalysisResult> {
  const facts = extractDetectedFacts(
    payload.errorLog,
    payload.language,
    payload.fileName,
  );
  const envConfig = getServerEnvConfig();
  const active = resolveActiveProvider(envConfig);

  if (active.provider === 'fallback') {
    return runFallbackErrorAnalysis({
      errorLog: payload.errorLog,
      language: payload.language,
      facts,
      fileName: payload.fileName,
      fallbackReason:
        'No AI provider API key is configured on the server. Running local rule-based fallback analysis.',
    });
  }

  const prompt = `Analyze the following software error log and optional source code.
Return strictly a JSON object with these keys:
- errorSummary (string, 1-2 clear sentences)
- errorType (string, e.g. "TypeError", "ModuleNotFoundError")
- errorCategory (one of: ${ERROR_CATEGORIES.join(', ')})
- severity ("critical" | "warning" | "info")
- rootCause (string, concise technical root cause)
- whyItOccurred (string, clear explanation of how this condition happens)
- stepByStepFix (array of 3-5 concrete action steps)
- correctedCodeExample (string, minimal clean fixed snippet)
- preventionTips (array of 2-4 tips)

IMPORTANT RULES:
- Do NOT invent exact file names or line numbers. Deterministic parser facts: likelyFileName=${facts.likelyFileName ?? 'null'}, likelyLineNumber=${facts.likelyLineNumber ?? 'null'}.
- Selected language hint: ${payload.language}
- Detected language: ${facts.detectedLanguage}

ERROR LOG:
${payload.errorLog}

${payload.sourceCode ? `SOURCE CODE:\n${payload.sourceCode}` : ''}`;

  try {
    const raw = (
      active.provider === 'gemini' && envConfig.geminiApiKey
        ? await callGeminiJson(prompt, envConfig.geminiApiKey, active.model)
        : await callOpenAIJson(
            prompt,
            envConfig.openaiApiKey!,
            active.model,
            envConfig.openaiBaseUrl,
          )
    ) as RawAIErrorPayload;

    const baseline = runFallbackErrorAnalysis({
      errorLog: payload.errorLog,
      language: payload.language,
      facts,
      fileName: payload.fileName,
    });

    return {
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      source: 'ai',
      providerLabel: `${active.provider === 'gemini' ? 'Google Gemini' : 'OpenAI'} (${active.model})`,
      language: payload.language,
      errorSummary:
        typeof raw.errorSummary === 'string' && raw.errorSummary.trim()
          ? raw.errorSummary.trim()
          : baseline.errorSummary,
      errorType:
        typeof raw.errorType === 'string' && raw.errorType.trim()
          ? raw.errorType.trim()
          : baseline.errorType,
      errorCategory: normalizeCategory(raw.errorCategory, facts.errorCategory),
      severity: normalizeSeverity(raw.severity),
      rootCause:
        typeof raw.rootCause === 'string' && raw.rootCause.trim()
          ? raw.rootCause.trim()
          : baseline.rootCause,
      // Always anchor file name and line number strictly to verified parsed facts
      likelyFileName: facts.likelyFileName,
      likelyLineNumber: facts.likelyLineNumber,
      whyItOccurred:
        typeof raw.whyItOccurred === 'string' && raw.whyItOccurred.trim()
          ? raw.whyItOccurred.trim()
          : baseline.whyItOccurred,
      stepByStepFix: normalizeStringArray(raw.stepByStepFix, baseline.stepByStepFix),
      correctedCodeExample:
        typeof raw.correctedCodeExample === 'string' && raw.correctedCodeExample.trim()
          ? raw.correctedCodeExample.trim()
          : baseline.correctedCodeExample,
      preventionTips: normalizeStringArray(raw.preventionTips, baseline.preventionTips),
      detectedFacts: facts,
      inputPreview: payload.errorLog.split('\n').slice(0, 4).join('\n').slice(0, 280),
      fileName: payload.fileName,
    };
  } catch (err) {
    const reason =
      err instanceof Error
        ? `AI provider request failed (${err.message}); switched to local rule-based fallback.`
        : 'AI provider unavailable; switched to local rule-based fallback.';
    return runFallbackErrorAnalysis({
      errorLog: payload.errorLog,
      language: payload.language,
      facts,
      fileName: payload.fileName,
      fallbackReason: reason,
    });
  }
}

export async function debugSourceCode(
  payload: DebugCodeRequestPayload,
): Promise<CodeDebugResult> {
  const envConfig = getServerEnvConfig();
  const active = resolveActiveProvider(envConfig);

  if (active.provider === 'fallback') {
    return runFallbackCodeDebug(
      payload,
      'No AI provider API key is configured on the server. Running local rule-based fallback debugger.',
    );
  }

  const prompt = `Debug and fix the following ${payload.language} source code.
Return strictly a JSON object with:
- summary (string)
- issuesFound (array of strings)
- fixedCode (string, complete corrected source code)
- highlights (array of objects: { "lineRange": string, "title": string, "explanation": string })
- explanation (string)
- preventionTips (array of strings)

${payload.errorContext ? `ERROR CONTEXT:\n${payload.errorContext}\n` : ''}
SOURCE CODE:
${payload.sourceCode}`;

  try {
    const raw = (
      active.provider === 'gemini' && envConfig.geminiApiKey
        ? await callGeminiJson(prompt, envConfig.geminiApiKey, active.model)
        : await callOpenAIJson(
            prompt,
            envConfig.openaiApiKey!,
            active.model,
            envConfig.openaiBaseUrl,
          )
    ) as RawAIDebugPayload;

    const baseline = runFallbackCodeDebug(payload);
    const highlights = Array.isArray(raw.highlights)
      ? raw.highlights
          .filter(
            (h): h is { lineRange: string; title: string; explanation: string } =>
              Boolean(
                h &&
                  typeof h === 'object' &&
                  typeof (h as Record<string, unknown>).title === 'string' &&
                  typeof (h as Record<string, unknown>).explanation === 'string',
              ),
          )
          .map((h) => ({
            lineRange: typeof h.lineRange === 'string' ? h.lineRange : 'Updated',
            title: h.title,
            explanation: h.explanation,
          }))
      : baseline.highlights;

    return {
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      source: 'ai',
      providerLabel: `${active.provider === 'gemini' ? 'Google Gemini' : 'OpenAI'} (${active.model})`,
      language: payload.language,
      summary:
        typeof raw.summary === 'string' && raw.summary.trim()
          ? raw.summary.trim()
          : baseline.summary,
      issuesFound: normalizeStringArray(raw.issuesFound, baseline.issuesFound),
      originalCode: payload.sourceCode,
      fixedCode:
        typeof raw.fixedCode === 'string' && raw.fixedCode.trim()
          ? raw.fixedCode.trim()
          : baseline.fixedCode,
      highlights: highlights.length > 0 ? highlights : baseline.highlights,
      explanation:
        typeof raw.explanation === 'string' && raw.explanation.trim()
          ? raw.explanation.trim()
          : baseline.explanation,
      preventionTips: normalizeStringArray(raw.preventionTips, baseline.preventionTips),
    };
  } catch (err) {
    const reason =
      err instanceof Error
        ? `AI provider request failed (${err.message}); switched to local rule-based fallback.`
        : 'AI provider unavailable; switched to local rule-based fallback.';
    return runFallbackCodeDebug(payload, reason);
  }
}
