import { SITE_CONFIG } from '@/config/site';
import type {
  DashboardStats,
  ErrorAnalysisResult,
  ErrorCategory,
  UserSettings,
} from '@/types/analysis';

const HISTORY_KEY = 'buglens.history.v1';
const SETTINGS_KEY = 'buglens.settings.v1';
const EMPTY_HISTORY: ErrorAnalysisResult[] = [];

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'dark',
  defaultLanguage: 'auto',
  exportFormat: 'markdown',
  saveHistoryLocally: true,
};

let cachedHistoryRaw: string | null = null;
let cachedHistoryValue: ErrorAnalysisResult[] = EMPTY_HISTORY;
const historyListeners = new Set<() => void>();

let cachedSettingsRaw: string | null = null;
let cachedSettingsValue: UserSettings = DEFAULT_SETTINGS;
const settingsListeners = new Set<() => void>();

function notifyHistoryListeners(): void {
  historyListeners.forEach((listener) => listener());
}

function notifySettingsListeners(): void {
  settingsListeners.forEach((listener) => listener());
}

export function subscribeAnalysisHistory(listener: () => void): () => void {
  historyListeners.add(listener);
  if (typeof window !== 'undefined') {
    const onStorage = (e: StorageEvent) => {
      if (e.key === HISTORY_KEY) listener();
    };
    window.addEventListener('storage', onStorage);
    return () => {
      historyListeners.delete(listener);
      window.removeEventListener('storage', onStorage);
    };
  }
  return () => {
    historyListeners.delete(listener);
  };
}

export function getAnalysisHistorySnapshot(): ErrorAnalysisResult[] {
  if (!isBrowser()) return EMPTY_HISTORY;
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (raw === cachedHistoryRaw) return cachedHistoryValue;
    cachedHistoryRaw = raw;
    if (!raw) {
      cachedHistoryValue = EMPTY_HISTORY;
      return cachedHistoryValue;
    }
    const parsed = JSON.parse(raw);
    cachedHistoryValue = Array.isArray(parsed)
      ? (parsed as ErrorAnalysisResult[])
      : EMPTY_HISTORY;
    return cachedHistoryValue;
  } catch {
    return EMPTY_HISTORY;
  }
}

export function getEmptyHistorySnapshot(): ErrorAnalysisResult[] {
  return EMPTY_HISTORY;
}

export function subscribeUserSettings(listener: () => void): () => void {
  settingsListeners.add(listener);
  if (typeof window !== 'undefined') {
    const onStorage = (e: StorageEvent) => {
      if (e.key === SETTINGS_KEY) listener();
    };
    window.addEventListener('storage', onStorage);
    return () => {
      settingsListeners.delete(listener);
      window.removeEventListener('storage', onStorage);
    };
  }
  return () => {
    settingsListeners.delete(listener);
  };
}

export function getUserSettingsSnapshot(): UserSettings {
  if (!isBrowser()) return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (raw === cachedSettingsRaw) return cachedSettingsValue;
    cachedSettingsRaw = raw;
    if (!raw) {
      cachedSettingsValue = DEFAULT_SETTINGS;
      return cachedSettingsValue;
    }
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    cachedSettingsValue = {
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      defaultLanguage: parsed.defaultLanguage ?? DEFAULT_SETTINGS.defaultLanguage,
      exportFormat: parsed.exportFormat === 'json' ? 'json' : 'markdown',
      saveHistoryLocally:
        typeof parsed.saveHistoryLocally === 'boolean'
          ? parsed.saveHistoryLocally
          : true,
    };
    return cachedSettingsValue;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function getDefaultSettingsSnapshot(): UserSettings {
  return DEFAULT_SETTINGS;
}

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function loadAnalysisHistory(): ErrorAnalysisResult[] {
  return getAnalysisHistorySnapshot();
}

export function saveAnalysisToHistory(item: ErrorAnalysisResult): ErrorAnalysisResult[] {
  if (!isBrowser()) return [];
  const current = loadAnalysisHistory().filter((existing) => existing.id !== item.id);
  const next = [item, ...current].slice(0, SITE_CONFIG.limits.maxHistoryItems);
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(HISTORY_KEY, serialized);
    cachedHistoryRaw = serialized;
    cachedHistoryValue = next;
    notifyHistoryListeners();
  } catch {
    // Ignore storage quota errors gracefully
  }
  return next;
}

