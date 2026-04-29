import type { RequestOptions, RQE } from '../rqe';
import type { Response } from '../interfaces';
import type {
  SendBatchResponse,
  SendEmailParams,
  SendEmailResponse,
} from './interfaces/send';

/**
 * Email sending module — transactional + batch.
 */
export class Emails {
  constructor(private readonly rqe: RQE) {}

  /**
   * Send a single transactional email.
   *
   * @example
   * ```ts
   * const { data, error } = await rqe.emails.send({
   *   from: 'support@brand.com',
   *   recipient: 'user@example.com',
   *   subject: 'Welcome',
   *   html: '<p>Hello</p>',
   * });
   * if (error) console.error(error);
   * else console.log('Sent:', data.message_id);
   * ```
   */
  async send(
    params: SendEmailParams,
    options: RequestOptions = {},
  ): Promise<Response<SendEmailResponse>> {
    return this.rqe.fetchRequest<SendEmailResponse>('/send-email', {
      method: 'POST',
      body: JSON.stringify(params),
      idempotencyKey: options.idempotencyKey,
    });
  }

  /**
   * Send a batch of emails in a single request (max 100).
   *
   * Each email is independent — partial failures are reported per-message.
   *
   * @example
   * ```ts
   * await rqe.emails.sendBatch([
   *   { from: 'a@b.com', recipient: 'x@y.com', subject: 'A', html: '...' },
   *   { from: 'a@b.com', recipient: 'z@y.com', subject: 'B', html: '...' },
   * ]);
   * ```
   */
  async sendBatch(
    emails: SendEmailParams[],
    options: RequestOptions = {},
  ): Promise<Response<SendBatchResponse>> {
    return this.rqe.fetchRequest<SendBatchResponse>('/v1/send-batch', {
      method: 'POST',
      body: JSON.stringify({ emails }),
      idempotencyKey: options.idempotencyKey,
    });
  }
}
