'use client';

import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ClipboardCopy,
  Download,
  FileCode2,
  Info,
  Layers,
  Lightbulb,
  ListChecks,
  ShieldAlert,
  Terminal,
} from 'lucide-react';
import { SeverityBadge, SourceBadge } from '@/components/SeverityBadge';
import { useSettings } from '@/components/ThemeProvider';
import { formatAnalysisAsMarkdown } from '@/lib/storage';
import type { ErrorAnalysisResult } from '@/types/analysis';

interface AnalysisReportViewProps {
  result: ErrorAnalysisResult;
}

export function AnalysisReportView({ result }: AnalysisReportViewProps) {
  const { settings } = useSettings();
  const [copiedReport, setCopiedReport] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(formatAnalysisAsMarkdown(result));
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(result.correctedCodeExample);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDownload = (formatOverride?: 'markdown' | 'json') => {
    const format = formatOverride ?? settings.exportFormat;
    const isJson = format === 'json';
    const content = isJson
      ? JSON.stringify(result, null, 2)
      : formatAnalysisAsMarkdown(result);
    const blob = new Blob([content], {
      type: isJson ? 'application/json' : 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `buglens-report-${result.id.slice(0, 8)}.${isJson ? 'json' : 'md'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6" data-testid="analysis-report">
      {/* Header & Actions */}
      <div className="surface-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <SeverityBadge severity={result.severity} />
              <SourceBadge source={result.source} label={result.providerLabel} />
              <span className="inline-flex items-center rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 px-2.5 py-0.5 text-xs font-medium">
                {result.errorCategory}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight">
              {result.errorType}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {result.errorSummary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyReport}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-semibold hover:border-indigo-500/50 transition"
            >
              {copiedReport ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  Copied Analysis
                </>
              ) : (
                <>
                  <ClipboardCopy className="h-3.5 w-3.5" />
                  Copy Analysis
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-semibold hover:border-indigo-500/50 transition"
            >
              {copiedCode ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  Copied Fix
                </>
              ) : (
                <>
                  <FileCode2 className="h-3.5 w-3.5" />
                  Copy Fix
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleDownload()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition"
            >
              <Download className="h-3.5 w-3.5" />
              Download Report
            </button>
          </div>
        </div>

        {result.source === 'fallback' && result.fallbackReason && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-violet-500/30 bg-violet-500/10 p-3.5 text-xs sm:text-sm text-violet-800 dark:text-violet-200">
            <Info className="h-4 w-4 shrink-0 mt-0.5 text-violet-500" />
            <div>
              <strong>Rule-Based Fallback Notice:</strong> {result.fallbackReason}
            </div>
          </div>
        )}
      </div>

      {/* Deterministic Facts vs Suggestions Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Detected Facts */}
        <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              <Terminal className="h-4 w-4" />
              Detected Facts (From Log)
            </h3>
            <span className="text-[11px] rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-300 px-2 py-0.5 font-medium">
              Deterministic Parser
            </span>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="elevated-card rounded-xl p-3">
              <dt className="text-xs text-slate-500 dark:text-slate-400">
                Detected Language
              </dt>
              <dd className="mt-1 font-semibold capitalize">
                {result.detectedFacts.detectedLanguage}
              </dd>
            </div>
            <div className="elevated-card rounded-xl p-3">
              <dt className="text-xs text-slate-500 dark:text-slate-400">
                Error Signature
              </dt>
              <dd className="mt-1 font-semibold truncate">
                {result.detectedFacts.detectedErrorType ?? 'Generic Runtime Signal'}
              </dd>
            </div>
            <div className="elevated-card rounded-xl p-3">
              <dt className="text-xs text-slate-500 dark:text-slate-400">
                Likely File Name
              </dt>
              <dd className="mt-1 font-mono text-xs sm:text-sm font-semibold break-all">
                {result.likelyFileName ?? 'Not identifiable from supplied log'}
              </dd>
            </div>
            <div className="elevated-card rounded-xl p-3">
              <dt className="text-xs text-slate-500 dark:text-slate-400">
                Likely Line Number
              </dt>
              <dd className="mt-1 font-mono text-xs sm:text-sm font-semibold">
                {result.likelyLineNumber !== null
                  ? `Line ${result.likelyLineNumber}${
                      result.detectedFacts.likelyColumnNumber
                        ? `, Col ${result.detectedFacts.likelyColumnNumber}`
                        : ''
                    }`
                  : 'Not identifiable from supplied log'}
              </dd>
            </div>
          </dl>

          {result.detectedFacts.stackFrames.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Extracted Stack Frames ({result.detectedFacts.stackFrames.length})
              </p>
              <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                {result.detectedFacts.stackFrames.map((frame, idx) => (
                  <div
                    key={`${frame.raw}-${idx}`}
                    className="rounded-lg bg-slate-950/90 text-slate-200 px-3 py-2 font-mono text-xs border border-slate-800"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sky-400">
                        {frame.fileName ?? 'unknown'}
                        {frame.lineNumber ? `:${frame.lineNumber}` : ''}
                      </span>
                      {frame.functionName && (
                        <span className="text-violet-300">{frame.functionName}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Root Cause & Explanation */}
        <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              <ShieldAlert className="h-4 w-4" />
              Diagnosis ({result.source === 'ai' ? 'AI-Generated' : 'Rule-Based'})
            </h3>
            <span className="text-[11px] rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 px-2 py-0.5 font-medium">
              Suggestions
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Root Cause
              </h4>
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {result.rootCause}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Why This Error Occurred
              </h4>
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {result.whyItOccurred}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Step-by-Step Fix & Corrected Code */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
          <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <ListChecks className="h-4 w-4" />
            Step-by-Step Fix
          </h3>
          <ol className="space-y-3">
            {result.stepByStepFix.map((step, index) => (
              <li key={index} className="flex items-start gap-3 text-sm">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  {index + 1}
                </span>
                <span className="text-slate-700 dark:text-slate-200 leading-relaxed pt-0.5">
                  {step}
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
              <Layers className="h-4 w-4" />
              Corrected Code Example
            </h3>
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-500 hover:text-indigo-400 transition"
            >
              {copiedCode ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  Copied
                </>
              ) : (
                <>
                  <ClipboardCopy className="h-3.5 w-3.5" />
                  Copy Snippet
                </>
              )}
            </button>
          </div>
          <pre className="overflow-x-auto rounded-xl bg-[#050811] text-slate-100 p-4 font-mono text-xs sm:text-sm leading-relaxed border border-slate-800">
            <code>{result.correctedCodeExample}</code>
          </pre>
        </section>
      </div>

      {/* Prevention Tips */}
      <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-3">
        <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
          <Lightbulb className="h-4 w-4" />
          Prevention Tips
        </h3>
        <ul className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {result.preventionTips.map((tip, index) => (
            <li
              key={index}
              className="elevated-card rounded-xl p-3.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
            >
              {tip}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
