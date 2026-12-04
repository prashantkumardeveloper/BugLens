import { randomUUID } from 'node:crypto';
import type {
  CodeChangeHighlight,
  CodeDebugResult,
  DebugCodeRequestPayload,
  DetectedFacts,
  ErrorAnalysisResult,
  ErrorCategory,
  SeverityLevel,
  SupportedLanguage,
} from '@/types/analysis';

interface CategoryTemplate {
  severity: SeverityLevel;
  defaultErrorType: string;
  summary: (facts: DetectedFacts) => string;
  rootCause: string;
  whyItOccurred: string;
  steps: string[];
  codeExample: (lang: string) => string;
  preventionTips: string[];
}

function formatLocationContext(facts: DetectedFacts): string {
  if (facts.likelyFileName && facts.likelyLineNumber) {
    return `at ${facts.likelyFileName}:${facts.likelyLineNumber}`;
  }
  if (facts.likelyFileName) {
    return `in ${facts.likelyFileName}`;
  }
  return 'in the submitted log';
}

const CATEGORY_TEMPLATES: Record<ErrorCategory, CategoryTemplate> = {
  'Cannot Read Properties of Undefined': {
    severity: 'critical',
    defaultErrorType: 'TypeError: Cannot read properties of undefined',
    summary: (facts) =>
      `Attempted to access a property or method on an undefined value ${formatLocationContext(facts)}.`,
    rootCause:
      'An object, API response field, array element, or React state value was undefined at the point of property dereferencing.',
    whyItOccurred:
      'Asynchronous data had not resolved yet, an optional field was omitted by an API payload, or a parent variable was not initialized before accessing nested properties.',
    steps: [
      'Inspect the exact variable immediately before the failing property access in the stack frame.',
      'Add optional chaining (?.) and nullish coalescing (??) or an explicit guard before reading nested properties.',
      'Ensure initial component or function state uses safe default values instead of leaving objects undefined.',
      'Validate external API payloads with a schema validator (e.g., Zod) before consuming nested fields.',
    ],
    codeExample: (lang) =>
      lang === 'python'
        ? `user_name = (response.get("user") or {}).get("name", "Guest")`
        : `// Guard against undefined before accessing nested properties\nconst userName = response?.user?.name ?? 'Guest';\n\nif (!response?.user) {\n  throw new Error('Expected user object in response payload');\n}`,
    preventionTips: [
      'Enable TypeScript strictNullChecks and noUncheckedIndexedAccess.',
      'Define explicit default values for async state and optional function parameters.',
      'Write unit tests covering empty, null, and partial API responses.',
    ],
  },
  TypeError: {
    severity: 'critical',
    defaultErrorType: 'TypeError',
    summary: (facts) =>
      `A value did not match the expected type for the attempted operation ${formatLocationContext(facts)}.`,
    rootCause:
      'Code attempted to call a non-function, iterate over a non-iterable, or pass an incompatible argument type.',
    whyItOccurred:
      'Runtime data type diverged from what the function expected—commonly caused by unawaited Promises, incorrect destructuring, or untyped JSON responses.',
    steps: [
      'Verify the runtime type of the operand or function being invoked at the failing expression.',
      'If working with async functions, confirm the call is preceded by await so you are not operating on a Promise object.',
      'Check imports to make sure default vs named exports match how the symbol is called.',
      'Add runtime type checks or TypeScript interfaces at module boundaries.',
    ],
    codeExample: (lang) =>
      lang === 'python'
        ? `def calculate_total(items: list[float]) -> float:\n    if not isinstance(items, list):\n        raise TypeError("items must be a list of numbers")\n    return sum(float(x) for x in items)`
        : `// Ensure async data is awaited and typed before calling array methods\nconst items = await fetchItems();\nif (!Array.isArray(items)) {\n  return [];\n}\nreturn items.map((item) => item.id);`,
    preventionTips: [
      'Enable strict TypeScript compiler checks across all source files.',
      'Validate inputs at API and function boundaries before processing.',
      'Use Array.isArray() or typeof guards before invoking type-specific methods.',
    ],
  },
  ReferenceError: {
    severity: 'critical',
    defaultErrorType: 'ReferenceError',
    summary: (facts) =>
      `Referenced an undeclared variable or accessed a binding before initialization ${formatLocationContext(facts)}.`,
    rootCause:
      'An identifier was used without being declared in the current lexical scope, or was accessed in the Temporal Dead Zone (TDZ) before let/const initialization.',
    whyItOccurred:
      'Common causes include missing imports, typos in variable names, referencing browser globals like window/document inside Server Components, or using a const/let variable before its declaration.',
    steps: [
      'Check the identifier spelling and confirm it is declared or imported in the file.',
      'If running in Next.js App Router, guard browser-only globals (window, localStorage) inside useEffect or Client Components.',
      'Move variable declarations above any code path that references them to avoid Temporal Dead Zone errors.',
    ],
    codeExample: () =>
      `// Guard browser globals in SSR / Next.js environments\n'use client';\nimport { useEffect, useState } from 'react';\n\nexport function useStoredToken() {\n  const [token, setToken] = useState<string | null>(null);\n  useEffect(() => {\n    setToken(window.localStorage.getItem('token'));\n  }, []);\n  return token;\n}`,
    preventionTips: [
      'Enable ESLint no-undef and @typescript-eslint/no-use-before-define rules.',
      'Keep browser API access inside Client Components or typeof window !== "undefined" checks.',
    ],
  },
  SyntaxError: {
    severity: 'critical',
    defaultErrorType: 'SyntaxError',
    summary: (facts) =>
      `Code failed to parse due to invalid syntax or malformed JSON/tokens ${formatLocationContext(facts)}.`,
    rootCause:
      'The parser encountered an unexpected token, unclosed delimiter, invalid indentation, or malformed JSON string.',
    whyItOccurred:
      'A missing bracket, stray comma, unescaped quote, mixed tabs/spaces (Python), or calling JSON.parse() on an HTML error response caused parsing to abort.',
    steps: [
      'Inspect the line reported by the parser and the line immediately above it for unclosed brackets, quotes, or missing commas.',
      'If caused by JSON.parse(), verify the HTTP response Content-Type is application/json before parsing.',
      'Run your formatter/linter (Prettier, ESLint, or Ruff) to pinpoint the exact token mismatch.',
    ],
    codeExample: () =>
      `// Safely parse JSON payloads from HTTP responses\nconst text = await response.text();\ntry {\n  return JSON.parse(text);\n} catch {\n  throw new Error(\`Expected JSON response, received: \${text.slice(0, 120)}\`);\n}`,
    preventionTips: [
      'Configure format-on-save and editor bracket pair highlighting.',
      'Always wrap JSON.parse() in try/catch when parsing external payloads.',
    ],
  },
  'Module Not Found': {
    severity: 'critical',
    defaultErrorType: 'ModuleNotFoundError',
    summary: (facts) =>
      `The runtime or bundler could not locate a required module or package ${formatLocationContext(facts)}.`,
    rootCause:
      'The referenced dependency is not installed, the relative import path is wrong, or file casing does not match the filesystem.',
    whyItOccurred:
      'Either a package is missing from package.json / requirements.txt, the virtual environment is inactive, a tsconfig path alias is misconfigured, or Linux/CI case sensitivity rejected a mismatched import.',
    steps: [
      'Verify the exact package name and install it (e.g., npm install <pkg> or pip install <pkg>).',
      'Check the relative path and exact letter casing of local file imports.',
      'Confirm tsconfig.json paths (e.g., @/*) match your directory structure and restart the dev server.',
    ],
    codeExample: () =>
      `# Reinstall dependencies cleanly if node_modules is out of sync\nrm -rf node_modules .next\nnpm install\n\n# Or install the missing package explicitly\nnpm install <missing-package-name>`,
    preventionTips: [
      'Keep package.json and lockfiles committed together when adding dependencies.',
      'Avoid importing server-only Node modules inside client bundles.',
    ],
  },
  'Null Pointer Exception': {
    severity: 'critical',
    defaultErrorType: 'NullPointerException',
    summary: (facts) =>
      `A null or None reference was dereferenced ${formatLocationContext(facts)}.`,
    rootCause:
      'An object reference evaluated to null / None at runtime when a method or field access was executed.',
    whyItOccurred:
      'A lookup returned no match, dependency injection failed to initialize a field, or an optional value was used without a null guard.',
    steps: [
      'Check which variable on the failing line can return null (e.g., map lookup, DB query, or optional parameter).',
      'Add explicit null checks or use Optional / safe navigation operators before dereferencing.',
      'Ensure class fields and dependencies are initialized via constructors.',
    ],
    codeExample: (lang) =>
      lang === 'java'
        ? `// Use Objects.requireNonNull or Optional to prevent NullPointerException\nString email = Optional.ofNullable(user)\n    .map(User::getEmail)\n    .orElse("unknown@example.com");`
        : `if (record is None):\n    raise ValueError("Requested record was not found")\nreturn record.id`,
    preventionTips: [
      'Prefer returning Optional<T> (Java) or explicit union types over raw null.',
      'Validate constructor arguments and service lookups early (fail fast).',
    ],
  },
  'Import Errors': {
    severity: 'warning',
    defaultErrorType: 'ImportError',
    summary: (facts) =>
      `Module import resolution or export binding failed ${formatLocationContext(facts)}.`,
    rootCause:
      'The imported symbol name does not match the module export, there is a circular dependency, or CommonJS/ESM module formats conflict.',
    whyItOccurred:
      'Using named import syntax for a default export (or vice versa), circular imports leaving an export undefined at load time, or importing an ESM-only package via require().',
    steps: [
      'Inspect the target module to verify whether the symbol is a named export or default export.',
      'Check for circular imports between modules and extract shared types/helpers into a separate file.',
      'Align module format settings in package.json ("type": "module") and tsconfig.json.',
    ],
    codeExample: () =>
      `// Match named vs default exports accurately\n// If exporting: export function parseLogs() {}\nimport { parseLogs } from '@/lib/error-parser';\n\n// Avoid circular imports by moving shared types into src/types/`,
    preventionTips: [
      'Keep shared interfaces in dedicated types files to break circular import chains.',
      'Use ESLint import rules to catch unresolved or cyclic imports during editing.',
    ],
  },
  'Database Connection Errors': {
    severity: 'critical',
    defaultErrorType: 'DatabaseConnectionError',
    summary: (facts) =>
      `Application failed to connect or authenticate with the database ${formatLocationContext(facts)}.`,
    rootCause:
      'The database server is unreachable, credentials or connection string are invalid, SSL/TLS settings mismatch, or the connection pool is exhausted.',
    whyItOccurred:
      'Environment variables (DATABASE_URL) may be missing or pointing to localhost when the database is stopped, or serverless functions created too many concurrent connections.',
    steps: [
      'Confirm the database service is running and reachable on the configured host and port.',
      'Verify DATABASE_URL, username, password, database name, and SSL query parameters in .env.local.',
      'Reuse a singleton database client / connection pool in development to avoid exhausting connections on hot reload.',
    ],
    codeExample: () =>
      `// Singleton client pattern for Node.js / Next.js hot reloads\nconst globalForDb = globalThis as unknown as { dbPool?: Pool };\n\nexport const dbPool =\n  globalForDb.dbPool ??\n  createPool({ connectionString: process.env.DATABASE_URL });\n\nif (process.env.NODE_ENV !== 'production') {\n  globalForDb.dbPool = dbPool;\n}`,
    preventionTips: [
      'Validate required database environment variables at application startup.',
      'Configure connection pool limits and exponential backoff retries for transient outages.',
    ],
  },
  'API Errors': {
    severity: 'warning',
    defaultErrorType: 'APIResponseError',
    summary: (facts) =>
      `An HTTP API request returned an error status or invalid response payload ${formatLocationContext(facts)}.`,
    rootCause:
      'The upstream endpoint rejected the request (4xx auth/validation/not-found) or failed internally (5xx), or returned non-JSON content.',
    whyItOccurred:
      'Missing authorization headers, malformed request body, expired API token, rate limiting (429), or unhandled server exception on the API route.',
    steps: [
      'Inspect the HTTP status code, request URL, method, and response body returned by the API.',
      'Verify authentication tokens/headers are passed server-side and have not expired.',
      'Check response.ok before calling response.json() and surface structured error messages.',
    ],
    codeExample: () =>
      `const res = await fetch('/api/analyze', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify(payload),\n});\n\nif (!res.ok) {\n  const err = await res.json().catch(() => ({ message: res.statusText }));\n  throw new Error(err.message || \`Request failed with status \${res.status}\`);\n}`,
    preventionTips: [
      'Always check response.ok and handle 4xx/5xx responses gracefully in callers.',
      'Validate API request bodies on the server with Zod and return clear status codes.',
    ],
  },
  'Network Errors': {
    severity: 'warning',
    defaultErrorType: 'NetworkError',
    summary: (facts) =>
      `Network transport, DNS lookup, timeout, or CORS check failed ${formatLocationContext(facts)}.`,
    rootCause:
      'The client or server could not establish a TCP/HTTPS connection to the target host within the timeout window, or a browser CORS policy blocked the request.',
    whyItOccurred:
      'Target service is offline, DNS hostname is incorrect, firewall/proxy blocked outbound traffic, or a browser called an external origin lacking Access-Control-Allow-Origin headers.',
    steps: [
      'Verify the target URL hostname, port, and protocol (http vs https).',
      'If occurring in a browser, proxy external API calls through a Next.js Route Handler to avoid CORS restrictions and keep secrets server-side.',
      'Add AbortSignal.timeout() and retry logic with backoff for transient network failures.',
    ],
    codeExample: () =>
      `// Use AbortSignal.timeout for resilient server-side fetch calls\nconst response = await fetch(endpoint, {\n  signal: AbortSignal.timeout(8000),\n});`,
    preventionTips: [
      'Set explicit timeouts on all outbound HTTP calls.',
      'Route third-party API requests through server-side endpoints instead of direct browser calls.',
    ],
  },
  'Build Errors': {
    severity: 'critical',
    defaultErrorType: 'BuildError',
    summary: (facts) =>
      `Compilation, type-checking, or bundling failed during the build step ${formatLocationContext(facts)}.`,
    rootCause:
      'TypeScript type mismatches, invalid Next.js Server/Client Component boundaries, missing Suspense around useSearchParams(), or linker errors prevented a clean build.',
    whyItOccurred:
      'Code that passed loose runtime checks failed strict build-time verification, or client-only hooks were imported inside a Server Component.',
    steps: [
      'Read the first compiler error in the log—later errors are often cascading side effects.',
      'In Next.js App Router, add "use client" to files using React hooks or event handlers, and wrap useSearchParams() in <Suspense>.',
      'Run npx tsc --noEmit and npm run lint locally to fix all static diagnostics before rebuilding.',
    ],
    codeExample: () =>
      `import { Suspense } from 'react';\n\nexport default function Page() {\n  return (\n    <Suspense fallback={<div>Loading...</div>}>\n      <ClientContent />\n    </Suspense>\n  );\n}`,
    preventionTips: [
      'Run typecheck and production build checks locally before committing.',
      'Keep Server Components and Client Components cleanly separated.',
    ],
  },
  'Runtime Errors': {
    severity: 'warning',
    defaultErrorType: 'RuntimeError',
    summary: (facts) =>
      `An unhandled runtime exception occurred during execution ${formatLocationContext(facts)}.`,
    rootCause:
      'An unexpected state, unhandled Promise rejection, out-of-bounds access, or resource limit triggered a runtime failure.',
    whyItOccurred:
      'Edge-case inputs or asynchronous failures were not caught by error boundaries or try/catch handlers.',
    steps: [
      'Locate the top application frame in the stack trace and reproduce the input that triggered it.',
      'Wrap risky async operations in try/catch blocks and attach React Error Boundaries around UI subtrees.',
      'Log structured context (without secrets) to narrow down the failing state transition.',
    ],
    codeExample: () =>
      `export async function safeExecute<T>(fn: () => Promise<T>): Promise<[T | null, Error | null]> {\n  try {\n    return [await fn(), null];\n  } catch (error) {\n    return [null, error instanceof Error ? error : new Error(String(error))];\n  }\n}`,
    preventionTips: [
      'Add boundary validation and explicit error handling around async workflows.',
      'Cover edge-case inputs with automated Vitest unit tests.',
    ],
  },
  Other: {
    severity: 'info',
    defaultErrorType: 'DiagnosticNotice',
    summary: (facts) =>
      `Diagnostic log analyzed ${formatLocationContext(facts)}.`,
    rootCause:
      'The submitted log does not match a standard fatal crash signature, or represents an informational/warning event.',
    whyItOccurred:
      'Logs may contain deprecation notices, configuration warnings, or custom application messages.',
    steps: [
      'Review the highlighted signal lines in the log for warning codes or deprecated API names.',
      'Include the surrounding stack trace or source code if more context is needed.',
    ],
    codeExample: () =>
      `// Log structured context for easier future diagnostics\nconsole.warn('[AppWarning]', { module: 'service', detail: 'Check configuration' });`,
    preventionTips: [
      'Use structured JSON logging with severity levels in production.',
    ],
  },
};

