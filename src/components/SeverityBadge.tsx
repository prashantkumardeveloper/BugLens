import React from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Bot,
  Cpu,
  Info,
} from 'lucide-react';
import type { AnalysisSource, SeverityLevel } from '@/types/analysis';

export function SeverityBadge({ severity }: { severity: SeverityLevel }) {
  if (severity === 'critical') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-xs font-semibold text-rose-500 dark:text-rose-400">
        <AlertOctagon className="h-3.5 w-3.5" />
        Critical
      </span>
    );
  }
  if (severity === 'warning') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
        <AlertTriangle className="h-3.5 w-3.5" />
        Warning
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-xs font-semibold text-sky-600 dark:text-sky-400">
      <Info className="h-3.5 w-3.5" />
      Informational
    </span>
  );
}

export function SourceBadge({
  source,
  label,
}: {
  source: AnalysisSource;
  label?: string;
}) {
  if (source === 'ai') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
        <Bot className="h-3.5 w-3.5" />
        {label ?? 'AI-Powered Analysis'}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-0.5 text-xs font-semibold text-violet-600 dark:text-violet-300">
      <Cpu className="h-3.5 w-3.5" />
      {label ?? 'Local Rule-Based Fallback'}
    </span>
  );
}
