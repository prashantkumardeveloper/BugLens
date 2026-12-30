import { afterEach, describe, expect, it, vi } from 'vitest';
import { getHealthStatus } from '@/config/env';
import { analyzeErrorLog, debugSourceCode } from '@/services/ai-analyzer';

describe('Gemini AI integration & graceful fallback', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('reports gemini active in health status when GEMINI_API_KEY is set without leaking key', () => {
    vi.stubEnv('AI_PROVIDER', 'auto');
    vi.stubEnv('GEMINI_API_KEY', 'test-gemini-secret-value');

    const health = getHealthStatus();
    expect(health.aiConfigured).toBe(true);
    expect(health.activeProvider).toBe('gemini');
    expect(health.modelLabel).toBe('gemini-3.5-flash-lite');
    expect(JSON.stringify(health)).not.toContain('test-gemini-secret-value');
  });

  it('returns structured Gemini AI analysis when Gemini responds with valid JSON', async () => {
    vi.stubEnv('AI_PROVIDER', 'gemini');
    vi.stubEnv('GEMINI_API_KEY', 'test-gemini-secret-value');

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      errorSummary: 'Projects prop is undefined when .map() is called.',
                      errorType: 'TypeError',
                      errorCategory: 'Cannot Read Properties of Undefined',
                      severity: 'critical',
                      rootCause: 'Component renders before projects array is initialized.',
                      whyItOccurred: 'Optional prop projects had no default empty array.',
                      stepByStepFix: [
                        'Default projects to [] in destructuring.',
                        'Add optional chaining before .map().',
                      ],
                      correctedCodeExample: 'const list = projects ?? [];',
                      preventionTips: ['Enable strictNullChecks in tsconfig.json.'],
                    }),
                  },
                ],
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    const result = await analyzeErrorLog({
      errorLog:
        "TypeError: Cannot read properties of undefined (reading 'map')\n    at ProjectList (src/components/ProjectList.tsx:24:18)",
      language: 'react',
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain('generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent');
    expect(url).not.toContain('test-gemini-secret-value');
    expect((init.headers as Record<string, string>)['x-goog-api-key']).toBe(
      'test-gemini-secret-value',
    );

    expect(result.source).toBe('ai');
    expect(result.providerLabel).toBe('Google Gemini (gemini-3.5-flash-lite)');
    expect(result.likelyFileName).toBe('src/components/ProjectList.tsx');
    expect(result.likelyLineNumber).toBe(24);
  });

  it('gracefully falls back when Gemini returns 429 rate limit', async () => {
    vi.stubEnv('AI_PROVIDER', 'gemini');
    vi.stubEnv('GEMINI_API_KEY', 'test-gemini-secret-value');

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('Rate limited', { status: 429 })),
    );

    const result = await analyzeErrorLog({
      errorLog: 'ReferenceError: window is not defined',
      language: 'nextjs',
    });

    expect(result.source).toBe('fallback');
    expect(result.fallbackReason).toContain('429');
    expect(result.fallbackReason).not.toContain('test-gemini-secret-value');
  });

  it('gracefully falls back in code debugger when Gemini times out', async () => {
    vi.stubEnv('AI_PROVIDER', 'gemini');
    vi.stubEnv('GEMINI_API_KEY', 'test-gemini-secret-value');

    const timeoutErr = new Error('The operation was aborted due to timeout');
    timeoutErr.name = 'TimeoutError';
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(timeoutErr));

    const result = await debugSourceCode({
      language: 'javascript',
      sourceCode: 'var x = 1;\nif (x == 1) console.log(x);',
    });

    expect(result.source).toBe('fallback');
    expect(result.fallbackReason).toContain('timed out');
    expect(result.fixedCode).toContain('const x = 1;');
  });
});
