import { describe, expect, it } from 'vitest';
import { assertLocalDemoConfig, localDatabaseUrl } from './demo-config.js';

describe('synthetic demo isolation', () => {
  it('defaults to a disposable loopback database', () => {
    expect(new URL(localDatabaseUrl()).hostname).toBe('127.0.0.1');
    expect(new URL(localDatabaseUrl()).pathname).toBe('/swasthyasetu_demo');
    expect(() => assertLocalDemoConfig({ AI_PROVIDER: 'mock' })).not.toThrow();
  });

  it.each([
    'postgresql://localhost/swasthyasetu',
    'postgresql://remote.example/swasthyasetu_demo',
    'postgresql://localhost/swasthyasetu_demo?host=remote.example',
    'https://localhost/swasthyasetu_demo',
  ])('rejects unsafe DB URL %s', (value) => {
    expect(() => localDatabaseUrl(value)).toThrow();
  });

  it('rejects remote browser origins', () => {
    expect(() => assertLocalDemoConfig({ ALLOWED_ORIGINS: 'https://remote.example' })).toThrow();
    expect(() => assertLocalDemoConfig({ ALLOWED_ORIGINS: 'http://127.0.0.1:5173' })).not.toThrow();
  });

  it('rejects live AI and provider credentials', () => {
    expect(() => assertLocalDemoConfig({ AI_PROVIDER: 'gemini' })).toThrow();
    expect(() => assertLocalDemoConfig({ BHASHINI_API_KEY: 'fixture' })).toThrow();
    expect(() => assertLocalDemoConfig({ FAST2SMS_API_KEY: 'fixture' })).toThrow();
  });
});
