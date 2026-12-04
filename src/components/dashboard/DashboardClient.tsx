'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  Bug,
  Code2,
  Eye,
  History,
  Info,
  Sparkles,
  X,
} from 'lucide-react';
import { AnalysisReportView } from '@/components/AnalysisReportView';
import { SeverityBadge, SourceBadge } from '@/components/SeverityBadge';
import {
  computeDashboardStats,
  getAnalysisHistorySnapshot,
  getEmptyHistorySnapshot,
  subscribeAnalysisHistory,
} from '@/lib/storage';
import type { ErrorAnalysisResult } from '@/types/analysis';

export function DashboardClient() {
  const history = useSyncExternalStore(
    subscribeAnalysisHistory,
    getAnalysisHistorySnapshot,
    getEmptyHistorySnapshot,
  );
  const [selectedReport, setSelectedReport] = useState<ErrorAnalysisResult | null>(
    null,
  );

  const stats = useMemo(() => computeDashboardStats(history), [history]);
  const recentItems = history.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Welcome / Quick Action Banner */}
      <div className="surface-card rounded-2xl p-6 sm:p-7 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-0 h-56 w-56 rounded-full bg-indigo-500/15 blur-3xl"
        />
        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-500 dark:text-indigo-400">
              Developer Diagnostics Overview
            </p>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              Track Bugs &amp; Inspect Root Causes Faster
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
              Paste stack traces, upload log files, or compare fixed code snippets.
              All diagnostics stored here stay private in your local browser storage.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/analyze"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:opacity-95 transition"
            >
              <Sparkles className="h-4 w-4" />
              Quick Analyze
            </Link>
            <Link
              href="/debugger"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm font-semibold hover:border-indigo-500/50 transition"
            >
              <Code2 className="h-4 w-4" />
              Code Debugger
            </Link>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="surface-card rounded-2xl p-5 flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Analyses
            </p>
            <p className="mt-2 text-3xl font-bold tracking-tight">
              {stats.totalAnalyses}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {stats.aiCount} AI · {stats.fallbackCount} Fallback
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-500">
            <Activity className="h-5 w-5" />
          </div>
        </div>

        <div className="surface-card rounded-2xl p-5 flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Critical Errors
            </p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-rose-500">
              {stats.criticalCount}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              High-priority crash traces
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/15 text-rose-500">
            <AlertOctagon className="h-5 w-5" />
          </div>
        </div>

        <div className="surface-card rounded-2xl p-5 flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Warnings
            </p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-amber-500">
              {stats.warningCount}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              API, import &amp; network alerts
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
            <AlertTriangle className="h-5 w-5" />
          </div>
        </div>

        <div className="surface-card rounded-2xl p-5 flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Informational
            </p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-sky-500">
              {stats.infoCount}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Diagnostic &amp; notice logs
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/15 text-sky-500">
            <Info className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Breakdown & Recent History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category & Language Breakdown */}
        <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-6">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Top Error Categories
            </h3>
            {stats.topCategories.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                Run an error analysis to see category distribution.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {stats.topCategories.map((item) => {
                  const pct = Math.round(
                    (item.count / Math.max(stats.totalAnalyses, 1)) * 100,
                  );
                  return (
                    <div key={item.category} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span className="truncate pr-2">{item.category}</span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {item.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-sky-400"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Languages Analyzed
            </h3>
            {stats.topLanguages.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                No language telemetry recorded yet.
              </p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {stats.topLanguages.map((lang) => (
                  <span
                    key={lang.language}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 text-xs font-medium capitalize"
                  >
                    <span>{lang.language}</span>
                    <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-bold text-indigo-500">
                      {lang.count}
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Analysis History */}
        <div className="lg:col-span-2 surface-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-bold tracking-tight">
              <History className="h-4 w-4 text-indigo-500" />
              Recent Analysis History
            </h3>
            <Link
              href="/history"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-500 hover:text-indigo-400 transition"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentItems.length === 0 ? (
            <div className="elevated-card rounded-2xl p-8 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-500">
                <Bug className="h-6 w-6" />
              </div>
              <h4 className="text-base font-semibold">No analyses recorded yet</h4>
              <p className="mx-auto max-w-md text-sm text-slate-500 dark:text-slate-400">
                Submit your first error log or test a sample crash preset in the Error
                Log Analyzer to populate live metrics and history.
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-2">
                <Link
                  href="/analyze?demo=typeerror"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Try Sample Analysis
                </Link>
                <Link
                  href="/analyze"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold hover:border-indigo-500/50 transition"
                >
                  Open Analyzer
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {recentItems.map((item) => (
                <div
                  key={item.id}
                  className="elevated-card rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:border-indigo-500/40 transition"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <SeverityBadge severity={item.severity} />
                      <SourceBadge source={item.source} />
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {new Date(item.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="font-semibold text-sm truncate">
                      {item.errorType}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                      {item.errorSummary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedReport(item)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold hover:border-indigo-500/50 shrink-0 transition"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Inspect
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Report Modal */}
      {selectedReport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Detailed analysis report"
        >
          <div className="relative max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-[var(--bg-primary)] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold">Saved Analysis Report</h3>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                aria-label="Close report modal"
                className="rounded-lg p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <AnalysisReportView result={selectedReport} />
          </div>
        </div>
      )}
    </div>
  );
}
