/**
 * Parameters to enroll a single contact in an automation — POST `/v1/automations/:id/enroll`.
 *
 * Behavior:
 * - If `trigger_reference_id` is provided AND an active run with the same external id
 *   exists, that run's `recipient_data` is merged in place (idempotent upsert).
 * - Otherwise creates a new run. Falls back to email-based dedup if no
 *   `trigger_reference_id` (returns 409 on duplicate).
 */
export interface EnrollAutomationParams {
  /** Recipient email. Auto-upserted in `recipients` if it doesn't exist. */
  email: string;
  /** Variables passed to the automation steps (Handlebars context). */
  data?: Record<string, unknown>;
  /** External reference ID — used later for `cancelByExternalId` and idempotent upsert. */
  trigger_reference_id?: string;
}

export interface EnrollAutomationResponse {
  success: true;
  automation_run_id: string;
  automation_name: string;
  recipient_email: string;
  /** True if an existing run was updated, false if a new run was created. */
  updated: boolean;
}

/**
 * Manual-enroll parameters — POST `/v1/automations/:id/manual-enroll`.
 *
 * Bulk path that accepts either pre-resolved recipient UUIDs or raw emails.
 * At least one of the two arrays must be non-empty.
 */
export interface ManualEnrollParams {
  /** Recipient UUIDs already present in the project. */
  recipient_ids?: string[];
  /** Raw emails to upsert + enroll. Combined with `recipient_ids` if both provided. */
  emails?: string[];
}

export interface ManualEnrollResponse {
  success: true;
  enrolled: number;
  skipped: number;
  total: number;
  errors: string[];
}

/**
 * Cancel by recipient email — POST `/v1/automations/:id/cancel`.
 */
export interface CancelAutomationParams {
  email: string;
  /** Optional cancellation reason stored on the run (default `cancelled_via_api`). */
  reason?: string;
}

export interface CancelAutomationResponse {
  success: true;
  cancelled_count: number;
  cancelled_run_ids: string[];
}

/**
 * Cancel by external_id — POST `/v1/automations/:id/cancel-by-external-id`.
 */
export interface CancelByExternalIdParams {
  /** Same value passed as `trigger_reference_id` at enrollment. */
  external_id: string;
  reason?: string;
}

export interface CancelByExternalIdResponse {
  success: true;
  cancelled_run_id: string;
}