export function runFallbackErrorAnalysis(params: {
  errorLog: string;
  language: SupportedLanguage;
  facts: DetectedFacts;
  fileName?: string;
  fallbackReason?: string;
}): ErrorAnalysisResult {
  const { errorLog, language, facts, fileName, fallbackReason } = params;
  const template = CATEGORY_TEMPLATES[facts.errorCategory] ?? CATEGORY_TEMPLATES['Runtime Errors'];
  const langForExample =
    facts.detectedLanguage !== 'unknown'
      ? facts.detectedLanguage
      : language === 'auto'
        ? 'typescript'
        : language;

  // Determine severity: warnings/deprecations downgrade if clearly marked warning
  const lower = errorLog.toLowerCase();
  let severity: SeverityLevel = template.severity;
  if (
    (lower.includes('warn') || lower.includes('deprecated')) &&
    !lower.includes('error') &&
    !lower.includes('exception') &&
    !lower.includes('failed')
  ) {
    severity = 'warning';
  } else if (lower.includes('info:') && !lower.includes('error')) {
    severity = 'info';
  }

  return {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    source: 'fallback',
    providerLabel: 'Local Rule-Based Fallback Analyzer',
    fallbackReason,
    language,
    errorSummary: template.summary(facts),
    errorType: facts.detectedErrorType ?? template.defaultErrorType,
    errorCategory: facts.errorCategory,
    severity,
    rootCause: template.rootCause,
    likelyFileName: facts.likelyFileName,
    likelyLineNumber: facts.likelyLineNumber,
    whyItOccurred: template.whyItOccurred,
    stepByStepFix: template.steps,
    correctedCodeExample: template.codeExample(langForExample),
    preventionTips: template.preventionTips,
    detectedFacts: facts,
    inputPreview: errorLog.split('\n').slice(0, 4).join('\n').slice(0, 280),
    fileName,
  };
}

