'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import {
  CheckCircle2,
  Cpu,
  Database,
  Moon,
  Shield,
  Sun,
  Trash2,
} from 'lucide-react';
import { useSettings } from '@/components/ThemeProvider';
import { SUPPORTED_LANGUAGES } from '@/config/site';
import {
  clearAnalysisHistory,
  getAnalysisHistorySnapshot,
  getEmptyHistorySnapshot,
  subscribeAnalysisHistory,
} from '@/lib/storage';
import type { HealthStatus, SupportedLanguage } from '@/types/analysis';

export function SettingsClient() {
  const { settings, updateSettings } = useSettings();
  const history = useSyncExternalStore(
    subscribeAnalysisHistory,
    getAnalysisHistorySnapshot,
    getEmptyHistorySnapshot,
  );
  const historyCount = history.length;
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [clearedToast, setClearedToast] = useState(false);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: HealthStatus | null) => {
        if (data) setHealth(data);
      })
      .catch(() => {});
  }, []);

  const handleClearStorage = () => {
    clearAnalysisHistory();
    setClearedToast(true);
    setTimeout(() => setClearedToast(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Appearance & Preferences */}
      <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-5">
        <h2 className="text-base font-bold tracking-tight">
          Workspace Preferences
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Color Theme
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'dark' })}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                  settings.theme === 'dark'
                    ? 'border-indigo-500 bg-indigo-500/15 text-indigo-400'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <Moon className="h-4 w-4" />
                Dark
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'light' })}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                  settings.theme === 'light'
                    ? 'border-indigo-500 bg-indigo-500/15 text-indigo-600'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <Sun className="h-4 w-4" />
                Light
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="default-lang-setting"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Default Analyzer Language
            </label>
            <select
              id="default-lang-setting"
              value={settings.defaultLanguage}
              onChange={(e) =>
                updateSettings({
                  defaultLanguage: e.target.value as SupportedLanguage,
                })
              }
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm font-medium focus:border-indigo-500 focus:outline-none"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="export-format-setting"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Default Download Report Format
            </label>
            <select
              id="export-format-setting"
              value={settings.exportFormat}
              onChange={(e) =>
                updateSettings({
                  exportFormat: e.target.value as 'markdown' | 'json',
                })
              }
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm font-medium focus:border-indigo-500 focus:outline-none"
            >
              <option value="markdown">Markdown (.md)</option>
              <option value="json">Structured JSON (.json)</option>
            </select>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 p-4">
            <div>
              <p className="text-sm font-semibold">Auto-Save Analysis History</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Persist reports locally in browser storage
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.saveHistoryLocally}
              onChange={(e) =>
                updateSettings({ saveHistoryLocally: e.target.checked })
              }
              aria-label="Toggle auto-save analysis history"
              className="h-4 w-4 accent-indigo-600"
            />
          </div>
        </div>
      </section>

      {/* Server AI Provider Status */}
      <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Cpu className="h-5 w-5 text-indigo-500" />
          <h2 className="text-base font-bold tracking-tight">
            Server-Side AI Engine Configuration
          </h2>
        </div>

        <div className="elevated-card rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Status</p>
            <p className="mt-1 font-semibold">
              {health
                ? health.aiConfigured
                  ? 'AI Key Active'
                  : 'Local Fallback Active'
                : 'Checking...'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Provider</p>
            <p className="mt-1 font-semibold capitalize">
              {health?.activeProvider ?? '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Engine Model</p>
            <p className="mt-1 font-semibold truncate">
              {health?.modelLabel ?? '—'}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          <Shield className="h-4 w-4 shrink-0 mt-0.5 text-emerald-500" />
          <p>
            API keys (<code className="font-mono text-xs">GEMINI_API_KEY</code> or{' '}
            <code className="font-mono text-xs">OPENAI_API_KEY</code>) are read
            exclusively on the server via environment variables in{' '}
            <code className="font-mono text-xs">.env.local</code> and are never
            exposed to browser JavaScript.
          </p>
        </div>
      </section>

      {/* Local Storage Management */}
      <section className="surface-card rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Database className="h-4 w-4 text-sky-500" />
            Local History Storage
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Currently storing <strong>{historyCount}</strong> analysis report(s) in
            this browser.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {clearedToast && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500">
              <CheckCircle2 className="h-4 w-4" />
              Cleared
            </span>
          )}
          <button
            type="button"
            onClick={handleClearStorage}
            disabled={historyCount === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-500/20 disabled:opacity-50 transition"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Stored History
          </button>
        </div>
      </section>
    </div>
  );
}
