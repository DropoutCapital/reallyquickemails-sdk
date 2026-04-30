import type { Response } from '../interfaces';
import type { RQE } from '../rqe';
import type {
  CancelAutomationParams,
  CancelAutomationResponse,
  CancelByExternalIdParams,
  CancelByExternalIdResponse,
  EnrollAutomationParams,
  EnrollAutomationResponse,
  ManualEnrollParams,
  ManualEnrollResponse,
} from './interfaces';

/**
 * Automations module — enroll/cancel contacts in automation flows.
 *
 * Backend routes: `/v1/automations/:id/{enroll,manual-enroll,cancel,cancel-by-external-id}`.
 */
export class Automations {
  constructor(private readonly rqe: RQE) {}

  /**
   * Enroll a single contact in an automation — POST `/v1/automations/:id/enroll`.
   *
   * Idempotent when `trigger_reference_id` is provided.
   *
   * @example
   * ```ts
   * await rqe.automations.enroll('automation-uuid', {
   *   email: 'user@example.com',
   *   data: { first_name: 'Adriano', plan: 'pro' },
   *   trigger_reference_id: 'order-12345',
   * });
   * ```
   */
  async enroll(
    automationId: string,
    params: EnrollAutomationParams,
  ): Promise<Response<EnrollAutomationResponse>> {
    return this.rqe.fetchRequest<EnrollAutomationResponse>(
      `/v1/automations/${encodeURIComponent(automationId)}/enroll`,
      {
        method: 'POST',
        body: JSON.stringify(params),
      },
    );
  }

  /**
   * Bulk-enroll multiple contacts (UI-style "trigger manual") —
   * POST `/v1/automations/:id/manual-enroll`.
   *
   * Pass `recipient_ids` (UUIDs) or `emails`, or both. At least one required.
   */
  async manualEnroll(
    automationId: string,
    params: ManualEnrollParams,
  ): Promise<Response<ManualEnrollResponse>> {
    return this.rqe.fetchRequest<ManualEnrollResponse>(
      `/v1/automations/${encodeURIComponent(automationId)}/manual-enroll`,
      {
        method: 'POST',
        body: JSON.stringify(params),
      },
    );
  }

  /**
   * Cancel all active runs for a recipient — POST `/v1/automations/:id/cancel`.
   */
  async cancel(
    automationId: string,
    params: CancelAutomationParams,
  ): Promise<Response<CancelAutomationResponse>> {
    return this.rqe.fetchRequest<CancelAutomationResponse>(
      `/v1/automations/${encodeURIComponent(automationId)}/cancel`,
      {
        method: 'POST',
        body: JSON.stringify(params),
      },
    );
  }

  /**
   * Cancel an active run by its `external_id` —
   * POST `/v1/automations/:id/cancel-by-external-id`.
   *
   * Counterpart to the idempotent `enroll` flow that used `trigger_reference_id`.
   */
  async cancelByExternalId(
    automationId: string,
    params: CancelByExternalIdParams,
  ): Promise<Response<CancelByExternalIdResponse>> {
    return this.rqe.fetchRequest<CancelByExternalIdResponse>(
      `/v1/automations/${encodeURIComponent(automationId)}/cancel-by-external-id`,
      {
        method: 'POST',
        body: JSON.stringify(params),
      },
    );
  }
}