/**
 * Deterministic rule-based code debugger when no AI provider key is configured.
 * Clearly labeled as local rule-based fallback.
 */
export function runFallbackCodeDebug(
  payload: DebugCodeRequestPayload,
  fallbackReason?: string,
): CodeDebugResult {
  const { sourceCode, language, errorContext } = payload;
  const lines = sourceCode.split('\n');
  const updatedLines = [...lines];
  const issuesFound: string[] = [];
  const highlights: CodeChangeHighlight[] = [];
  const preventionTips: string[] = [];

  for (let i = 0; i < updatedLines.length; i++) {
    const line = updatedLines[i];
    const lineNum = i + 1;

    // Rule 1: var usage in JS/TS/React/Next/Node
    if (
      ['javascript', 'typescript', 'react', 'nextjs', 'nodejs'].includes(language) &&
      /^\s*var\s+/.test(line)
    ) {
      updatedLines[i] = line.replace(/^(\s*)var\s+/, '$1const ');
      issuesFound.push(`Line ${lineNum}: Replaced function-scoped 'var' with block-scoped 'const'.`);
      highlights.push({
        lineRange: `Line ${lineNum}`,
        title: 'Block-scoped declaration',
        explanation: 'Using const/let prevents accidental hoisting and variable leakage bugs.',
      });
    }

    // Rule 2: Loose equality == / != in JS/TS
    if (
      ['javascript', 'typescript', 'react', 'nextjs', 'nodejs'].includes(language) &&
      /[^=!<>]==[^=]/.test(line)
    ) {
      updatedLines[i] = updatedLines[i].replace(/([^=!<>])==([^=])/g, '$1===$2');
      issuesFound.push(`Line ${lineNum}: Replaced loose equality (==) with strict equality (===).`);
      highlights.push({
        lineRange: `Line ${lineNum}`,
        title: 'Strict equality check',
        explanation: 'Prevents unexpected type coercion bugs such as "" == 0 or null == undefined.',
      });
    }

    // Rule 3: fetch() without checking response.ok
    if (
      ['javascript', 'typescript', 'react', 'nextjs', 'nodejs'].includes(language) &&
      /\bfetch\s*\(/.test(line) &&
      !sourceCode.includes('.ok')
    ) {
      issuesFound.push(`Line ${lineNum}: fetch() call does not verify response.ok before reading body.`);
      highlights.push({
        lineRange: `Line ${lineNum}`,
        title: 'Validate HTTP status on fetch()',
        explanation: 'fetch() does not reject on HTTP 4xx/5xx statuses; check response.ok explicitly.',
      });
    }

    // Rule 4: JSON.parse without try/catch
    if (
      ['javascript', 'typescript', 'react', 'nextjs', 'nodejs'].includes(language) &&
      /JSON\.parse\s*\(/.test(line) &&
      !sourceCode.includes('try')
    ) {
      issuesFound.push(`Line ${lineNum}: JSON.parse() is not wrapped in a try/catch block.`);
      highlights.push({
        lineRange: `Line ${lineNum}`,
        title: 'Guard JSON.parse() against malformed input',
        explanation: 'Invalid JSON throws a SyntaxError at runtime and crashes unguarded execution.',
      });
    }

    // Rule 5: Python bare except or mutable default arg
    if (language === 'python' && /^\s*except\s*:/.test(line)) {
      updatedLines[i] = line.replace(/^(\s*)except\s*:/, '$1except Exception as exc:');
      issuesFound.push(`Line ${lineNum}: Replaced bare 'except:' with 'except Exception as exc:'.`);
      highlights.push({
        lineRange: `Line ${lineNum}`,
        title: 'Avoid bare except clauses',
        explanation: 'Bare except catches SystemExit and KeyboardInterrupt; catch Exception instead.',
      });
    }

    if (language === 'python' && /def\s+\w+\([^)]*=\s*(\[\]|\{\})/.test(line)) {
      issuesFound.push(`Line ${lineNum}: Mutable default argument ([] or {}) detected in function signature.`);
      highlights.push({
        lineRange: `Line ${lineNum}`,
        title: 'Mutable default parameter',
        explanation: 'Use None as the default and initialize a new list/dict inside the function body.',
      });
    }

    // Rule 6: React .map without key prop heuristic
    if (
      (language === 'react' || language === 'nextjs') &&
      /\.map\s*\(/.test(line) &&
      !sourceCode.includes('key=')
    ) {
      issuesFound.push(`Line ${lineNum}: List rendering via .map() appears to be missing a unique key prop.`);
      highlights.push({
        lineRange: `Line ${lineNum}`,
        title: 'Add stable React key prop',
        explanation: 'Each JSX element returned from .map() requires a stable, unique key prop.',
      });
    }

    // Rule 7: Java string == comparison
    if (language === 'java' && /\w+\s*==\s*"[^"]*"/.test(line)) {
      updatedLines[i] = line.replace(/(\w+)\s*==\s*("[^"]*")/, '$2.equals($1)');
      issuesFound.push(`Line ${lineNum}: Replaced String '==' reference check with null-safe .equals().`);
      highlights.push({
        lineRange: `Line ${lineNum}`,
        title: 'Null-safe String equality',
        explanation: 'In Java, == compares object references rather than string contents.',
      });
    }
  }

  let fixedCode = updatedLines.join('\n');

  // If no automated line transform changed the code, add helpful guard/guidance comments without fabricating fake fixes
  if (fixedCode === sourceCode) {
    const commentPrefix = language === 'python' ? '#' : '//';
    const contextHint = errorContext
      ? `${commentPrefix} Context: ${errorContext.split('\n')[0].slice(0, 120)}\n`
      : '';
    if (issuesFound.length === 0) {
      issuesFound.push(
        'No deterministic syntax/anti-pattern rule matched automatically. Configure an AI API key in .env.local for deep semantic refactoring.',
      );
      highlights.push({
        lineRange: 'Full Snippet',
        title: 'Manual / AI review recommended',
        explanation:
          'Local rule checks passed without common anti-patterns. Add GEMINI_API_KEY or OPENAI_API_KEY for context-aware code fixes.',
      });
    }
    fixedCode = `${contextHint}${commentPrefix} Local Rule-Based Review: Verify null/undefined guards, async error handling, and input types.\n${sourceCode}`;
  }

  preventionTips.push(
    'Enable strict compiler/linter rules (TypeScript strict mode, ESLint, Ruff, or SpotBugs).',
    'Write unit tests covering null, empty, and error-path inputs.',
    'Keep external API and database calls wrapped in structured error handling.',
  );

  return {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    source: 'fallback',
    providerLabel: 'Local Rule-Based Fallback Debugger',
    fallbackReason,
    language,
    summary:
      issuesFound.length > 0
        ? `Rule-based scan identified ${issuesFound.length} finding(s) in your ${language} snippet.`
        : `Completed local rule-based inspection on your ${language} snippet.`,
    issuesFound,
    originalCode: sourceCode,
    fixedCode,
    highlights,
    explanation:
      'Analysis performed locally using BugLens deterministic static rules (no AI API key configured). Review each highlighted change carefully before applying to production.',
    preventionTips,
  };
}
