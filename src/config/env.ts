import type { HealthStatus } from '@/types/analysis';

export interface ServerEnvConfig {
  aiProvider: 'auto' | 'gemini' | 'openai';
  geminiApiKey: string | null;
  openaiApiKey: string | null;
  openaiBaseUrl: string;
  aiModel: string | null;
}

function normalizeOptionalKey(value: string | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith('your_') || trimmed === 'changeme') {
    return null;
  }
  return trimmed;
}

export function getServerEnvConfig(): ServerEnvConfig {
  const rawProvider = (process.env.AI_PROVIDER ?? 'auto').trim().toLowerCase();
  const aiProvider: 'auto' | 'gemini' | 'openai' =
    rawProvider === 'gemini' || rawProvider === 'openai' ? rawProvider : 'auto';

  const geminiApiKey = normalizeOptionalKey(process.env.GEMINI_API_KEY);
  const openaiApiKey = normalizeOptionalKey(process.env.OPENAI_API_KEY);
  const rawBaseUrl = (process.env.OPENAI_BASE_URL ?? 'https://api.openai.com/v1').trim();
  const openaiBaseUrl = rawBaseUrl.replace(/\/+$/, '');
  const aiModel = normalizeOptionalKey(process.env.AI_MODEL);

  return {
    aiProvider,
    geminiApiKey,
    openaiApiKey,
    openaiBaseUrl,
    aiModel,
  };
}

export function resolveActiveProvider(config: ServerEnvConfig = getServerEnvConfig()): {
  provider: 'gemini' | 'openai' | 'fallback';
  model: string;
} {
  if (config.aiProvider === 'gemini' && config.geminiApiKey) {
    return {
      provider: 'gemini',
      model: config.aiModel ?? 'gemini-3.5-flash-lite',
    };
  }
  if (config.aiProvider === 'openai' && config.openaiApiKey) {
    return {
      provider: 'openai',
      model: config.aiModel ?? 'gpt-4o-mini',
    };
  }
  if (config.aiProvider === 'auto') {
    if (config.geminiApiKey) {
      return {
        provider: 'gemini',
        model: config.aiModel ?? 'gemini-3.5-flash-lite',
      };
    }
    if (config.openaiApiKey) {
      return {
        provider: 'openai',
        model: config.aiModel ?? 'gpt-4o-mini',
      };
    }
  }
  return {
    provider: 'fallback',
    model: 'BugLens Rule-Based Engine v1',
  };
}

export function getHealthStatus(): HealthStatus {
  const active = resolveActiveProvider();
  return {
    status: 'ok',
    aiConfigured: active.provider !== 'fallback',
    activeProvider: active.provider,
    modelLabel: active.model,
    timestamp: new Date().toISOString(),
  };
}
