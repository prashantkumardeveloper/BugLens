import { describe, expect, it } from 'vitest';
import {
  analyzeRequestSchema,
  debugCodeRequestSchema,
  inferLanguageFromExtension,
  sanitizeLogInput,
  validateUploadedFile,
} from '@/lib/validation';
import { SITE_CONFIG } from '@/config/site';

describe('sanitizeLogInput', () => {
  it('strips ANSI color escape sequences and control characters', () => {
    const dirty = '\u001b[31mError:\u001b[0m\u0000 Failed\r\nNext line';
    expect(sanitizeLogInput(dirty)).toBe('Error: Failed\nNext line');
  });
});

describe('validateUploadedFile', () => {
  it('accepts valid .log and source files within size limit', () => {
    expect(validateUploadedFile({ name: 'server.log', size: 1024 })).toEqual({
      valid: true,
      extension: '.log',
    });
    expect(validateUploadedFile({ name: 'Component.tsx', size: 2048 })).toEqual({
      valid: true,
      extension: '.tsx',
    });
  });

  it('rejects unsupported file extensions and oversized files', () => {
    const exeResult = validateUploadedFile({ name: 'payload.exe', size: 500 });
    expect(exeResult.valid).toBe(false);

    const bigResult = validateUploadedFile({
      name: 'huge.log',
      size: SITE_CONFIG.limits.maxFileSizeBytes + 1,
    });
    expect(bigResult.valid).toBe(false);

    const emptyResult = validateUploadedFile({ name: 'empty.txt', size: 0 });
    expect(emptyResult.valid).toBe(false);
  });

  it('infers language from file extensions', () => {
    expect(inferLanguageFromExtension('index.py')).toBe('python');
    expect(inferLanguageFromExtension('App.tsx')).toBe('react');
    expect(inferLanguageFromExtension('Service.java')).toBe('java');
    expect(inferLanguageFromExtension('main.cpp')).toBe('cpp');
  });
});

describe('Zod request schemas', () => {
  it('rejects empty or tiny error logs', () => {
    const parsed = analyzeRequestSchema.safeParse({
      errorLog: 'err',
      language: 'auto',
    });
    expect(parsed.success).toBe(false);
  });

  it('validates debug code payload', () => {
    const parsed = debugCodeRequestSchema.safeParse({
      sourceCode: 'const x = 1;\nconsole.log(x);',
      language: 'typescript',
    });
    expect(parsed.success).toBe(true);
  });
});
