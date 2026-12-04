import type { Metadata } from 'next';
import { Cpu, Layers, Lock, Terminal } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { ContactSupportCard } from '@/components/ContactSupportCard';
import { ERROR_CATEGORIES, SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  title: 'About',
};

export default function AboutPage() {
  return (
    <AppShell
      title="About BugLens"
      subtitle="Architecture, privacy guarantees, supported error categories, and developer details"
    >
      <div className="space-y-6">
        <section className="surface-card rounded-2xl p-6 sm:p-7 space-y-3">
          <h2 className="text-xl font-bold tracking-tight">
            {SITE_CONFIG.name} — {SITE_CONFIG.tagline}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
            {SITE_CONFIG.description}
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="surface-card rounded-2xl p-5 space-y-2.5">
            <Terminal className="h-5 w-5 text-sky-500" />
            <h3 className="font-bold text-sm">Deterministic Fact Extraction</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Stack frames, file paths, and line numbers are extracted locally by a
              deterministic parser before any AI call—never invented when missing.
            </p>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-2.5">
            <Cpu className="h-5 w-5 text-indigo-500" />
            <h3 className="font-bold text-sm">AI + Rule-Based Resilience</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Supports Google Gemini and OpenAI via server-side Route Handlers,
              with an honest, clearly labelled local rule-based fallback engine.
            </p>
          </div>
          <div className="surface-card rounded-2xl p-5 space-y-2.5">
            <Lock className="h-5 w-5 text-emerald-500" />
            <h3 className="font-bold text-sm">Zero Exposed Secrets</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Environment keys remain strictly server-side, inputs are sanitized, and
              user history stays inside local browser storage.
            </p>
          </div>
        </div>

        <section className="surface-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-violet-500" />
            <h3 className="text-base font-bold">Supported Error Categories</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {ERROR_CATEGORIES.map((category) => (
              <div
                key={category}
                className="elevated-card rounded-xl px-3.5 py-2.5 text-sm font-medium"
              >
                {category}
              </div>
            ))}
          </div>
        </section>

        <ContactSupportCard />
      </div>
    </AppShell>
  );
}
