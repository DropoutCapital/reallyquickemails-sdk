/**
 * @reallyquickemails/sdk — Official Node.js SDK for ReallyQuickEmails.
 *
 * @example
 * ```ts
 * import { RQE } from '@reallyquickemails/sdk';
 * const rqe = new RQE({ apiKey: process.env.RQE_API_KEY });
 * await rqe.emails.send({
 *   from: 'support@brand.com',
 *   recipient: 'user@example.com',
 *   subject: 'Welcome',
 *   html: '<p>Hi</p>',
 * });
 * ```
 */

export { RQE } from './rqe';
export type { RQEOptions, RequestOptions } from './rqe';
export type { Response, ErrorResponse } from './interfaces';
export { RQEError } from './common/errors';

// Module-specific types — re-exported for users
export type {
  SendEmailParams,
  SendEmailResponse,
  SendBatchResponse,
  EmailAttachment,
  EmailTag,
  CustomHeader,
} from './emails/interfaces/send';

export type {
  Lead,
  UpsertLeadParams,
  UpsertLeadResponse,
  AddTagsParams,
  SetAttributesParams,
} from './leads/interfaces';

export type {
  EnrollAutomationParams,
  EnrollAutomationResponse,
  CancelAutomationParams,
  CancelAutomationResponse,
  CancelByExternalIdParams,
} from './automations/interfaces';

export type {
  TrackEventParams,
  TrackEventResponse,
  BulkEventResponse,
  ListEventsFilter,
  ListEventsResponse,
} from './events/interfaces';
