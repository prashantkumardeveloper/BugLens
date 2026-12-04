import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Bot,
  Bug,
  CheckCircle2,
  Code2,
  Cpu,
  FileSearch,
  History,
  Layers,
  Lock,
  Play,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';
import { ContactSupportCard } from '@/components/ContactSupportCard';
import { LandingNavbar } from '@/components/LandingNavbar';
import { SiteFooter } from '@/components/SiteFooter';
import { ERROR_CATEGORIES, SITE_CONFIG, SUPPORTED_LANGUAGES } from '@/config/site';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Paste Log or Upload File',
    description:
      'Drop a .log, .txt, or source code file or paste stack traces from JavaScript, TypeScript, Python, Java, C++, Node.js, React, or Next.js.',
    icon: Terminal,
  },
  {
    step: '02',
    title: 'Deterministic + AI Inspection',
    description:
      'BugLens parses stack frames, file paths, and line numbers deterministically first, then generates root-cause diagnosis via server-side AI or rule-based fallback.',
    icon: Cpu,
  },
  {
    step: '03',
    title: 'Apply Fix & Prevent Recurrence',
    description:
      'Receive step-by-step remediation, corrected code examples, diff comparisons, prevention tips, and one-click Markdown/JSON report exports.',
    icon: CheckCircle2,
  },
];

const FEATURES = [
  {
    title: 'Structured Error Analysis',
    description:
      'Separates verified stack facts (file, line, error class) from AI or rule-based remediation suggestions—never fabricating line numbers.',
    icon: FileSearch,
  },
  {
    title: 'Code Debugging Assistant',
    description:
      'Compare original vs suggested fixed code with a line-by-line diff viewer, Monaco editor integration, and highlighted change explanations.',
    icon: Code2,
  },
  {
    title: '12+ Error Categories',
    description:
      'Detects TypeError, ReferenceError, SyntaxError, Module Not Found, NullPointerException, DB connection, API, network, and build failures.',
    icon: Layers,
  },
  {
    title: 'Reliable Fallback Engine',
    description:
      'Works immediately even without an external AI key using a clearly labelled local rule-based analyzer—zero dead states.',
    icon: Zap,
  },
  {
    title: 'Searchable Local History',
    description:
      'Every analysis is saved privately in your browser storage with instant keyword search, severity filters, and full report modals.',
    icon: History,
  },
  {
    title: 'Server-Side Key Security',
    description:
      'API credentials stay strictly inside server Route Handlers via environment variables and are never bundled into frontend code.',
    icon: Lock,
  },
];

const WHY_BUGLENS = [
  {
    title: 'Fact-Grounded Diagnostics',
    description:
      'Many AI tools guess filenames when logs are ambiguous. BugLens anchors file names and line numbers strictly to parsed stack frames.',
    icon: ShieldCheck,
  },
  {
    title: 'Transparent Engine Labeling',
    description:
      'Every report explicitly indicates whether insights came from a configured LLM provider or the local rule-based fallback engine.',
    icon: Bot,
  },
  {
    title: 'Built for Real Developer Workflows',
    description:
      'Copy formatted Markdown reports, export JSON, inspect diffs, and switch dark/light themes across desktop, tablet, and mobile.',
    icon: Bug,
  },
];

