'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  ClipboardCopy,
  Code2,
  GitCompare,
  Info,
  Lightbulb,
  Loader2,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { MonacoCodeEditor } from '@/components/MonacoCodeEditor';
import { SourceBadge } from '@/components/SeverityBadge';
import { SUPPORTED_LANGUAGES } from '@/config/site';
import { computeLineDiff } from '@/lib/diff';
import { SAMPLE_DEBUG_CODE } from '@/lib/sample-errors';
import type { CodeDebugResult, SupportedLanguage } from '@/types/analysis';

type DebugLanguage = Exclude<SupportedLanguage, 'auto'>;

const DEBUG_LANGUAGES = SUPPORTED_LANGUAGES.filter(
  (lang): lang is (typeof SUPPORTED_LANGUAGES)[number] & { id: DebugLanguage } =>
    lang.id !== 'auto',
);

export function CodeDebuggerClient() {
  const [language, setLanguage] = useState<DebugLanguage>('typescript');
  const [sourceCode, setSourceCode] = useState(SAMPLE_DEBUG_CODE.typescript.code);
  const [errorContext, setErrorContext] = useState(
    SAMPLE_DEBUG_CODE.typescript.errorContext,
  );
  const [isRunning, setIsRunning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<CodeDebugResult | null>(null);
  const [copiedFix, setCopiedFix] = useState(false);

  const selectedMeta =
    DEBUG_LANGUAGES.find((l) => l.id === language) ?? DEBUG_LANGUAGES[0];

  const diffLines = useMemo(() => {
    if (!result) return [];
    return computeLineDiff(result.originalCode, result.fixedCode);
  }, [result]);

  const handleLoadSample = (targetLang: DebugLanguage) => {
    const sample = SAMPLE_DEBUG_CODE[targetLang];
    setLanguage(targetLang);
    setSourceCode(sample.code);
    setErrorContext(sample.errorContext);
    setErrorMsg(null);
  };

  const handleDebug = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (sourceCode.trim().length < 5) {
      setErrorMsg('Please provide source code of at least 5 characters.');
      return;
    }

    setIsRunning(true);
    try {
      const res = await fetch('/api/debug', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceCode,
          language,
          errorContext: errorContext.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? 'Unable to debug the submitted code.');
        return;
      }
      setResult(data as CodeDebugResult);
    } catch {
      setErrorMsg('Network error while contacting the BugLens code debugger.');
    } finally {
      setIsRunning(false);
    }
  };

  const handleCopyFixed = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.fixedCode);
      setCopiedFix(true);
      setTimeout(() => setCopiedFix(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleDebug} className="surface-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="w-full sm:max-w-xs">
            <label
              htmlFor="debug-lang-select"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Programming Language
            </label>
            <select
              id="debug-lang-select"
              value={language}
              onChange={(e) => {
                const next = e.target.value as DebugLanguage;
                setLanguage(next);
              }}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm font-medium focus:border-indigo-500 focus:outline-none"
            >
              {DEBUG_LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => handleLoadSample(language)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold hover:border-indigo-500/50 transition"
          >
            <Code2 className="h-3.5 w-3.5 text-indigo-500" />
            Load Sample Bug ({selectedMeta.label})
          </button>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Source Code Input
          </label>
          <MonacoCodeEditor
            value={sourceCode}
            onChange={setSourceCode}
            language={selectedMeta.monacoLanguage}
            height="280px"
          />
        </div>

        <div>
          <label
            htmlFor="debug-error-context"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
          >
            Error Message or Bug Context (Optional)
          </label>
          <input
            id="debug-error-context"
            type="text"
            value={errorContext}
            onChange={(e) => setErrorContext(e.target.value)}
            placeholder="e.g. TypeError: Cannot read properties of undefined..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-sm text-rose-600 dark:text-rose-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isRunning}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:opacity-95 disabled:opacity-60 transition"
          >
            {isRunning ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Debugging Code...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Debug &amp; Compare Fix
              </>
            )}
          </button>
        </div>
      </form>

      {result && (
        <div className="space-y-6">
          {/* Summary & Fallback notice */}
          <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <SourceBadge source={result.source} label={result.providerLabel} />
                <span className="rounded-full border border-slate-200 dark:border-slate-700 px-2.5 py-0.5 text-xs font-medium capitalize">
                  {result.language}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyFixed}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition"
              >
                {copiedFix ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Copied Fixed Code
                  </>
                ) : (
                  <>
                    <ClipboardCopy className="h-3.5 w-3.5" />
                    Copy Fixed Code
                  </>
                )}
              </button>
            </div>
            <h3 className="text-lg font-bold">{result.summary}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {result.explanation}
            </p>
            {result.source === 'fallback' && result.fallbackReason && (
              <div className="flex items-start gap-2 rounded-xl border border-violet-500/30 bg-violet-500/10 p-3 text-xs text-violet-700 dark:text-violet-200">
                <Info className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{result.fallbackReason}</span>
              </div>
            )}
          </div>

          {/* Code Diff View */}
          <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                <GitCompare className="h-4 w-4" />
                Original vs Suggested Fix Diff
              </h3>
              <div className="flex items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1 text-rose-400">
                  <span className="h-2.5 w-2.5 rounded-xs bg-rose-500/40" />
                  Removed
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-400">
                  <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500/40" />
                  Added
                </span>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#050811] font-mono text-xs sm:text-sm">
              {diffLines.map((line, idx) => {
                const bgClass =
                  line.type === 'removed'
                    ? 'bg-rose-500/15 text-rose-200'
                    : line.type === 'added'
                      ? 'bg-emerald-500/15 text-emerald-200'
                      : 'text-slate-300';
                const symbol =
                  line.type === 'removed' ? '-' : line.type === 'added' ? '+' : ' ';
                return (
                  <div
                    key={idx}
                    className={`flex items-start px-3 py-0.5 leading-6 ${bgClass}`}
                  >
                    <span className="w-9 shrink-0 select-none text-right pr-2 text-slate-500">
                      {line.lineNumberOld ?? ''}
                    </span>
                    <span className="w-9 shrink-0 select-none text-right pr-3 text-slate-500">
                      {line.lineNumberNew ?? ''}
                    </span>
                    <span className="w-4 shrink-0 select-none font-bold">
                      {symbol}
                    </span>
                    <span className="whitespace-pre">{line.content}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Highlighted Changes & Issues */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-3">
              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                <Wrench className="h-4 w-4" />
                Highlighted Changes
              </h3>
              <div className="space-y-3">
                {result.highlights.map((item, idx) => (
                  <div key={idx} className="elevated-card rounded-xl p-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold">{item.title}</span>
                      <span className="rounded bg-indigo-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-500">
                        {item.lineRange}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                      {item.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  <Lightbulb className="h-4 w-4" />
                  Issues &amp; Prevention Tips
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                  {result.issuesFound.map((issue, i) => (
                    <li key={i} className="elevated-card rounded-xl p-3">
                      {issue}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Prevention Recommendations
                </p>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 list-disc pl-5">
                  {result.preventionTips.map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
