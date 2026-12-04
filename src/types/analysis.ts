export type SupportedLanguage =
  | 'auto'
  | 'javascript'
  | 'typescript'
  | 'python'
  | 'java'
  | 'cpp'
  | 'nodejs'
  | 'react'
  | 'nextjs';

export type SeverityLevel = 'critical' | 'warning' | 'info';

export type ErrorCategory =
  | 'TypeError'
  | 'ReferenceError'
  | 'SyntaxError'
  | 'Module Not Found'
  | 'Cannot Read Properties of Undefined'
  | 'Null Pointer Exception'
  | 'Import Errors'
  | 'Database Connection Errors'
  | 'API Errors'
  | 'Network Errors'
  | 'Build Errors'
  | 'Runtime Errors'
  | 'Other';

export type AnalysisSource = 'ai' | 'fallback';

export interface StackFrame {
  raw: string;
  fileName: string | null;
  lineNumber: number | null;
  columnNumber: number | null;
  functionName: string | null;
}

export interface DetectedFacts {
  detectedLanguage: Exclude<SupportedLanguage, 'auto'> | 'unknown';
  detectedErrorType: string | null;
  errorCategory: ErrorCategory;
  likelyFileName: string | null;
  likelyLineNumber: number | null;
  likelyColumnNumber: number | null;
  stackFrames: StackFrame[];
  signals: string[];
}

export interface ErrorAnalysisResult {
  id: string;
  createdAt: string;
  source: AnalysisSource;
  providerLabel: string;
  fallbackReason?: string;
  language: SupportedLanguage;
  errorSummary: string;
  errorType: string;
  errorCategory: ErrorCategory;
  severity: SeverityLevel;
  rootCause: string;
  likelyFileName: string | null;
  likelyLineNumber: number | null;
  whyItOccurred: string;
  stepByStepFix: string[];
  correctedCodeExample: string;
  preventionTips: string[];
  detectedFacts: DetectedFacts;
  inputPreview: string;
  fileName?: string;
}

export interface AnalyzeRequestPayload {
  errorLog: string;
  sourceCode?: string;
  language: SupportedLanguage;
  fileName?: string;
}

export interface CodeChangeHighlight {
  lineRange: string;
  title: string;
  explanation: string;
}

export interface CodeDebugResult {
  id: string;
  createdAt: string;
  source: AnalysisSource;
  providerLabel: string;
  fallbackReason?: string;
  language: Exclude<SupportedLanguage, 'auto'>;
  summary: string;
  issuesFound: string[];
  originalCode: string;
  fixedCode: string;
  highlights: CodeChangeHighlight[];
  explanation: string;
  preventionTips: string[];
}

export interface DebugCodeRequestPayload {
  sourceCode: string;
  language: Exclude<SupportedLanguage, 'auto'>;
  errorContext?: string;
}

export interface UserSettings {
  theme: 'dark' | 'light';
  defaultLanguage: SupportedLanguage;
  exportFormat: 'markdown' | 'json';
  saveHistoryLocally: boolean;
}

export interface HealthStatus {
  status: 'ok';
  aiConfigured: boolean;
  activeProvider: 'gemini' | 'openai' | 'fallback';
  modelLabel: string;
  timestamp: string;
}

export interface DashboardStats {
  totalAnalyses: number;
  criticalCount: number;
  warningCount: number;
  infoCount: number;
  aiCount: number;
  fallbackCount: number;
  topCategories: { category: ErrorCategory; count: number }[];
  topLanguages: { language: string; count: number }[];
}
