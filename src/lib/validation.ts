import { z } from 'zod';
import { SITE_CONFIG } from '@/config/site';
import type { SupportedLanguage } from '@/types/analysis';

const SUPPORTED_LANGUAGE_VALUES = [
  'auto',
  'javascript',
  'typescript',
  'python',
  'java',
  'cpp',
  'nodejs',
  'react',
  'nextjs',
] as const;

const DEBUG_LANGUAGE_VALUES = [
  'javascript',
  'typescript',
  'python',
  'java',
  'cpp',
  'nodejs',
  'react',
  'nextjs',
] as const;

/**
 * Strips ANSI escape sequences and control characters (except newlines and tabs)
 * so pasted terminal logs cannot inject control codes into prompts or UI.
 */
export function sanitizeLogInput(input: string): string {
  return input
    // Remove ANSI escape codes (colors, cursor movement)
    .replace(/\u001b\[[0-9;]*[a-zA-Z]/g, '')
    // Remove non-printable ASCII control chars except \t (0x09), \n (0x0A), \r (0x0D)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\r\n/g, '\n')
    .trim();
}

export function sanitizeSingleLine(input: string, maxLength = 200): string {
  return sanitizeLogInput(input).replace(/[\r\n]+/g, ' ').slice(0, maxLength).trim();
}

export const analyzeRequestSchema = z.object({
  errorLog: z
    .string()
    .transform((val) => sanitizeLogInput(val))
    .refine((val) => val.length >= 5, {
      message: 'Please provide an error log of at least 5 characters.',
    })
    .refine((val) => val.length <= SITE_CONFIG.limits.maxLogCharacters, {
      message: `Error log exceeds the maximum limit of ${SITE_CONFIG.limits.maxLogCharacters.toLocaleString()} characters.`,
    }),
  sourceCode: z
    .string()
    .optional()
    .transform((val) => (val ? sanitizeLogInput(val) : undefined))
    .refine(
      (val) => !val || val.length <= SITE_CONFIG.limits.maxCodeCharacters,
      {
        message: `Source code exceeds the maximum limit of ${SITE_CONFIG.limits.maxCodeCharacters.toLocaleString()} characters.`,
      },
    ),
  language: z.enum(SUPPORTED_LANGUAGE_VALUES).default('auto'),
  fileName: z
    .string()
    .optional()
    .transform((val) => (val ? sanitizeSingleLine(val, 160) : undefined)),
});

export const debugCodeRequestSchema = z.object({
  sourceCode: z
    .string()
    .transform((val) => sanitizeLogInput(val))
    .refine((val) => val.length >= 5, {
      message: 'Please provide source code of at least 5 characters.',
    })
    .refine((val) => val.length <= SITE_CONFIG.limits.maxCodeCharacters, {
      message: `Source code exceeds the maximum limit of ${SITE_CONFIG.limits.maxCodeCharacters.toLocaleString()} characters.`,
    }),
  language: z.enum(DEBUG_LANGUAGE_VALUES),
  errorContext: z
    .string()
    .optional()
    .transform((val) => (val ? sanitizeLogInput(val).slice(0, 4000) : undefined)),
});

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  extension?: string;
}

export function validateUploadedFile(file: {
  name: string;
  size: number;
  type?: string;
}): FileValidationResult {
  const trimmedName = file.name.trim();
  if (!trimmedName) {
    return { valid: false, error: 'File name is empty.' };
  }

  const lastDot = trimmedName.lastIndexOf('.');
  if (lastDot === -1) {
    return {
      valid: false,
      error: `Unsupported file "${trimmedName}". Allowed extensions: ${SITE_CONFIG.allowedUploadExtensions.join(', ')}`,
    };
  }

  const extension = trimmedName.slice(lastDot).toLowerCase();
  const isAllowed = (SITE_CONFIG.allowedUploadExtensions as readonly string[]).includes(
    extension,
  );
  if (!isAllowed) {
    return {
      valid: false,
      error: `File extension "${extension}" is not supported. Allowed: ${SITE_CONFIG.allowedUploadExtensions.join(', ')}`,
    };
  }

  if (file.size <= 0) {
    return { valid: false, error: 'The selected file is empty (0 bytes).' };
  }

  if (file.size > SITE_CONFIG.limits.maxFileSizeBytes) {
    return {
      valid: false,
      error: `File "${trimmedName}" is too large (${Math.round(file.size / 1024)} KB). Maximum allowed size is ${SITE_CONFIG.limits.maxFileSizeLabel}.`,
    };
  }

  return { valid: true, extension };
}

export function inferLanguageFromExtension(fileName: string): SupportedLanguage {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.tsx') || lower.endsWith('.jsx')) return 'react';
  if (lower.endsWith('.ts')) return 'typescript';
  if (lower.endsWith('.js') || lower.endsWith('.mjs') || lower.endsWith('.cjs')) {
    return 'javascript';
  }
  if (lower.endsWith('.py')) return 'python';
  if (lower.endsWith('.java')) return 'java';
  if (
    lower.endsWith('.cpp') ||
    lower.endsWith('.cc') ||
    lower.endsWith('.cxx') ||
    lower.endsWith('.h') ||
    lower.endsWith('.hpp')
  ) {
    return 'cpp';
  }
  return 'auto';
}
