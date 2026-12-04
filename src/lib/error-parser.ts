import type {
  DetectedFacts,
  ErrorCategory,
  StackFrame,
  SupportedLanguage,
} from '@/types/analysis';

function cleanFilePath(rawPath: string): string {
  return rawPath
    .trim()
    .replace(/^webpack-internal:\/\/\/\(\w+\)\//, '')
    .replace(/^file:\/\//, '')
    .replace(/^["'`]|["'`]$/g, '');
}

function isUserSpaceFrame(fileName: string | null): boolean {
  if (!fileName) return false;
  const normalized = fileName.replace(/\\/g, '/').toLowerCase();
  if (
    normalized.includes('/node_modules/') ||
    normalized.startsWith('node:internal/') ||
    normalized.startsWith('internal/') ||
    normalized.includes('/site-packages/') ||
    normalized.startsWith('java.') ||
    normalized.startsWith('javax.') ||
    normalized.startsWith('sun.') ||
    normalized.startsWith('jdk.')
  ) {
    return false;
  }
  return true;
}

export function extractStackFrames(log: string): StackFrame[] {
  const lines = log.split('\n');
  const frames: StackFrame[] = [];
  const seen = new Set<string>();

  const pushFrame = (frame: StackFrame) => {
    const key = `${frame.fileName ?? ''}:${frame.lineNumber ?? ''}:${frame.functionName ?? ''}`;
    if (!seen.has(key)) {
      seen.add(key);
      frames.push(frame);
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // 1. JS / TS / Node stack frames: "at fn (path:line:col)" or "at path:line:col"
    const jsParenMatch = line.match(
      /^at\s+(?:async\s+)?([^\s(]+)\s+\((.+?):(\d+):(\d+)\)$/,
    );
    if (jsParenMatch) {
      pushFrame({
        raw: line,
        functionName: jsParenMatch[1],
        fileName: cleanFilePath(jsParenMatch[2]),
        lineNumber: Number(jsParenMatch[3]),
        columnNumber: Number(jsParenMatch[4]),
      });
      continue;
    }

    const jsBareMatch = line.match(/^at\s+(?:async\s+)?(.+?):(\d+):(\d+)$/);
    if (jsBareMatch) {
      pushFrame({
        raw: line,
        functionName: null,
        fileName: cleanFilePath(jsBareMatch[1]),
        lineNumber: Number(jsBareMatch[2]),
        columnNumber: Number(jsBareMatch[3]),
      });
      continue;
    }

    // 2. Python traceback: File "/path/to/app.py", line 42, in func_name
    const pyMatch = line.match(
      /^File\s+"([^"]+)",\s+line\s+(\d+)(?:,\s+in\s+(.+))?$/,
    );
    if (pyMatch) {
      pushFrame({
        raw: line,
        fileName: cleanFilePath(pyMatch[1]),
        lineNumber: Number(pyMatch[2]),
        columnNumber: null,
        functionName: pyMatch[3]?.trim() ?? null,
      });
      continue;
    }

    // 3. Java stack frame: at com.example.Service.process(Service.java:88)
    const javaMatch = line.match(
      /^at\s+([\w.$<>]+)\(([^():]+\.java):(\d+)\)$/,
    );
    if (javaMatch) {
      pushFrame({
        raw: line,
        functionName: javaMatch[1],
        fileName: javaMatch[2],
        lineNumber: Number(javaMatch[3]),
        columnNumber: null,
      });
      continue;
    }

    // 4. Next.js / TypeScript / GCC / Clang compiler format: ./src/app/page.tsx:14:9 or main.cpp:27:12: error:
    const compilerMatch = line.match(
      /^([.\w/\\@-]+\.(?:tsx?|jsx?|mjs|cjs|py|java|cpp|cc|cxx|h|hpp)):(\d+)(?::(\d+))?(?:\s|$|:)/,
    );
    if (compilerMatch) {
      pushFrame({
        raw: line,
        fileName: cleanFilePath(compilerMatch[1]),
        lineNumber: Number(compilerMatch[2]),
        columnNumber: compilerMatch[3] ? Number(compilerMatch[3]) : null,
        functionName: null,
      });
      continue;
    }

    // 5. TypeScript diagnostic format: src/utils/format.ts(18,5): error TS2339:
    const tscParenMatch = line.match(
      /^([.\w/\\@-]+\.(?:tsx?|jsx?))\((\d+),(\d+)\):\s*error\s+TS\d+/i,
    );
    if (tscParenMatch) {
      pushFrame({
        raw: line,
        fileName: cleanFilePath(tscParenMatch[1]),
        lineNumber: Number(tscParenMatch[2]),
        columnNumber: Number(tscParenMatch[3]),
        functionName: null,
      });
    }
  }

  return frames.slice(0, 12);
}

export function detectLanguage(
  log: string,
  hint: SupportedLanguage = 'auto',
  fileName?: string,
): Exclude<SupportedLanguage, 'auto'> | 'unknown' {
  if (hint !== 'auto') {
    return hint;
  }

  const lower = log.toLowerCase();
  const ext = fileName?.toLowerCase() ?? '';

  if (
    lower.includes('next.js') ||
    lower.includes('next/navigation') ||
    lower.includes('next/router') ||
    lower.includes('hydration failed') ||
    lower.includes("'use client'") ||
    lower.includes('"use client"') ||
    lower.includes('app router') ||
    lower.includes('.next/')
  ) {
    return 'nextjs';
  }

  if (
    lower.includes('react') ||
    lower.includes('invalid hook call') ||
    lower.includes('rendered more hooks') ||
    lower.includes('each child in a list should have a unique "key" prop') ||
    ext.endsWith('.tsx') ||
    ext.endsWith('.jsx')
  ) {
    return 'react';
  }

  if (
    lower.includes('traceback (most recent call last)') ||
    /file\s+"[^"]+\.py",\s+line\s+\d+/i.test(log) ||
    lower.includes('modulenotfounderror:') ||
    lower.includes('importerror:') ||
    lower.includes('indentationerror:') ||
    lower.includes('keyerror:') ||
    lower.includes('attributeerror:') ||
    ext.endsWith('.py')
  ) {
    return 'python';
  }

  if (
    lower.includes('java.lang.') ||
    lower.includes('nullpointerexception') ||
    /at\s+[\w.$]+\([\w]+\.java:\d+\)/.test(log) ||
    lower.includes('maven') ||
    lower.includes('gradle') ||
    ext.endsWith('.java')
  ) {
    return 'java';
  }

  if (
    lower.includes('segmentation fault') ||
    lower.includes('undefined reference to') ||
    /\.(cpp|cc|cxx|hpp|h):\d+:\d+:\s*(fatal\s+)?error:/i.test(log) ||
    lower.includes('std::') ||
    lower.includes('g++') ||
    lower.includes('clang++') ||
    /\.(cpp|cc|cxx|hpp|h)$/.test(ext)
  ) {
    return 'cpp';
  }

  if (
    /error\s+ts\d{4}:/i.test(log) ||
    /\.tsx?:\d+:\d+/.test(log) ||
    lower.includes('typescript') ||
    ext.endsWith('.ts')
  ) {
    return 'typescript';
  }

  if (
    lower.includes('node:internal/') ||
    lower.includes('err_module_not_found') ||
    lower.includes('econnrefused') ||
    lower.includes('express') ||
    lower.includes('process.nexttick') ||
    lower.includes('unhandledpromiserejection')
  ) {
    return 'nodejs';
  }

  if (
    lower.includes('typeerror:') ||
    lower.includes('referenceerror:') ||
    lower.includes('syntaxerror:') ||
    lower.includes('cannot read properties of undefined') ||
    lower.includes('cannot read properties of null') ||
    /\.m?jsx?:\d+:\d+/.test(log) ||
    ext.endsWith('.js')
  ) {
    return 'javascript';
  }

  return 'unknown';
}

export function classifyErrorCategory(log: string): {
  category: ErrorCategory;
  detectedErrorType: string | null;
  signals: string[];
} {
  const lower = log.toLowerCase();
  const signals: string[] = [];

  if (
    lower.includes('cannot read properties of undefined') ||
    lower.includes('cannot read property') && lower.includes('of undefined') ||
    lower.includes('undefined is not an object')
  ) {
    signals.push('Nullish property dereference on undefined');
    return {
      category: 'Cannot Read Properties of Undefined',
      detectedErrorType: 'TypeError: Cannot read properties of undefined',
      signals,
    };
  }

  if (
    lower.includes('nullpointerexception') ||
    lower.includes('java.lang.nullpointerexception') ||
    lower.includes('null reference') ||
    lower.includes('cannot read properties of null') ||
    (lower.includes('nonetype') && lower.includes('has no attribute'))
  ) {
    signals.push('Null reference / NoneType attribute access detected');
    return {
      category: 'Null Pointer Exception',
      detectedErrorType: lower.includes('nullpointerexception')
        ? 'java.lang.NullPointerException'
        : lower.includes('nonetype')
          ? 'AttributeError (NoneType)'
          : 'Null Reference Error',
      signals,
    };
  }

  if (
    lower.includes('module not found') ||
    lower.includes('cannot find module') ||
    lower.includes('err_module_not_found') ||
    lower.includes('modulenotfounderror') ||
    lower.includes("can't resolve")
  ) {
    signals.push('Missing package or unresolvable module path');
    return {
      category: 'Module Not Found',
      detectedErrorType: lower.includes('modulenotfounderror')
        ? 'ModuleNotFoundError'
        : 'MODULE_NOT_FOUND',
      signals,
    };
  }

  if (
    lower.includes('importerror') ||
    lower.includes('cannot use import statement outside a module') ||
    lower.includes('does not provide an export named') ||
    lower.includes('attempted import error') ||
    lower.includes('err_require_esm')
  ) {
    signals.push('ESM/CJS or named import mismatch');
    return {
      category: 'Import Errors',
      detectedErrorType: 'ImportError',
      signals,
    };
  }

  if (
    lower.includes('econnrefused') && (lower.includes('5432') || lower.includes('3306') || lower.includes('27017') || lower.includes('6379') || lower.includes('postgres') || lower.includes('mysql') || lower.includes('mongo') || lower.includes('prisma') || lower.includes('database')) ||
    lower.includes('prisma') && lower.includes('error') ||
    lower.includes('sequelize') ||
    lower.includes('mongoose') ||
    lower.includes('database connection') ||
    lower.includes('password authentication failed') ||
    lower.includes('operationalerror') ||
    lower.includes('too many connections')
  ) {
    signals.push('Database driver or connection string failure');
    return {
      category: 'Database Connection Errors',
      detectedErrorType: 'DatabaseConnectionError',
      signals,
    };
  }

  if (
    lower.includes('econnrefused') ||
    lower.includes('etimedout') ||
    lower.includes('enotfound') ||
    lower.includes('econnreset') ||
    lower.includes('fetch failed') ||
    lower.includes('network error') ||
    lower.includes('err_network') ||
    lower.includes('socket hang up') ||
    lower.includes('cors')
  ) {
    signals.push('Network transport, DNS, TLS, or CORS failure');
    return {
      category: 'Network Errors',
      detectedErrorType: 'NetworkError',
      signals,
    };
  }

  if (
    /\b(400|401|403|404|405|422|429|500|502|503|504)\b/.test(lower) &&
      (lower.includes('http') ||
        lower.includes('api') ||
        lower.includes('status') ||
        lower.includes('axios') ||
        lower.includes('fetch') ||
        lower.includes('response')) ||
    lower.includes('unexpected token < in json') ||
    lower.includes('is not valid json') ||
    lower.includes('api error') ||
    lower.includes('rate limit')
  ) {
    signals.push('HTTP/API status code or JSON payload mismatch');
    return {
      category: 'API Errors',
      detectedErrorType: 'APIResponseError',
      signals,
    };
  }

  if (
    lower.includes('syntaxerror') ||
    lower.includes('unexpected token') ||
    lower.includes('indentationerror') ||
    lower.includes('unterminated string') ||
    lower.includes('expected `;`') ||
    lower.includes("expected ';'") ||
    lower.includes('parsing error')
  ) {
    signals.push('Parser / syntax violation detected');
    return {
      category: 'SyntaxError',
      detectedErrorType: 'SyntaxError',
      signals,
    };
  }

  if (
    lower.includes('referenceerror') ||
    lower.includes('is not defined') ||
    lower.includes('nameerror') ||
    lower.includes('cannot access') && lower.includes('before initialization')
  ) {
    signals.push('Undeclared identifier or TDZ access');
    return {
      category: 'ReferenceError',
      detectedErrorType: lower.includes('nameerror') ? 'NameError' : 'ReferenceError',
      signals,
    };
  }

  if (
    lower.includes('typeerror') ||
    /error\s+ts\d{4}:/i.test(log) ||
    lower.includes('is not a function') ||
    lower.includes('is not iterable') ||
    lower.includes('incompatible types')
  ) {
    signals.push('Type mismatch or invalid operation on value');
    return {
      category: 'TypeError',
      detectedErrorType: /error\s+ts\d{4}:/i.test(log) ? 'TypeScript Type Error' : 'TypeError',
      signals,
    };
  }

  if (
    lower.includes('build failed') ||
    lower.includes('failed to compile') ||
    lower.includes('webpack') ||
    lower.includes('turbopack') ||
    lower.includes('vite') ||
    lower.includes('undefined reference to') ||
    lower.includes('linker command failed') ||
    lower.includes('compilation failed') ||
    lower.includes('tsc')
  ) {
    signals.push('Bundler, compiler, or linker build failure');
    return {
      category: 'Build Errors',
      detectedErrorType: 'BuildError',
      signals,
    };
  }

  signals.push('General runtime exception or application crash');
  const genericMatch = log.match(/^([A-Z][A-Za-z0-9_.]*(?:Error|Exception|Fault))/m);
  return {
    category: 'Runtime Errors',
    detectedErrorType: genericMatch ? genericMatch[1] : null,
    signals,
  };
}

export function extractDetectedFacts(
  log: string,
  hint: SupportedLanguage = 'auto',
  uploadedFileName?: string,
): DetectedFacts {
  const stackFrames = extractStackFrames(log);
  const detectedLanguage = detectLanguage(log, hint, uploadedFileName);
  const { category, detectedErrorType, signals } = classifyErrorCategory(log);

  // Pick the first user-space stack frame; if none, fall back to the first parsed frame.
  const primaryFrame =
    stackFrames.find((frame) => isUserSpaceFrame(frame.fileName)) ??
    stackFrames[0] ??
    null;

  if (primaryFrame?.fileName) {
    signals.push(`Extracted source location from log: ${primaryFrame.fileName}`);
  } else if (uploadedFileName) {
    signals.push(`Uploaded file context: ${uploadedFileName}`);
  } else {
    signals.push('No explicit filename or line number found in log');
  }

  return {
    detectedLanguage,
    detectedErrorType,
    errorCategory: category,
    likelyFileName: primaryFrame?.fileName ?? null,
    likelyLineNumber: primaryFrame?.lineNumber ?? null,
    likelyColumnNumber: primaryFrame?.columnNumber ?? null,
    stackFrames,
    signals,
  };
}
