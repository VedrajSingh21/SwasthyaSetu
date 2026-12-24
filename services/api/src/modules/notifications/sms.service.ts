import { Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

export type SmsTemplate =
  | 'REFERRAL_CREATED'
  | 'REFERRAL_REROUTED'
  | 'APPOINTMENT_SCHEDULED'
  | 'FOLLOW_UP_REMINDER';

export interface SendSmsPayload {
  toPhone: string;
  template: SmsTemplate;
  params: Record<string, string>;
}

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);

  // This demo never sends messages, reads provider keys, or logs phone numbers or contents.
  async sendSms(payload: SendSmsPayload): Promise<{ success: boolean; messageId: string; simulated: true }> {
    this.logger.log(`[LOCAL SIMULATION ONLY] Template: ${payload.template}`);
    return { success: true, messageId: `sim_${randomUUID()}`, simulated: true };
  }
}
