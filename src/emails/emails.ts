import type { Response } from '../interfaces';
import type { RQE, RequestOptions } from '../rqe';
import type {
  BatchSendParams,
  SendBatchResponse,
  SendEmailDryRunResponse,
  SendEmailParams,
  SendEmailResponse,
  SendEmailScheduledResponse,
} from './interfaces/send';

/**
 * Email sending module — transactional + batch (broadcast).
 */
export class Emails {
  constructor(private readonly rqe: RQE) {}

  /**
   * Send a single transactional email — POST `/send-email`.
   *
   * @example
   * ```ts
   * const { data, error } = await rqe.emails.send({
   *   sender: 'support@brand.com',
   *   recipient: 'user@example.com',
   *   subject: 'Welcome',
   *   html: '<p>Hello</p>',
   * });
   * if (error) console.error(error);
   * else console.log('Queued:', data.email_id);
   * ```
   */
  async send(
    params: SendEmailParams,
    options: RequestOptions = {},
  ): Promise<Response<SendEmailResponse | SendEmailScheduledResponse | SendEmailDryRunResponse>> {
    return this.rqe.fetchRequest<
      SendEmailResponse | SendEmailScheduledResponse | SendEmailDryRunResponse
    >('/send-email', {
      method: 'POST',
      body: JSON.stringify(params),
      idempotencyKey: options.idempotencyKey,
    });
  }

  /**
   * Send the same email to multiple recipients — POST `/v1/send-batch`.
   *
   * Broadcast semantics: ONE template/html, up to 10,000 recipients in a single request.
   * Each recipient can override variables via `data` and headers via `custom_headers`.
   *
   * @example
   * ```ts
   * await rqe.emails.sendBatch({
   *   sender: 'noreply@brand.com',
   *   subject: 'Newsletter',
   *   html: '<p>Hi {{first_name}}</p>',
   *   recipients: [
   *     { email: 'a@x.com', data: { first_name: 'Alice' } },
   *     { email: 'b@x.com', data: { first_name: 'Bob' } },
   *   ],
   * });
   * ```
   */
  async sendBatch(
    params: BatchSendParams,
    options: RequestOptions = {},
  ): Promise<Response<SendBatchResponse>> {
    return this.rqe.fetchRequest<SendBatchResponse>('/v1/send-batch', {
      method: 'POST',
      body: JSON.stringify(params),
      idempotencyKey: options.idempotencyKey,
    });
  }
}
