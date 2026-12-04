import type { Metadata } from 'next';
import { AppShell } from '@/components/AppShell';
import { SettingsClient } from '@/components/settings/SettingsClient';

export const metadata: Metadata = {
  title: 'Settings',
};

export default function SettingsPage() {
  return (
    <AppShell
      title="Settings"
      subtitle="Theme preferences, defaults, server AI diagnostics, and local storage management"
    >
      <SettingsClient />
    </AppShell>
  );
}
