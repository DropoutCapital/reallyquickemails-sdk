/**
 * Parameters to enroll a contact in an automation.
 */
export interface EnrollAutomationParams {
  /** Email of the contact to enroll. */
  contact_email: string;
  /** Variables passed to the automation steps (Handlebars context). */
  variables?: Record<string, unknown>;
  /** External reference ID — used later for cancel-by-external-id. */
  external_id?: string;
}

export interface EnrollAutomationResponse {
  run_id: string;
  status: 'active' | 'queued';
}

export interface CancelAutomationParams {
  /** Email of the contact whose run should be cancelled. */
  contact_email: string;
}

export interface CancelByExternalIdParams {
  external_id: string;
}

export interface CancelAutomationResponse {
  cancelled: boolean;
  /** Number of runs cancelled (0 if no active run found). */
  cancelled_count: number;
}