export default function HomePage() {
  const languageBadges = SUPPORTED_LANGUAGES.filter((l) => l.id !== 'auto');

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <LandingNavbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden hero-grid border-b border-slate-200/70 dark:border-slate-800/70">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-[420px] w-[720px] rounded-full bg-gradient-to-r from-indigo-500/20 via-violet-500/15 to-sky-500/20 blur-3xl"
          />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{SITE_CONFIG.tagline}</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
                  {SITE_CONFIG.heroHeadline.split(' ')[0]}{' '}
                  <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-sky-400 bg-clip-text text-transparent">
                    Smarter.
                  </span>{' '}
                  Fix Faster.
                </h1>

                <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                  {SITE_CONFIG.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:opacity-95 transition"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/analyze?demo=typeerror"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-[var(--bg-surface)] px-6 py-3 text-sm font-semibold hover:border-indigo-500/60 transition"
                  >
                    <Play className="h-4 w-4 text-sky-500" />
                    <span>Try Demo</span>
                  </Link>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>✓ 8+ Languages &amp; Runtimes</span>
                  <span>✓ Monaco Diff Comparison</span>
                  <span>✓ Local Privacy Storage</span>
                </div>
              </div>

              {/* Product Preview / Dashboard Illustration */}
              <div className="lg:col-span-6">
                <div className="surface-card rounded-2xl p-4 sm:p-5 shadow-2xl shadow-indigo-500/10">
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full bg-rose-500/80" />
                      <span className="h-3 w-3 rounded-full bg-amber-500/80" />
                      <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
                      <span className="ml-2 font-mono text-xs text-slate-400">
                        buglens-workspace / error-report
                      </span>
                    </div>
                    <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-400">
                      Workspace Preview
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="rounded-xl bg-[#050811] p-3.5 border border-slate-800 font-mono text-xs text-rose-300 leading-relaxed">
                      <p>TypeError: Cannot read properties of undefined (reading &apos;map&apos;)</p>
                      <p className="text-slate-400">
                        &nbsp;&nbsp;at ProjectList (src/components/ProjectList.tsx:24:18)
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="elevated-card rounded-xl p-3">
                        <p className="text-slate-500 dark:text-slate-400">Detected Location</p>
                        <p className="mt-1 font-mono font-semibold text-sky-400 truncate">
                          ProjectList.tsx : Line 24
                        </p>
                      </div>
                      <div className="elevated-card rounded-xl p-3">
                        <p className="text-slate-500 dark:text-slate-400">Severity &amp; Category</p>
                        <p className="mt-1 font-semibold text-rose-400 truncate">
                          Critical · Undefined Property
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5 space-y-1.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                        Suggested Code Fix
                      </p>
                      <pre className="font-mono text-xs text-emerald-200 overflow-x-auto">
                        {`{(projects ?? []).map((p) => (\n  <li key={p.id}>{p.name}</li>\n))}`}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-500">
              How It Works
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              From Raw Stack Trace to Verified Fix in Three Steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="surface-card rounded-2xl p-6 space-y-4 relative overflow-hidden"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-500">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-sm font-bold text-slate-400">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold">{item.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Features Section */}
        <section
          id="features"
          className="border-y border-slate-200/70 dark:border-slate-800/70 bg-slate-100/50 dark:bg-[#080d1a]/60"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
            <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-500">
                Core Capabilities
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Built for Full-Stack Debugging Workflows
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="surface-card rounded-2xl p-6 space-y-3 hover:border-indigo-500/40 transition"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/20 to-sky-500/20 text-indigo-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-bold">{feat.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Supported Languages & Error Categories */}
        <section id="languages" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-500">
              Supported Ecosystems
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Languages, Frameworks &amp; Error Categories
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {languageBadges.map((lang) => (
              <div
                key={lang.id}
                className="surface-card rounded-2xl p-4 sm:p-5 space-y-1.5"
              >
                <span className="inline-block rounded-md bg-indigo-500/15 px-2 py-0.5 font-mono text-xs font-bold text-indigo-500">
                  {lang.badge}
                </span>
                <h3 className="font-bold text-sm sm:text-base">{lang.label}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {lang.description}
                </p>
              </div>
            ))}
          </div>

          <div className="surface-card rounded-2xl p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              Supported Error Detection Categories
            </p>
            <div className="flex flex-wrap gap-2">
              {ERROR_CATEGORIES.map((category) => (
                <span
                  key={category}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-medium"
                >
                  {category}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Why BugLens */}
        <section className="border-y border-slate-200/70 dark:border-slate-800/70 bg-slate-100/50 dark:bg-[#080d1a]/60">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
            <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-500">
                Why BugLens
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Honest, Verifiable, Privacy-Conscious Debugging
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {WHY_BUGLENS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="surface-card rounded-2xl p-6 space-y-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-bold">{item.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Contact & Support */}
        <section id="contact" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <ContactSupportCard />
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
