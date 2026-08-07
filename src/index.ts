/**
 * @reallyquickemails/sdk — Official Node.js SDK for ReallyQuickEmails.
 *
 * @example
 * ```ts
 * import { RQE } from '@reallyquickemails/sdk';
 * const rqe = new RQE({ apiKey: process.env.RQE_API_KEY });
 * await rqe.emails.send({
 *   sender: 'support@brand.com',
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

export type {
  SendEmailParams,
  SendEmailResponse,
  SendEmailScheduledResponse,
  SendEmailDryRunResponse,
  BatchSendParams,
  BatchRecipient,
  SendBatchResponse,
  EmailAttachment,
  CustomHeader,
  EmailType,
} from './emails/interfaces/send';

export type {
  Lead,
  UpsertLeadParams,
  UpsertManyLeadsParams,
  UpsertLeadResponse,
  UpdateLeadParams,
  ListLeadsFilter,
  ListLeadsResponse,
  TagsResponse,
  AttributesResponse,
  LeadEnvelope,
  PaginatedResponse,
} from './leads/interfaces';

export type {
  EnrollAutomationParams,
  EnrollAutomationResponse,
  ManualEnrollParams,
  ManualEnrollResponse,
  CancelAutomationParams,
  CancelAutomationResponse,
  CancelByExternalIdParams,
  CancelByExternalIdResponse,
} from './automations/interfaces';

export type {
  TrackEventParams,
  TrackEventResponse,
  BulkEventResponse,
  ListEventsFilter,
  ListEventsResponse,
  EventRow,
} from './events/interfaces';

export type {
  Sender,
  ListSendersFilter,
  ListSendersResponse,
  VerifyEmailParams,
  VerifyEmailResponse,
  SenderStatusResponse,
} from './senders/interfaces';
