/**
 * Attachment for email — base64-encoded content, max ~5MB total per email.
 */
export interface EmailAttachment {
  filename: string;
  /** Base64-encoded content (no `data:` prefix). */
  content: string;
  /** MIME type. Defaults to `application/octet-stream`. */
  content_type?: string;
}

/**
 * Custom header key/value pair.
 */
export interface CustomHeader {
  key: string;
  value: string;
}

/**
 * Nature of the send, used to tag activity and to decide which suppression
 * rules apply.
 *
 * - `transactional` — 1:1 mail the recipient triggered (OTP, receipt, password
 *   reset, appointment confirmation).
 * - `marketing` — 1:N mail you initiated (campaigns, newsletters, promos).
 *   **Declare it explicitly whenever you send marketing**: an unsubscribe is
 *   consent, and only sends declared as marketing can honour it.
 *
 * Any other string is still accepted for backwards compatibility (`individual`,
 * `welcome`, …) and is treated as a plain activity tag.
 */
export type EmailType = 'transactional' | 'marketing' | (string & {});

/**
 * Parameters for `rqe.emails.send` — POST /send-email.
 *
 * Field names match the backend literal contract.
 */
export interface SendEmailParams {
  /** Sender email address. Must be a verified sender in the project. */
  sender: string;
  /** Display name for the sender (renders as `"Name <sender@domain>"`). */
  senderName?: string;
  /** Recipient email — single string or array for multiple TO addresses. */
  recipient: string | string[];
  /** Subject line. Required unless using `templateId`. */
  subject?: string;
  /** HTML body. Required unless using `templateId` or `text`. */
  html?: string;
  /** Plain-text body (fallback for clients without HTML). */
  text?: string;
  /** Template UUID — alternative to providing `html`/`subject`. */
  templateId?: string;
  /** Variables for Handlebars rendering ({{var}} and {{#each arr}}). */
  data?: Record<string, unknown>;
  /** Nature of the send — see {@link EmailType}. Declare `marketing` explicitly. */
  email_type?: EmailType;
  /** Linked automation run ID — internal, usually omitted. */
  automation_run_id?: string;
  /** Linked campaign ID — internal, usually omitted. */
  campaign_id?: string;
  /** ISO 8601 datetime to schedule the send. If omitted, sends immediately. */
  scheduled_at?: string;
  /** Timezone for `scheduled_at` interpretation (e.g. `America/Lima`). */
  timezone?: string;
  /** Attachments (base64-encoded). */
  attachments?: EmailAttachment[];
  /** CC recipients. */
  cc?: string | string[];
  /** BCC recipients. */
  bcc?: string | string[];
  /** Custom headers (e.g. `List-Unsubscribe`). */
  custom_headers?: CustomHeader[];
  /** Message-ID this email is replying to (RFC 5322 threading). */
  in_reply_to?: string;
  /** References header for threading. */
  references?: string;
  /** Existing thread ID to attach to. */
  thread_id?: string;
  /**
   * If true, validates input and renders template without sending.
   * Returns the rendered html/subject. No queue, no activity, no counters.
   */
  dry_run?: boolean;
}

/**
 * Response from `rqe.emails.send` (immediate send).
 */
export interface SendEmailResponse {
  success: true;
  queued: true;
  /** BullMQ job ID. */
  jobId: string;
  /** Activity row UUID — use for tracking and webhook correlation. */
  email_id: string | null;
  /** Same as `email_id` (legacy alias). */
  activityId: string | null;
  message: string;
}

/**
 * Response when `scheduled_at` is provided.
 */
export interface SendEmailScheduledResponse {
  success: true;
  scheduled: true;
  scheduled_send_id: string;
  scheduled_for: string;
  scheduled_for_local: string;
  timezone: string;
  message: string;
}

/**
 * Response when `dry_run: true` is provided.
 */
export interface SendEmailDryRunResponse {
  dry_run: true;
  test_mode: boolean;
  sample_cart_items_injected?: boolean;
  would_send: {
    to: string[];
    cc: string[];
    bcc: string[];
    from: string;
    subject: string;
    html_preview: string;
    template_id: string | null;
    variables_used: string[];
  };
}

/**
 * One row in `rqe.emails.sendBatch`'s `recipients` array.
 */
export interface BatchRecipient {
  email: string;
  /** Per-recipient variables (overrides batch-level `data` if both provided). */
  data?: Record<string, unknown>;
  /** Per-recipient header overrides (merged on top of batch-level headers). */
  custom_headers?: Record<string, string>;
}

/**
 * Parameters for `rqe.emails.sendBatch` — POST /v1/send-batch.
 *
 * Broadcast model: ONE template/html sent to MANY recipients in a single request.
 * Up to 10,000 recipients per call.
 */
export interface BatchSendParams {
  /** Sender email — must be a verified sender. */
  sender: string;
  senderName?: string;
  /** Subject line. Required unless using `templateId`. */
  subject?: string;
  /** HTML body. Required unless using `templateId`. */
  html?: string;
  /** Template UUID — alternative to `html`/`subject`. */
  templateId?: string;
  /** Nature of the send — see {@link EmailType}. Declare `marketing` explicitly. */
  email_type?: EmailType;
  /** ISO 8601 datetime to schedule the entire batch. */
  scheduled_at?: string;
  /** Batch-level custom headers, merged with per-recipient `custom_headers`. */
  custom_headers?: Record<string, string>;
  /** Recipients (1–10,000). */
  recipients: BatchRecipient[];
  dry_run?: boolean;
}

/**
 * Response from `rqe.emails.sendBatch`.
 */
export interface SendBatchResponse {
  batch_id: string;
  total: number;
  queued: number;
  scheduled: boolean;
  scheduled_for: string | null;
  activities: Array<{ email: string; activity_id: string | null }>;
}
