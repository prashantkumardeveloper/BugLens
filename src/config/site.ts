import type { ErrorCategory, SupportedLanguage } from '@/types/analysis';

export const SITE_CONFIG = {
  name: 'BugLens',
  tagline: 'Understand Errors. Find Bugs. Fix Faster.',
  heroHeadline: 'Debug Smarter. Fix Faster.',
  description:
    'BugLens is an AI-powered debugging assistant that helps developers understand error logs, identify likely source files, detect potential root causes, and get actionable solutions.',
  shortDescription:
    'Analyze stack traces, isolate root causes, compare code fixes, and ship cleaner software faster.',
  version: '1.0.0',
  developer: {
    name: 'Prashant Kumar',
    role: 'Full-Stack & AI Systems Developer',
    email: 'developer.prashant.kumar@gmail.com',
    mobile: '+91 8102985206',
    mobileHref: 'tel:+918102985206',
    emailHref: 'mailto:developer.prashant.kumar@gmail.com',
    githubUsername: 'prashantkumardeveloper',
    githubUrl: 'https://github.com/prashantkumardeveloper',
    repoUrl: 'https://github.com/prashantkumardeveloper/BugLens',
    attribution: 'Developed by Prashant Kumar',
  },
  limits: {
    maxLogCharacters: 50_000,
    maxCodeCharacters: 50_000,
    maxFileSizeBytes: 512 * 1024, // 512 KB
    maxFileSizeLabel: '512 KB',
    maxHistoryItems: 100,
  },
  allowedUploadExtensions: [
    '.log',
    '.txt',
    '.js',
    '.jsx',
    '.ts',
    '.tsx',
    '.mjs',
    '.cjs',
    '.py',
    '.java',
    '.cpp',
    '.cc',
    '.cxx',
    '.h',
    '.hpp',
    '.json',
  ] as const,
} as const;

export const SUPPORTED_LANGUAGES: {
  id: SupportedLanguage;
  label: string;
  badge: string;
  monacoLanguage: string;
  description: string;
}[] = [
  {
    id: 'auto',
    label: 'Auto Detect',
    badge: 'Auto',
    monacoLanguage: 'typescript',
    description: 'Automatically infer language & runtime from log signatures',
  },
  {
    id: 'javascript',
    label: 'JavaScript',
    badge: 'JS',
    monacoLanguage: 'javascript',
    description: 'Browser & ES module runtime exceptions',
  },
  {
    id: 'typescript',
    label: 'TypeScript',
    badge: 'TS',
    monacoLanguage: 'typescript',
    description: 'Type compiler diagnostics & runtime stack traces',
  },
  {
    id: 'react',
    label: 'React',
    badge: 'React',
    monacoLanguage: 'typescript',
    description: 'Hooks, hydration mismatches, and component errors',
  },
  {
    id: 'nextjs',
    label: 'Next.js',
    badge: 'Next',
    monacoLanguage: 'typescript',
    description: 'App Router, RSC boundaries, build & route errors',
  },
  {
    id: 'nodejs',
    label: 'Node.js',
    badge: 'Node',
    monacoLanguage: 'javascript',
    description: 'Server APIs, streams, modules, and DB drivers',
  },
  {
    id: 'python',
    label: 'Python',
    badge: 'Py',
    monacoLanguage: 'python',
    description: 'Tracebacks, ImportError, AttributeError, FastAPI/Django',
  },
  {
    id: 'java',
    label: 'Java',
    badge: 'Java',
    monacoLanguage: 'java',
    description: 'JVM stack traces, NullPointerException, Spring/Maven',
  },
  {
    id: 'cpp',
    label: 'C++',
    badge: 'C++',
    monacoLanguage: 'cpp',
    description: 'Compiler diagnostics, linker errors, segfault traces',
  },
];

export const ERROR_CATEGORIES: ErrorCategory[] = [
  'TypeError',
  'ReferenceError',
  'SyntaxError',
  'Module Not Found',
  'Cannot Read Properties of Undefined',
  'Null Pointer Exception',
  'Import Errors',
  'Database Connection Errors',
  'API Errors',
  'Network Errors',
  'Build Errors',
  'Runtime Errors',
];
