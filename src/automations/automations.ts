import type { Response } from '../interfaces';
import type { RQE } from '../rqe';
import type {
  CancelAutomationParams,
  CancelAutomationResponse,
  CancelByExternalIdParams,
  EnrollAutomationParams,
  EnrollAutomationResponse,
} from './interfaces';

/**
 * Automations module — enroll/cancel contacts in automation flows.
 *
 * Backend routes: `/v1/automations/:id/{enroll,manual-enroll,cancel,cancel-by-external-id}`.
 */
export class Automations {
  constructor(private readonly rqe: RQE) {}

  /**
   * Enroll a contact in an automation flow. Triggers from external event.
   *
   * @param automationId UUID of the automation.
   * @example
   * ```ts
   * await rqe.automations.enroll('automation-uuid', {
   *   contact_email: 'user@example.com',
   *   variables: { first_name: 'Adriano', plan: 'pro' },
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
   * Manually enroll — same as `enroll` but bypasses any conditional rules.
   * Use when you want to force-trigger regardless of user filters.
   */
  async manualEnroll(
    automationId: string,
    params: EnrollAutomationParams,
  ): Promise<Response<EnrollAutomationResponse>> {
    return this.rqe.fetchRequest<EnrollAutomationResponse>(
      `/v1/automations/${encodeURIComponent(automationId)}/manual-enroll`,
      {
        method: 'POST',
        body: JSON.stringify(params),
      },
    );
  }

  /**
   * Cancel an active run for a specific contact in this automation.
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
   * Cancel a run by the `external_id` provided at enrollment.
   * Useful when you don't have the contact email but tracked your own ref.
   */
  async cancelByExternalId(
    automationId: string,
    params: CancelByExternalIdParams,
  ): Promise<Response<CancelAutomationResponse>> {
    return this.rqe.fetchRequest<CancelAutomationResponse>(
      `/v1/automations/${encodeURIComponent(automationId)}/cancel-by-external-id`,
      {
        method: 'POST',
        body: JSON.stringify(params),
      },
    );
  }
}
