'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  Eye,
  History,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { AnalysisReportView } from '@/components/AnalysisReportView';
import { SeverityBadge, SourceBadge } from '@/components/SeverityBadge';
import { ERROR_CATEGORIES } from '@/config/site';
import {
  clearAnalysisHistory,
  deleteAnalysisFromHistory,
  getAnalysisHistorySnapshot,
  getEmptyHistorySnapshot,
  subscribeAnalysisHistory,
} from '@/lib/storage';
import type { ErrorAnalysisResult, SeverityLevel } from '@/types/analysis';

export function HistoryClient() {
  const items = useSyncExternalStore(
    subscribeAnalysisHistory,
    getAnalysisHistorySnapshot,
    getEmptyHistorySnapshot,
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'all' | SeverityLevel>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [selected, setSelected] = useState<ErrorAnalysisResult | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (severityFilter !== 'all' && item.severity !== severityFilter) {
        return false;
      }
      if (categoryFilter !== 'all' && item.errorCategory !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.errorSummary.toLowerCase().includes(q) ||
        item.errorType.toLowerCase().includes(q) ||
        item.errorCategory.toLowerCase().includes(q) ||
        (item.likelyFileName ?? '').toLowerCase().includes(q) ||
        item.inputPreview.toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, severityFilter, categoryFilter]);

  const handleDelete = (id: string) => {
    deleteAnalysisFromHistory(id);
    if (selected?.id === id) setSelected(null);
  };

  const handleClearAll = () => {
    clearAnalysisHistory();
    setSelected(null);
    setConfirmClear(false);
  };

  return (
    <div className="space-y-6">
      {/* Privacy Information Banner */}
      <div className="surface-card rounded-2xl p-4 sm:p-5 flex items-start gap-3 border-emerald-500/20">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div className="text-xs sm:text-sm space-y-1">
          <p className="font-semibold text-emerald-600 dark:text-emerald-400">
            Local-First Privacy Notice
          </p>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Your analysis history is saved strictly inside your browser&apos;s{' '}
            <code className="font-mono text-xs">localStorage</code>. BugLens does
            not maintain an external user database of your logs, and you can delete
            individual reports or clear all records at any time.
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search errors, filenames, summaries..."
              aria-label="Search analysis history"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-9 pr-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <select
            value={severityFilter}
            onChange={(e) =>
              setSeverityFilter(e.target.value as 'all' | SeverityLevel)
            }
            aria-label="Filter by severity"
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="warning">Warning</option>
            <option value="info">Informational</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by error category"
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="all">All Error Categories</option>
            {ERROR_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            Showing {filteredItems.length} of {items.length} saved report(s)
          </span>
          {items.length > 0 && (
            <div className="flex items-center gap-2">
              {confirmClear ? (
                <>
                  <span className="text-rose-500 font-medium">
                    Confirm clear all?
                  </span>
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-500"
                  >
                    Yes, Clear All
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1 text-rose-500 hover:text-rose-400 font-semibold"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear All History
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Records List or Empty State */}
      {filteredItems.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-500">
            <History className="h-6 w-6" />
          </div>
          <h3 className="text-base font-bold">
            {items.length === 0
              ? 'No analysis history yet'
              : 'No matching reports found'}
          </h3>
          <p className="mx-auto max-w-md text-sm text-slate-500 dark:text-slate-400">
            {items.length === 0
              ? 'Run an error analysis to automatically store structured debugging reports here for quick lookup.'
              : 'Try adjusting your search keywords or severity/category filters.'}
          </p>
          {items.length === 0 && (
            <div className="pt-2">
              <Link
                href="/analyze"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Analyze First Error
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="surface-card rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 hover:border-indigo-500/40 transition"
            >
              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <SeverityBadge severity={item.severity} />
                  <SourceBadge source={item.source} />
                  <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium">
                    {item.errorCategory}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {new Date(item.createdAt).toLocaleString()}
                  </span>
                </div>
                <h3 className="text-base font-bold truncate">{item.errorType}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                  {item.errorSummary}
                </p>
                {item.likelyFileName && (
                  <p className="font-mono text-xs text-sky-600 dark:text-sky-400">
                    Location: {item.likelyFileName}
                    {item.likelyLineNumber ? `:${item.likelyLineNumber}` : ''}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setSelected(item)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition"
                >
                  <Eye className="h-3.5 w-3.5" />
                  View Report
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  aria-label={`Delete report ${item.errorType}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-500/20 transition"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Detailed historical analysis report"
        >
          <div className="relative max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-[var(--bg-primary)] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold">Detailed Analysis Report</h3>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close report modal"
                className="rounded-lg p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <AnalysisReportView result={selected} />
          </div>
        </div>
      )}
    </div>
  );
}
