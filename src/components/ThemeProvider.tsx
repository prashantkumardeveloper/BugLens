'use client';

import React, { createContext, useContext, useEffect, useSyncExternalStore } from 'react';
import {
  getDefaultSettingsSnapshot,
  getUserSettingsSnapshot,
  saveUserSettings,
  subscribeUserSettings,
} from '@/lib/storage';
import type { UserSettings } from '@/types/analysis';

interface SettingsContextValue {
  settings: UserSettings;
  updateSettings: (partial: Partial<UserSettings>) => void;
  toggleTheme: () => void;
  mounted: boolean;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);
const emptySubscribe = () => () => {};

function applyThemeClass(theme: 'dark' | 'light') {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
    root.classList.remove('light');
  } else {
    root.classList.remove('dark');
    root.classList.add('light');
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const settings = useSyncExternalStore(
    subscribeUserSettings,
    getUserSettingsSnapshot,
    getDefaultSettingsSnapshot,
  );
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  useEffect(() => {
    applyThemeClass(settings.theme);
  }, [settings.theme]);

  const updateSettings = (partial: Partial<UserSettings>) => {
    const next = { ...settings, ...partial };
    saveUserSettings(next);
    applyThemeClass(next.theme);
  };

  const toggleTheme = () => {
    updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
  };

  return (
    <SettingsContext.Provider
      value={{ settings, updateSettings, toggleTheme, mounted }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used inside ThemeProvider');
  }
  return ctx;
}
