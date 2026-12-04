import { describe, expect, it } from 'vitest';
import {
  classifyErrorCategory,
  detectLanguage,
  extractDetectedFacts,
  extractStackFrames,
} from '@/lib/error-parser';

describe('extractStackFrames', () => {
  it('parses JavaScript/Node.js stack frames accurately', () => {
    const log = `TypeError: Cannot read properties of undefined (reading 'map')
    at ProjectList (src/components/ProjectList.tsx:24:18)
    at renderWithHooks (node_modules/react-dom/cjs/react-dom.development.js:15486:18)`;

    const frames = extractStackFrames(log);
    expect(frames.length).toBe(2);
    expect(frames[0]).toMatchObject({
      fileName: 'src/components/ProjectList.tsx',
      lineNumber: 24,
      columnNumber: 18,
      functionName: 'ProjectList',
    });
  });

  it('parses Python tracebacks accurately', () => {
    const log = `Traceback (most recent call last):
  File "src/api/orders.py", line 47, in get_order_total
    return order.subtotal + order.tax
AttributeError: 'NoneType' object has no attribute 'subtotal'`;

    const frames = extractStackFrames(log);
    expect(frames[0]).toMatchObject({
      fileName: 'src/api/orders.py',
      lineNumber: 47,
      functionName: 'get_order_total',
    });
  });

  it('parses Java stack frames accurately', () => {
    const log = `Exception in thread "main" java.lang.NullPointerException: Cannot invoke "User.getEmail()"
\tat com.buglens.NotificationService.sendWelcome(NotificationService.java:32)`;

    const frames = extractStackFrames(log);
    expect(frames[0]).toMatchObject({
      fileName: 'NotificationService.java',
      lineNumber: 32,
      functionName: 'com.buglens.NotificationService.sendWelcome',
    });
  });
});

describe('extractDetectedFacts', () => {
  it('never invents filename or line number when absent in log', () => {
    const facts = extractDetectedFacts('Fetch failed: ECONNREFUSED upstream service');
    expect(facts.likelyFileName).toBeNull();
    expect(facts.likelyLineNumber).toBeNull();
    expect(facts.errorCategory).toBe('Network Errors');
  });

  it('classifies all key error categories properly', () => {
    expect(
      classifyErrorCategory("TypeError: Cannot read properties of undefined (reading 'id')").category,
    ).toBe('Cannot Read Properties of Undefined');
    expect(
      classifyErrorCategory("Module not found: Can't resolve '@/lib/client'").category,
    ).toBe('Module Not Found');
    expect(
      classifyErrorCategory('ReferenceError: window is not defined').category,
    ).toBe('ReferenceError');
    expect(
      classifyErrorCategory('SyntaxError: Unexpected token } in JSON at position 12').category,
    ).toBe('SyntaxError');
    expect(
      classifyErrorCategory('Error: connect ECONNREFUSED 127.0.0.1:5432 postgres').category,
    ).toBe('Database Connection Errors');
    expect(
      classifyErrorCategory('HTTP 502 Bad Gateway from API endpoint').category,
    ).toBe('API Errors');
    expect(
      classifyErrorCategory('Failed to compile. Webpack build failed').category,
    ).toBe('Build Errors');
    expect(
      classifyErrorCategory('ImportError: cannot use import statement outside a module').category,
    ).toBe('Import Errors');
  });

  it('detects language from log signatures', () => {
    expect(
      detectLanguage('Traceback (most recent call last):\n  File "app.py", line 10'),
    ).toBe('python');
    expect(
      detectLanguage('src/app/page.tsx:12:4 error TS2339: Property does not exist'),
    ).toBe('typescript');
    expect(
      detectLanguage('main.cpp:20:5: error: undefined reference to std::cout'),
    ).toBe('cpp');
  });
});
