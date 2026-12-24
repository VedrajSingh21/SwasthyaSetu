import { afterEach, describe, expect, it, vi } from 'vitest';
import { SmsService } from './sms.service.js';

afterEach(() => vi.unstubAllGlobals());
describe('local notifications', () => {
  it('simulates only; never performs network requests', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const result = await new SmsService().sendSms({
      toPhone: '0000000000',
      template: 'REFERRAL_CREATED',
      params: {},
    });
    expect(result).toMatchObject({ success: true, simulated: true });
    expect(result.messageId).toMatch(/^sim_/);
    expect(fetch).not.toHaveBeenCalled();
  });
});
