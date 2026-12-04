import React from 'react';
import Link from 'next/link';
import { Mail, Phone } from 'lucide-react';
import { BugLensLogo } from '@/components/BugLensLogo';
import { SITE_CONFIG } from '@/config/site';

export function SiteFooter() {
  const { developer } = SITE_CONFIG;

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white/70 dark:bg-[#060913]/90 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <BugLensLogo showTagline size="sm" />
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xs leading-relaxed">
              {SITE_CONFIG.shortDescription}
            </p>
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              {developer.attribution}
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Workspace
            </h4>
            <ul className="grid grid-cols-2 gap-2 text-sm text-slate-600 dark:text-slate-300">
              <li>
                <Link href="/dashboard" className="hover:text-indigo-500 transition">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="/analyze" className="hover:text-indigo-500 transition">
                  Analyze Error
                </Link>
              </li>
              <li>
                <Link href="/debugger" className="hover:text-indigo-500 transition">
                  Code Debugger
                </Link>
              </li>
              <li>
                <Link href="/history" className="hover:text-indigo-500 transition">
                  History
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-indigo-500 transition">
                  About
                </Link>
              </li>
              <li>
                <Link href="/settings" className="hover:text-indigo-500 transition">
                  Settings
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Developer Contact
            </h4>
            <div className="space-y-2 text-sm">
              <p className="font-medium text-slate-800 dark:text-slate-200">
                {developer.name}
              </p>
              <a
                href={developer.emailHref}
                className="flex items-center gap-2 text-slate-600 dark:text-slate-400 hover:text-indigo-500 transition break-all"
              >
                <Mail className="h-4 w-4 shrink-0 text-indigo-500" />
                <span>{developer.email}</span>
              </a>
              <a
                href={developer.mobileHref}
                className="flex items-center gap-2 text-slate-600 dark:text-slate-400 hover:text-sky-500 transition"
              >
                <Phone className="h-4 w-4 shrink-0 text-sky-500" />
                <span>{developer.mobile}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>
            © 2026 {SITE_CONFIG.name}. {developer.attribution}.
          </p>
          <p>Built with Next.js, TypeScript, Tailwind CSS &amp; Server-Side AI.</p>
        </div>
      </div>
    </footer>
  );
}
