import { afterEach, describe, expect, it, vi } from 'vitest';
import { analyzeErrorLog, debugSourceCode } from '@/services/ai-analyzer';

describe('Fallback analysis without API key', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('labels analysis as rule-based fallback when no API key is configured', async () => {
    vi.stubEnv('GEMINI_API_KEY', '');
    vi.stubEnv('OPENAI_API_KEY', '');

    const result = await analyzeErrorLog({
      errorLog: `TypeError: Cannot read properties of undefined (reading 'map')
    at ProjectList (src/components/ProjectList.tsx:24:18)`,
      language: 'react',
    });

    expect(result.source).toBe('fallback');
    expect(result.providerLabel).toContain('Fallback');
    expect(result.errorCategory).toBe('Cannot Read Properties of Undefined');
    expect(result.likelyFileName).toBe('src/components/ProjectList.tsx');
    expect(result.likelyLineNumber).toBe(24);
    expect(result.stepByStepFix.length).toBeGreaterThan(0);
    expect(result.preventionTips.length).toBeGreaterThan(0);
  });

  it('runs fallback code debugger and fixes var / loose equality anti-patterns', async () => {
    vi.stubEnv('GEMINI_API_KEY', '');
    vi.stubEnv('OPENAI_API_KEY', '');

    const result = await debugSourceCode({
      language: 'javascript',
      sourceCode: `var total = 10;\nif (total == '10') {\n  console.log(total);\n}`,
    });

    expect(result.source).toBe('fallback');
    expect(result.fixedCode).toContain('const total = 10;');
    expect(result.fixedCode).toContain('===');
    expect(result.issuesFound.length).toBeGreaterThanOrEqual(2);
  });
});
