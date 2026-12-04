'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { useSettings } from '@/components/ThemeProvider';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="flex h-64 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950/60 text-xs text-slate-400">
      Loading Monaco code editor...
    </div>
  ),
});

interface MonacoCodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language?: string;
  height?: string;
  readOnly?: boolean;
}

export function MonacoCodeEditor({
  value,
  onChange,
  language = 'typescript',
  height = '280px',
  readOnly = false,
}: MonacoCodeEditorProps) {
  const { settings } = useSettings();

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
      <MonacoEditor
        height={height}
        language={language}
        theme={settings.theme === 'dark' ? 'vs-dark' : 'vs'}
        value={value}
        onChange={(val) => onChange(val ?? '')}
        options={{
          minimap: { enabled: false },
          fontSize: 13,
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          wordWrap: 'on',
          readOnly,
          padding: { top: 12, bottom: 12 },
        }}
      />
    </div>
  );
}
