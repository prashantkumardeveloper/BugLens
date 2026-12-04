import type { Metadata } from 'next';
import { AppShell } from '@/components/AppShell';
import { HistoryClient } from '@/components/history/HistoryClient';

export const metadata: Metadata = {
  title: 'Analysis History',
};

export default function HistoryPage() {
  return (
    <AppShell
      title="Analysis History"
      subtitle="Search, inspect, export, and manage your locally stored error reports"
    >
      <HistoryClient />
    </AppShell>
  );
}
