// This repository contains an intentionally unauthenticated synthetic demo.
// Refuse remote databases and live integrations rather than risk exposing data.
const DEFAULT_DATABASE_URL = 'postgresql://postgres:password@127.0.0.1:5432/swasthyasetu_demo';

export function localDatabaseUrl(value?: string): string {
  const connectionString = value || DEFAULT_DATABASE_URL;
  const parsed = new URL(connectionString);
  if (
    !['postgres:', 'postgresql:'].includes(parsed.protocol) ||
    !['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname) ||
    parsed.pathname !== '/swasthyasetu_demo' ||
    parsed.search ||
    parsed.hash
  ) {
    throw new Error('Use a disposable local PostgreSQL database named swasthyasetu_demo.');
  }
  return connectionString;
}

export function assertLocalDemoConfig(env: NodeJS.ProcessEnv): void {
  localDatabaseUrl(env.DATABASE_URL);
  allowedDemoOrigins(env.ALLOWED_ORIGINS);
  if (env.AI_PROVIDER && env.AI_PROVIDER !== 'mock') {
    throw new Error('Only the mock AI provider is permitted in this synthetic demo.');
  }
  for (const variable of ['MODEL_API_KEY', 'GEMINI_API_KEY', 'BHASHINI_API_KEY', 'BHASHINI_USER_ID', 'FAST2SMS_API_KEY', 'MSG91_AUTH_KEY']) {
    if (env[variable]) {
      throw new Error('Remove live provider credentials before starting the synthetic demo.');
    }
  }
}

export function allowedDemoOrigins(value?: string): string[] {
  const origins = (value || 'http://localhost:5173,http://127.0.0.1:5173').split(',').map(o => o.trim()).filter(Boolean);
  for (const origin of origins) {
    const parsed = new URL(origin);
    if (!['http:', 'https:'].includes(parsed.protocol) || !['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname) || parsed.origin !== origin) {
      throw new Error('Demo CORS origins must be exact loopback web origins.');
    }
  }
  return origins;
}
