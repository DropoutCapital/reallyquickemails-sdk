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
 * Tag pair for analytics / filtering.
 */
export interface EmailTag {
  name: string;
  value: string;
}

/**
 * Custom header key/value pair.
 */
export interface CustomHeader {
  key: string;
  value: string;
}

/**
 * Parameters for `rqe.emails.send`.
 */
export interface SendEmailParams {
  /** Sender email or formatted `"Name <email@domain.com>"`. Must be a verified sender. */
  from: string;
  /** Display name for the sender (optional). Combined with `from` if `from` lacks `<...>`. */
  senderName?: string;
  /** Recipient email (single string for transactional). */
  recipient: string;
  /** Subject line. */
  subject: string;
  /** HTML body. Provide either `html`, `text`, or `templateId`. */
  html?: string;
  /** Plain text body (fallback for HTML clients). */
  text?: string;
  /** Reference an existing template instead of `html`/`text`. */
  templateId?: string;
  /** Variables for Handlebars rendering (when using `templateId` or template HTML). */
  data?: Record<string, unknown>;
  /** Email type tag for filtering activity (e.g. 'welcome', 'transactional'). */
  email_type?: string;
  /** Linked automation run ID (internal — usually omitted by external SDK callers). */
  automation_run_id?: string;
  /** Linked campaign ID (internal — usually omitted). */
  campaign_id?: string;
  /** ISO 8601 datetime to schedule send. If omitted, sends immediately. */
  scheduled_at?: string;
  /** Timezone string (e.g. 'America/Lima') for `scheduled_at` interpretation. */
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
   * If true, validates input + renders template but does NOT send.
   * Returns the rendered html/subject without enqueuing or affecting counters.
   */
  dry_run?: boolean;
}

/**
 * Response from `rqe.emails.send`.
 */
export interface SendEmailResponse {
  /** Unique message ID — use for tracking, webhooks, and reply threading. */
  message_id: string;
  /** Initial status. Most sends start as `queued` and transition to `sent` async. */
  status: 'queued' | 'sent' | 'scheduled';
  /** Activity ID (internal tracking). */
  activity_id?: string;
}

/**
 * Response from `rqe.emails.sendBatch`.
 */
export interface SendBatchResponse {
  /** Batch ID for grouping the sends. */
  batch_id: string;
  /** Number of emails accepted into the batch. */
  count: number;
  /** Per-email IDs returned from the batch. */
  message_ids: string[];
}
