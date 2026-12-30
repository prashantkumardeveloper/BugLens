<div align="center">

![BugLens Banner](./public/images/buglens-banner.svg)

# BugLens

### Understand Errors. Find Bugs. Fix Faster.

[![Next.js](https://img.shields.io/badge/Next.js-16_App_Router-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vitest](https://img.shields.io/badge/Vitest-Tested-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![Deployed on Vercel](https://img.shields.io/badge/Vercel-Live_Production-000000?style=for-the-badge&logo=vercel)](https://buglens-seven.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-indigo?style=for-the-badge)](./LICENSE)

</div>

---

## Live Demo

**Live Website:** [https://buglens-seven.vercel.app](https://buglens-seven.vercel.app)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Visit%20BugLens-000000?style=for-the-badge&logo=vercel)](https://buglens-seven.vercel.app)

---

## Project Overview

**BugLens** is a full-stack, AI-powered developer debugging assistant built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Monaco Editor**, and secure server-side AI integration.

Developers can paste raw error logs, upload `.log`, `.txt`, or source files, optionally attach relevant source code, and receive a structured debugging report—separating **deterministic facts parsed from the stack trace** from **AI-generated (or clearly labelled local rule-based fallback) remediation guidance**.

---

## Problem Statement

Modern full-stack applications span TypeScript, React, Next.js, Node.js, Python, Java, and C++. When builds break or production throws an exception:

- Raw stack traces are noisy and mix framework internals with user-space frames.
- Generic AI chat prompts often hallucinate filenames or line numbers when logs are incomplete.
- Pasting production logs into unverified third-party tools risks leaking code or secrets.

BugLens solves this by parsing stack frames deterministically first, routing AI calls strictly through server-side API endpoints, offering a transparent local rule-based fallback when no API key is configured, and keeping analysis history private inside browser `localStorage`.

---

## Key Features

- **Developer Diagnostics Dashboard (`/dashboard`)**: Live totals for analyses performed, critical/warning/informational error breakdown, top error categories, language distribution, recent history, and Quick Analyze actions.
- **Error Log Analyzer (`/analyze`)**:
  - Supports **JavaScript, TypeScript, Python, Java, C++, Node.js, React, and Next.js**.
  - Drag-and-drop & file picker upload for `.log`, `.txt`, and supported source files with extension and size validation (`512 KB` max).
  - Sample crash presets & `?demo=typeerror` onboarding.
  - Optional Monaco Editor panel to attach relevant source code.
- **Structured Fact vs. Suggestion Analysis**:
  - **Detected Facts**: Language, error signature, likely file name, likely line number (never invented when absent), and extracted stack frames.
  - **Remediation Report**: Summary, error type, severity level, root cause, why it occurred, step-by-step fix, corrected code example, and prevention tips.
  - Explicit **AI-Powered** vs. **Local Rule-Based Fallback** badge on every report.
- **12 Supported Error Categories**: `TypeError`, `ReferenceError`, `SyntaxError`, `Module Not Found`, `Cannot Read Properties of Undefined`, `Null Pointer Exception`, `Import Errors`, `Database Connection Errors`, `API Errors`, `Network Errors`, `Build Errors`, and `Runtime Errors`.
- **Code Debugging Assistant (`/debugger`)**: Paste source code in Monaco Editor, select programming language, compare original vs. suggested fixed code in a line-by-line diff view, inspect highlighted changes, and copy the corrected snippet.
- **Searchable Local Analysis History (`/history`)**: Search by keyword, filter by severity/category, open full report modals, delete individual items, or clear all records—with clear local-privacy disclosure.
- **Export & Productivity**: Copy full Markdown analysis, copy fixed code, download `.md` or `.json` reports, and toggle Dark/Light mode.

---

## Visual Overview

### Workspace Dashboard Preview

![BugLens Dashboard Preview](./public/images/buglens-dashboard.svg)

### Diagnostic Pipeline

![BugLens Workflow](./public/images/buglens-workflow.svg)

---

## Architecture Overview

```mermaid
flowchart TB
    User["Developer Browser UI\n(Next.js App Router + Monaco + Tailwind)"] -->|"POST /api/analyze\nPOST /api/debug"| ApiRoutes["Next.js Server Route Handlers\n(Zod Validation & Sanitization)"]
    User -->|"GET /api/health"| HealthRoute["Health & Provider Status Route\n(Boolean flags only, no secrets)"]
    User <-->|"Read / Write History & Settings"| LocalStorage["Browser localStorage\n(Private Local Persistence)"]

    ApiRoutes --> Parser["Deterministic Stack Parser\nsrc/lib/error-parser.ts"]
    Parser -->|"Extracted Facts\n(File, Line, Frames, Category)"| Engine["Analysis Orchestrator\nsrc/services/ai-analyzer.ts"]

    Engine -->|"If GEMINI_API_KEY or\nOPENAI_API_KEY configured"| AIProvider["Server-Side AI Provider\n(Google Gemini / OpenAI)"]
    Engine -->|"If no key or\nprovider unavailable"| Fallback["Local Rule-Based Fallback\nsrc/services/fallback-analyzer.ts"]

    AIProvider --> Response["Structured JSON Report\n(Facts + Suggestions)"]
    Fallback --> Response
    Response --> User
```

### Error Analysis Workflow

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant UI as Analyzer UI
    participant API as POST /api/analyze
    participant Parser as Deterministic Parser
    participant Engine as AI / Fallback Engine

    Dev->>UI: Paste error log or upload file
    UI->>UI: Client validation (size, extension, length)
    UI->>API: Submit sanitized payload
    API->>API: Zod schema validation
    API->>Parser: Extract stack frames, file, line, category
    Parser-->>API: DetectedFacts (no fabricated lines)
    API->>Engine: Run Gemini / OpenAI or Rule-Based Fallback
    Engine-->>API: Structured ErrorAnalysisResult
    API-->>UI: Return JSON report
    UI->>Dev: Render facts, root cause, fix steps & export tools
```

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| UI & Styling | React 19, Tailwind CSS v4, Lucide React |
| Code Editor | `@monaco-editor/react` |
| Validation | Zod |
| AI Integration | Server-side Gemini & OpenAI REST integration + Local Rule-Based Fallback |
| Testing | Vitest, React Testing Library, jsdom |
| Linting | ESLint (`eslint-config-next`) |

---

## Folder Structure

```text
BugLens/
├── public/
│   └── images/
│       ├── buglens-banner.svg
│       ├── buglens-dashboard.svg
│       └── buglens-workflow.svg
├── src/
│   ├── app/
│   │   ├── about/page.tsx
│   │   ├── analyze/page.tsx
│   │   ├── api/
│   │   │   ├── analyze/route.ts
│   │   │   ├── debug/route.ts
│   │   │   └── health/route.ts
│   │   ├── dashboard/page.tsx
│   │   ├── debugger/page.tsx
│   │   ├── history/page.tsx
│   │   ├── settings/page.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── analyzer/AnalyzerClient.tsx
│   │   ├── dashboard/DashboardClient.tsx
│   │   ├── debugger/CodeDebuggerClient.tsx
│   │   ├── history/HistoryClient.tsx
│   │   ├── settings/SettingsClient.tsx
│   │   ├── AnalysisReportView.tsx
│   │   ├── AppShell.tsx
│   │   ├── BugLensLogo.tsx
│   │   ├── ContactSupportCard.tsx
│   │   ├── LandingNavbar.tsx
│   │   ├── MonacoCodeEditor.tsx
│   │   ├── SeverityBadge.tsx
│   │   ├── SiteFooter.tsx
│   │   └── ThemeProvider.tsx
│   ├── config/
│   │   ├── env.ts
│   │   └── site.ts
│   ├── lib/
│   │   ├── diff.ts
│   │   ├── error-parser.ts
│   │   ├── sample-errors.ts
│   │   ├── storage.ts
│   │   └── validation.ts
│   ├── services/
│   │   ├── ai-analyzer.ts
│   │   └── fallback-analyzer.ts
│   ├── tests/
│   │   ├── api-and-components.test.tsx
│   │   ├── error-parser.test.ts
│   │   ├── fallback-analyzer.test.ts
│   │   ├── storage-and-diff.test.ts
│   │   └── validation.test.ts
│   └── types/
│       └── analysis.ts
├── .env.example
├── .gitignore
├── eslint.config.mjs
├── LICENSE
├── next.config.ts
├── package.json
├── tsconfig.json
└── vitest.config.mts
```

---

## Installation & Local Development

### Prerequisites

- **Node.js** 20+ (tested on Node.js 25)
- **npm** 10+

### 1. Clone the repository

```bash
git clone https://github.com/prashantkumardeveloper/BugLens.git
cd BugLens
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables (Optional for AI Mode)

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Add either a Google Gemini key or an OpenAI key in `.env.local`:

```env
AI_PROVIDER=auto
GEMINI_API_KEY=your_gemini_api_key_here
OPENAI_API_KEY=
AI_MODEL=
```

> **Note:** If no API key is configured, BugLens automatically runs its **Local Rule-Based Fallback Engine** and clearly labels every report as fallback output.

### 4. Start the local development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## How to Use BugLens

1. **Explore the Home Page (`/`)** and click **Try Demo** or **Get Started**.
2. **Analyze Error Logs (`/analyze`)**:
   - Select a target language or leave it on **Auto Detect**.
   - Paste an error log, pick a quick sample preset, or upload a `.log`, `.txt`, or source file.
   - Optionally toggle **Add Relevant Source Code** to include code context.
   - Click **Analyze Error** to inspect detected facts, root cause, step-by-step fix, corrected code, and prevention tips.
3. **Debug Source Code (`/debugger`)**:
   - Paste code into the Monaco Editor, choose the language, add optional error context, and click **Debug & Compare Fix** to view a line-by-line diff and change highlights.
4. **Review History (`/history`) & Metrics (`/dashboard`)**:
   - Search saved analyses, filter by severity or category, export Markdown/JSON reports, or delete records at any time.

---

## API Documentation

### `GET /api/health`

Returns server readiness and active engine status without exposing secret keys.

**Response `200 OK`:**
```json
{
  "status": "ok",
  "aiConfigured": false,
  "activeProvider": "fallback",
  "modelLabel": "BugLens Rule-Based Engine v1",
  "timestamp": "2026-12-04T12:00:00.000Z"
}
```

### `POST /api/analyze`

Analyzes an error log (JSON or `multipart/form-data` with file upload).

**Request Body (JSON):**
```json
{
  "errorLog": "TypeError: Cannot read properties of undefined (reading 'map')\n    at ProjectList (src/components/ProjectList.tsx:24:18)",
  "sourceCode": "optional source snippet",
  "language": "react"
}
```

**Validation Errors (`400 Bad Request`):** Returned when `errorLog` is under 5 chars, exceeds 50,000 chars, or an uploaded file fails extension/size (`512 KB`) checks.

### `POST /api/debug`

Inspects source code and returns a corrected version, line diff highlights, and explanation.

**Request Body (JSON):**
```json
{
  "sourceCode": "var count = 0;\nif (count == '0') console.log(count);",
  "language": "typescript",
  "errorContext": "Optional error context"
}
```

---

## Testing & Quality Checks

Run the full verification suite locally:

```bash
# Unit & API/Component tests
npm test

# TypeScript static type checking
npm run typecheck

# ESLint checks
npm run lint

# Production build verification
npm run build
```

---

## Security & Privacy

- **Server-Side Secret Isolation**: API keys are accessed only inside server modules (`src/config/env.ts` and `src/services/ai-analyzer.ts`) and never prefixed with `NEXT_PUBLIC_`.
- **Input & Upload Validation**: ANSI escape codes and unsafe control characters are stripped; file uploads enforce an extension allowlist and a `512 KB` size cap on both client and server.
- **No Persistent Server Storage of Logs**: Logs are processed statelessly per request; user history resides exclusively in the user's browser `localStorage`.

---

## Future Enhancements

- Multi-file stack context upload and workspace archive inspection
- Exportable GitHub Issue templates from analysis reports
- Custom regex rule packs for enterprise log formats
- Optional team sync with encrypted cloud storage

---

## Developer Information

**Developed by Prashant Kumar**

- **Developer:** Prashant Kumar
- **Email:** [developer.prashant.kumar@gmail.com](mailto:developer.prashant.kumar@gmail.com)
- **Mobile:** [+91 8102985206](tel:+918102985206)
- **GitHub:** [https://github.com/prashantkumardeveloper](https://github.com/prashantkumardeveloper)

---

## License

This project is licensed under the [MIT License](./LICENSE).
