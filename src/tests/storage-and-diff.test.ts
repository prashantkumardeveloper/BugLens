import { beforeEach, describe, expect, it } from 'vitest';
import { computeLineDiff } from '@/lib/diff';
import {
  clearAnalysisHistory,
  computeDashboardStats,
  deleteAnalysisFromHistory,
  formatAnalysisAsMarkdown,
  loadAnalysisHistory,
  saveAnalysisToHistory,
} from '@/lib/storage';
import { runFallbackErrorAnalysis } from '@/services/fallback-analyzer';
import { extractDetectedFacts } from '@/lib/error-parser';

describe('computeLineDiff', () => {
  it('detects added, removed, and unchanged lines', () => {
    const diff = computeLineDiff('var a = 1;\nreturn a;', 'const a = 1;\nreturn a;');
    expect(diff.some((d) => d.type === 'removed' && d.content === 'var a = 1;')).toBe(true);
    expect(diff.some((d) => d.type === 'added' && d.content === 'const a = 1;')).toBe(true);
    expect(diff.some((d) => d.type === 'unchanged' && d.content === 'return a;')).toBe(true);
  });
});

describe('localStorage history & stats', () => {
  beforeEach(() => {
    clearAnalysisHistory();
  });

  it('saves, loads, computes stats, exports markdown, and deletes records', () => {
    const log = "TypeError: Cannot read properties of undefined (reading 'name')";
    const facts = extractDetectedFacts(log, 'javascript');
    const item = runFallbackErrorAnalysis({
      errorLog: log,
      language: 'javascript',
      facts,
    });

    saveAnalysisToHistory(item);
    const loaded = loadAnalysisHistory();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].id).toBe(item.id);

    const stats = computeDashboardStats(loaded);
    expect(stats.totalAnalyses).toBe(1);
    expect(stats.criticalCount).toBe(1);
    expect(stats.fallbackCount).toBe(1);

    const md = formatAnalysisAsMarkdown(item);
    expect(md).toContain('# BugLens Error Analysis Report');
    expect(md).toContain('Not identifiable from supplied log');

    const afterDelete = deleteAnalysisFromHistory(item.id);
    expect(afterDelete).toHaveLength(0);
  });
});
