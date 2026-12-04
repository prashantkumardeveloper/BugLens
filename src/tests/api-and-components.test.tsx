import React from 'react';
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET as healthGet } from '@/app/api/health/route';
import { POST as analyzePost } from '@/app/api/analyze/route';
import { POST as debugPost } from '@/app/api/debug/route';
import { ContactSupportCard } from '@/components/ContactSupportCard';

describe('API Route Handlers', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('GET /api/health reports status without exposing secrets', async () => {
    vi.stubEnv('GEMINI_API_KEY', '');
    vi.stubEnv('OPENAI_API_KEY', '');

    const res = await healthGet();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.status).toBe('ok');
    expect(body.aiConfigured).toBe(false);
    expect(body.activeProvider).toBe('fallback');
    expect(JSON.stringify(body)).not.toContain('API_KEY');
  });

  it('POST /api/analyze rejects short invalid input with 400', async () => {
    const req = new Request('http://localhost/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ errorLog: 'hi', language: 'auto' }),
    });
    const res = await analyzePost(req);
    expect(res.status).toBe(400);
  });

  it('POST /api/analyze returns structured fallback analysis when no key is set', async () => {
    vi.stubEnv('GEMINI_API_KEY', '');
    vi.stubEnv('OPENAI_API_KEY', '');

    const req = new Request('http://localhost/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        errorLog:
          'ReferenceError: window is not defined\n    at Widget (src/components/Widget.tsx:12:5)',
        language: 'nextjs',
      }),
    });
    const res = await analyzePost(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.source).toBe('fallback');
    expect(data.errorCategory).toBe('ReferenceError');
    expect(data.likelyFileName).toBe('src/components/Widget.tsx');
    expect(data.likelyLineNumber).toBe(12);
  });

  it('POST /api/debug returns fixed code and diff highlights', async () => {
    vi.stubEnv('GEMINI_API_KEY', '');
    vi.stubEnv('OPENAI_API_KEY', '');

    const req = new Request('http://localhost/api/debug', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sourceCode: 'var count = 0;\nif (count == 0) console.log(count);',
        language: 'typescript',
      }),
    });
    const res = await debugPost(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.fixedCode).toContain('const count = 0;');
    expect(data.fixedCode).toContain('===');
  });
});

describe('ContactSupportCard', () => {
  it('renders developer branding with clickable mailto and tel links', () => {
    render(<ContactSupportCard />);
    expect(screen.getByText(/Developed by Prashant Kumar/i)).toBeInTheDocument();

    const emailLink = screen.getByRole('link', {
      name: /developer\.prashant\.kumar@gmail\.com/i,
    });
    expect(emailLink).toHaveAttribute(
      'href',
      'mailto:developer.prashant.kumar@gmail.com',
    );

    const phoneLink = screen.getByRole('link', { name: /\+91 8102985206/i });
    expect(phoneLink).toHaveAttribute('href', 'tel:+918102985206');
  });
});
