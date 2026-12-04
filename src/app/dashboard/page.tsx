import type { Metadata } from 'next';
import { AppShell } from '@/components/AppShell';
import { DashboardClient } from '@/components/dashboard/DashboardClient';

export const metadata: Metadata = {
  title: 'Dashboard',
};

export default function DashboardPage() {
  return (
    <AppShell
      title="Dashboard"
      subtitle="Error metrics, severity breakdown, and recent debugging sessions"
    >
      <DashboardClient />
    </AppShell>
  );
}
