import { afterEach, describe, expect, it, vi } from 'vitest';
import { BhashiniService } from './bhashini.service.js';

afterEach(() => vi.unstubAllGlobals());
describe('local transcript fixture processing', () => {
  it('handles an illustrative text fixture without calling a provider', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const result = await new BhashiniService().processVoiceTranscript({ transcript: 'demo example', sourceLanguage: 'en' });
    expect(result.originalText).toBe('demo example');
    expect(fetch).not.toHaveBeenCalled();
  });
});
