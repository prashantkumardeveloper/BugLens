'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, Moon, Sparkles, Sun, X } from 'lucide-react';
import { BugLensLogo } from '@/components/BugLensLogo';
import { useSettings } from '@/components/ThemeProvider';

export function LandingNavbar() {
  const { settings, toggleTheme, mounted } = useSettings();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-[var(--bg-primary)]/85 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="focus:outline-none">
          <BugLensLogo size="sm" />
        </Link>

        <nav
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap"
          aria-label="Landing navigation"
        >
          <a href="#how-it-works" className="hover:text-indigo-500 transition">
            How It Works
          </a>
          <a href="#features" className="hover:text-indigo-500 transition">
            Features
          </a>
          <a href="#languages" className="hover:text-indigo-500 transition">
            Languages
          </a>
          <a href="#contact" className="hover:text-indigo-500 transition">
            Contact
          </a>
          <Link href="/dashboard" className="hover:text-indigo-500 transition">
            Dashboard
          </Link>
        </nav>

        <div className="hidden lg:flex items-center gap-2.5 shrink-0 whitespace-nowrap">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            {mounted && settings.theme === 'light' ? (
              <Moon className="h-4 w-4 text-slate-700" />
            ) : (
              <Sun className="h-4 w-4 text-amber-400" />
            )}
          </button>
          <Link
            href="/analyze?demo=typeerror"
            className="rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold hover:border-indigo-500/60 transition"
          >
            Try Demo
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-500/20 hover:opacity-95 transition"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Get Started
          </Link>
        </div>

        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800"
          >
            {mounted && settings.theme === 'light' ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4 text-amber-400" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle mobile menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-[var(--bg-surface)] px-4 py-4 space-y-3">
          <div className="flex flex-col gap-2 text-sm font-medium">
            <a
              href="#how-it-works"
              onClick={() => setMenuOpen(false)}
              className="py-1.5"
            >
              How It Works
            </a>
            <a href="#features" onClick={() => setMenuOpen(false)} className="py-1.5">
              Features
            </a>
            <a href="#languages" onClick={() => setMenuOpen(false)} className="py-1.5">
              Supported Languages
            </a>
            <a href="#contact" onClick={() => setMenuOpen(false)} className="py-1.5">
              Contact &amp; Support
            </a>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2">
            <Link
              href="/analyze?demo=typeerror"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 py-2 text-center text-xs font-semibold"
            >
              Try Demo
            </Link>
            <Link
              href="/dashboard"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg bg-indigo-600 py-2 text-center text-xs font-semibold text-white"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