export function deleteAnalysisFromHistory(id: string): ErrorAnalysisResult[] {
  if (!isBrowser()) return [];
  const next = loadAnalysisHistory().filter((item) => item.id !== id);
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(HISTORY_KEY, serialized);
    cachedHistoryRaw = serialized;
    cachedHistoryValue = next;
    notifyHistoryListeners();
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function clearAnalysisHistory(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(HISTORY_KEY);
    cachedHistoryRaw = null;
    cachedHistoryValue = EMPTY_HISTORY;
    notifyHistoryListeners();
  } catch {
    // Ignore storage errors
  }
}

export function loadUserSettings(): UserSettings {
  return getUserSettingsSnapshot();
}

export function saveUserSettings(settings: UserSettings): void {
  if (!isBrowser()) return;
  try {
    const serialized = JSON.stringify(settings);
    window.localStorage.setItem(SETTINGS_KEY, serialized);
    cachedSettingsRaw = serialized;
    cachedSettingsValue = settings;
    notifySettingsListeners();
  } catch {
    // Ignore storage errors
  }
}

export function computeDashboardStats(items: ErrorAnalysisResult[]): DashboardStats {
  let criticalCount = 0;
  let warningCount = 0;
  let infoCount = 0;
  let aiCount = 0;
  let fallbackCount = 0;

  const categoryCounts = new Map<ErrorCategory, number>();
  const languageCounts = new Map<string, number>();

  for (const item of items) {
    if (item.severity === 'critical') criticalCount++;
    else if (item.severity === 'warning') warningCount++;
    else infoCount++;

    if (item.source === 'ai') aiCount++;
    else fallbackCount++;

    categoryCounts.set(
      item.errorCategory,
      (categoryCounts.get(item.errorCategory) ?? 0) + 1,
    );

    const lang =
      item.detectedFacts.detectedLanguage !== 'unknown'
        ? item.detectedFacts.detectedLanguage
        : item.language;
    languageCounts.set(lang, (languageCounts.get(lang) ?? 0) + 1);
  }

  const topCategories = Array.from(categoryCounts.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const topLanguages = Array.from(languageCounts.entries())
    .map(([language, count]) => ({ language, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    totalAnalyses: items.length,
    criticalCount,
    warningCount,
    infoCount,
    aiCount,
    fallbackCount,
    topCategories,
    topLanguages,
  };
}

export function formatAnalysisAsMarkdown(result: ErrorAnalysisResult): string {
  const locationLine = result.likelyFileName
    ? `${result.likelyFileName}${result.likelyLineNumber ? `:${result.likelyLineNumber}` : ''}`
    : 'Not identifiable from supplied log';

  return [
    `# BugLens Error Analysis Report`,
    ``,
    `- **Report ID:** ${result.id}`,
    `- **Generated:** ${new Date(result.createdAt).toLocaleString()}`,
    `- **Analysis Engine:** ${result.providerLabel} (${result.source === 'ai' ? 'AI-Generated' : 'Rule-Based Fallback'})`,
    `- **Severity:** ${result.severity.toUpperCase()}`,
    `- **Error Type:** ${result.errorType}`,
    `- **Category:** ${result.errorCategory}`,
    ``,
    `## Detected Facts (Deterministic)`,
    `- **Detected Language:** ${result.detectedFacts.detectedLanguage}`,
    `- **Likely File / Line:** ${locationLine}`,
    ...(result.detectedFacts.signals.length > 0
      ? result.detectedFacts.signals.map((s) => `- **Signal:** ${s}`)
      : []),
    ``,
    `## Analysis Summary (${result.source === 'ai' ? 'AI Suggestions' : 'Rule-Based Suggestions'})`,
    result.errorSummary,
    ``,
    `## Root Cause`,
    result.rootCause,
    ``,
    `## Why This Error Occurred`,
    result.whyItOccurred,
    ``,
    `## Step-by-Step Fix`,
    ...result.stepByStepFix.map((step, i) => `${i + 1}. ${step}`),
    ``,
    `## Corrected Code Example`,
    '```',
    result.correctedCodeExample,
    '```',
    ``,
    `## Prevention Tips`,
    ...result.preventionTips.map((tip) => `- ${tip}`),
  ].join('\n');
}
