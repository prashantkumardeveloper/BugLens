import type { Metadata } from 'next';
import { AppShell } from '@/components/AppShell';
import { CodeDebuggerClient } from '@/components/debugger/CodeDebuggerClient';

export const metadata: Metadata = {
  title: 'Code Debugger',
};

export default function DebuggerPage() {
  return (
    <AppShell
      title="Code Debugging Assistant"
      subtitle="Inspect source snippets, compare original vs fixed diffs, and understand every change"
    >
      <CodeDebuggerClient />
    </AppShell>
  );
}
