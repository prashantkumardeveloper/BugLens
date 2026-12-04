import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { AppShell } from '@/components/AppShell';
import { AnalyzerClient } from '@/components/analyzer/AnalyzerClient';

export const metadata: Metadata = {
  title: 'Analyze Error',
};

export default function AnalyzePage() {
  return (
    <AppShell
      title="Error Log Analyzer"
      subtitle="Paste stack traces or upload log/source files for structured root-cause diagnosis"
    >
      <Suspense
        fallback={
          <div className="surface-card rounded-2xl p-8 text-sm text-slate-500">
            Loading Error Log Analyzer...
          </div>
        }
      >
        <AnalyzerClient />
      </Suspense>
    </AppShell>
  );
}
