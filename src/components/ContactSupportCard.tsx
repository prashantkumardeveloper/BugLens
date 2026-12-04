import React from 'react';
import { Code2, ExternalLink, Mail, Phone, ShieldCheck, User } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';

export function ContactSupportCard() {
  const { developer } = SITE_CONFIG;

  return (
    <div className="surface-card rounded-2xl p-6 sm:p-8 shadow-xl shadow-indigo-500/5 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-indigo-500/10 blur-3xl"
      />
      <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-3 max-w-xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-500 dark:text-indigo-300">
            <Code2 className="h-3.5 w-3.5" />
            <span>{developer.attribution}</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
            Contact &amp; Developer Support
          </h3>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Have feedback, feature requests, bug reports, or collaboration
            inquiries about {SITE_CONFIG.name}? Reach out directly to the
            developer.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-indigo-400" />
              Developer: <strong className="text-slate-800 dark:text-slate-200">{developer.name}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Open-source developer tool
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 min-w-[260px]">
          <a
            href={developer.emailHref}
            className="group flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 px-4 py-3.5 transition hover:border-indigo-500/50 hover:bg-indigo-500/5"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-500 dark:text-indigo-400">
              <Mail className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Email Support
              </p>
              <p className="truncate text-sm font-medium group-hover:text-indigo-500 dark:group-hover:text-indigo-300 transition">
                {developer.email}
              </p>
            </div>
          </a>

          <a
            href={developer.mobileHref}
            className="group flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 px-4 py-3.5 transition hover:border-sky-500/50 hover:bg-sky-500/5"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 text-sky-500 dark:text-sky-400">
              <Phone className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Direct Mobile
              </p>
              <p className="text-sm font-medium group-hover:text-sky-500 dark:group-hover:text-sky-300 transition">
                {developer.mobile}
              </p>
            </div>
          </a>

          <a
            href={developer.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="sm:col-span-2 lg:col-span-1 flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 px-4 py-3 text-sm font-medium transition hover:border-violet-500/50 hover:bg-violet-500/5"
          >
            <span>GitHub Repository ({developer.githubUsername})</span>
            <ExternalLink className="h-4 w-4 text-slate-400 shrink-0" />
          </a>
        </div>
      </div>
    </div>
  );
}
