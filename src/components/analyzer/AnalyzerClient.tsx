'use client';

import React, { useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  Code2,
  FileText,
  Loader2,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { AnalysisReportView } from '@/components/AnalysisReportView';
import { MonacoCodeEditor } from '@/components/MonacoCodeEditor';
import { useSettings } from '@/components/ThemeProvider';
import { SITE_CONFIG, SUPPORTED_LANGUAGES } from '@/config/site';
import { SAMPLE_ERROR_PRESETS } from '@/lib/sample-errors';
import { saveAnalysisToHistory } from '@/lib/storage';
import {
  inferLanguageFromExtension,
  validateUploadedFile,
} from '@/lib/validation';
import type { ErrorAnalysisResult, SupportedLanguage } from '@/types/analysis';

export function AnalyzerClient() {
  const searchParams = useSearchParams();
  const { settings } = useSettings();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const demoId = searchParams.get('demo');
  const initialPreset = demoId
    ? (SAMPLE_ERROR_PRESETS.find((p) => p.id === demoId) ?? SAMPLE_ERROR_PRESETS[0])
    : null;

  const [errorLog, setErrorLog] = useState(() => initialPreset?.errorLog ?? '');
  const [sourceCode, setSourceCode] = useState(
    () => initialPreset?.sourceCode ?? '',
  );
  const [showSourcePanel, setShowSourcePanel] = useState(() =>
    Boolean(initialPreset?.sourceCode),
  );
  const [language, setLanguage] = useState<SupportedLanguage>(
    () => initialPreset?.language ?? settings.defaultLanguage,
  );
  const [uploadedFileName, setUploadedFileName] = useState<string | undefined>(
    undefined,
  );
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [result, setResult] = useState<ErrorAnalysisResult | null>(null);

  const handleLoadPreset = (presetId: string) => {
    const preset = SAMPLE_ERROR_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setValidationError(null);
    setErrorLog(preset.errorLog);
    setLanguage(preset.language);
    setUploadedFileName(undefined);
    if (preset.sourceCode) {
      setSourceCode(preset.sourceCode);
      setShowSourcePanel(true);
    } else {
      setSourceCode('');
    }
  };

  const handleFileSelection = async (file: File | null) => {
    if (!file) return;
    setValidationError(null);

    const check = validateUploadedFile({
      name: file.name,
      size: file.size,
      type: file.type,
    });

    if (!check.valid) {
      setValidationError(check.error ?? 'Invalid file.');
      return;
    }

    try {
      const text = await file.text();
      if (text.length > SITE_CONFIG.limits.maxLogCharacters) {
        setValidationError(
          `File content exceeds ${SITE_CONFIG.limits.maxLogCharacters.toLocaleString()} characters.`,
        );
        return;
      }

      const inferred = inferLanguageFromExtension(file.name);
      const isCodeExtension = [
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
      ].includes(check.extension ?? '');

      setUploadedFileName(file.name);
      if (inferred !== 'auto') {
        setLanguage(inferred);
      }

      // If user uploads a source code file and already has an error log, put it into sourceCode panel;
      // otherwise put it into errorLog (or both if empty).
      if (isCodeExtension && errorLog.trim().length > 0) {
        setSourceCode(text);
        setShowSourcePanel(true);
      } else {
        setErrorLog(text);
      }
    } catch {
      setValidationError('Unable to read the selected file.');
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const trimmed = errorLog.trim();
    if (trimmed.length < 5) {
      setValidationError(
        'Please paste an error log or upload a log file (minimum 5 characters).',
      );
      return;
    }
    if (trimmed.length > SITE_CONFIG.limits.maxLogCharacters) {
      setValidationError(
        `Error log cannot exceed ${SITE_CONFIG.limits.maxLogCharacters.toLocaleString()} characters.`,
      );
      return;
    }

    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          errorLog: trimmed,
          sourceCode: sourceCode.trim() ? sourceCode : undefined,
          language,
          fileName: uploadedFileName,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setValidationError(data.error ?? 'Error analysis failed.');
        return;
      }

      const typedResult = data as ErrorAnalysisResult;
      setResult(typedResult);
      if (settings.saveHistoryLocally) {
        saveAnalysisToHistory(typedResult);
      }
    } catch {
      setValidationError(
        'Network error while contacting the BugLens analyzer API. Please try again.',
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const selectedLangMeta =
    SUPPORTED_LANGUAGES.find((l) => l.id === language) ?? SUPPORTED_LANGUAGES[0];

  return (
    <div className="space-y-6">
      {/* Sample Presets */}
      <div className="surface-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Quick Sample Error Logs
          </p>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Supports JS, TS, Python, Java, C++, Node.js, React &amp; Next.js
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_ERROR_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleLoadPreset(preset.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-medium hover:border-indigo-500/60 hover:text-indigo-500 transition"
            >
              <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-bold text-indigo-500">
                {preset.badge}
              </span>
              <span>{preset.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Input Form */}
      <form onSubmit={handleAnalyze} className="surface-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="language-select"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Target Language / Runtime
            </label>
            <select
              id="language-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm font-medium focus:border-indigo-500 focus:outline-none"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.label} — {lang.description}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Upload Log or Source File (Max {SITE_CONFIG.limits.maxFileSizeLabel})
            </span>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const dropped = e.dataTransfer.files?.[0] ?? null;
                void handleFileSelection(dropped);
              }}
              className={`flex items-center justify-between gap-3 rounded-xl border border-dashed px-3.5 py-2 transition ${
                isDragging
                  ? 'border-indigo-500 bg-indigo-500/10'
                  : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <UploadCloud className="h-4 w-4 shrink-0 text-indigo-500" />
                <span className="truncate text-xs text-slate-600 dark:text-slate-300">
                  {uploadedFileName
                    ? `Loaded: ${uploadedFileName}`
                    : 'Drop .log, .txt, .ts, .py, .java, .cpp'}
                </span>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept={SITE_CONFIG.allowedUploadExtensions.join(',')}
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  void handleFileSelection(file);
                  e.target.value = '';
                }}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="shrink-0 rounded-lg bg-slate-200 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold hover:bg-indigo-600 hover:text-white transition"
              >
                Choose File
              </button>
            </div>
          </div>
        </div>

        {/* Error Log Textarea */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="error-log-input"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              <FileText className="h-3.5 w-3.5" />
              Error Log / Stack Trace
            </label>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {errorLog.length.toLocaleString()} /{' '}
              {SITE_CONFIG.limits.maxLogCharacters.toLocaleString()} chars
            </span>
          </div>
          <textarea
            id="error-log-input"
            value={errorLog}
            onChange={(e) => setErrorLog(e.target.value)}
            rows={10}
            placeholder="Paste your stack trace, build failure, compiler diagnostic, API error, or runtime log here..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#050811] text-slate-100 p-4 font-mono text-xs sm:text-sm leading-relaxed placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        {/* Optional Source Code Toggle & Monaco Editor */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setShowSourcePanel((prev) => !prev)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-500 hover:text-indigo-400 transition"
          >
            <Code2 className="h-4 w-4" />
            {showSourcePanel
              ? 'Hide Relevant Source Code Panel'
              : 'Add Relevant Source Code (Optional)'}
          </button>

          {showSourcePanel && (
            <div className="space-y-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Providing the failing function or file helps narrow down the root
                cause and produces more accurate code examples.
              </p>
              <MonacoCodeEditor
                value={sourceCode}
                onChange={setSourceCode}
                language={selectedLangMeta.monacoLanguage}
                height="220px"
              />
            </div>
          )}
        </div>

        {validationError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-sm text-rose-600 dark:text-rose-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Submit Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              setErrorLog('');
              setSourceCode('');
              setUploadedFileName(undefined);
              setValidationError(null);
              setResult(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Input
          </button>

          <button
            type="submit"
            disabled={isAnalyzing}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:opacity-95 disabled:opacity-60 transition"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing Error Log...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Analyze Error
              </>
            )}
          </button>
        </div>
      </form>

      {/* Loading Animation Card */}
      {isAnalyzing && (
        <div className="surface-card rounded-2xl p-8 text-center space-y-3 animate-pulse">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-500">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
          <h3 className="text-base font-bold">Inspecting Stack Frames &amp; Root Cause</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Extracting deterministic log signals and generating structured fix steps...
          </p>
        </div>
      )}

      {/* Analysis Result */}
      {!isAnalyzing && result && <AnalysisReportView result={result} />}
    </div>
  );
}
