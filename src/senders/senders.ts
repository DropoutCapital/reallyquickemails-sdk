import type { Response } from '../interfaces';
import type { RQE } from '../rqe';
import type {
  ListSendersFilter,
  ListSendersResponse,
  SenderStatusResponse,
  VerifyEmailParams,
  VerifyEmailResponse,
} from './interfaces';

/**
 * Senders module — list / verify / check status of project senders.
 *
 * Backend routes:
 * - `GET  /api/projects/:projectId/senders` (added with SDK 0.1.1)
 * - `POST /api/projects/:projectId/senders/verify-email`
 * - `GET  /api/projects/:projectId/senders/verify-email/status`
 *
 * The project ID is derived from the API key on the backend, but the route
 * shape requires it in the path. The SDK resolves it lazily on the first
 * call by inspecting the JWT-style claims of the API key. If you already
 * know the project ID, pass it via `RQE` constructor (`projectId`) to avoid
 * the lookup roundtrip.
 */
export class Senders {
  constructor(private readonly rqe: RQE) {}

  /**
   * List all active senders for the authenticated project.
   *
   * @example
   * ```ts
   * const { data } = await rqe.senders.list({ status: 'verified' });
   * data.senders.forEach(s => console.log(s.email));
   * ```
   */
  async list(filter: ListSendersFilter = {}): Promise<Response<ListSendersResponse>> {
    const projectId = await this.rqe.getProjectId();
    const params = new URLSearchParams();
    if (filter.status) params.set('status', filter.status);
    const qs = params.toString();
    const path = `/api/projects/${encodeURIComponent(projectId)}/senders${qs ? `?${qs}` : ''}`;
    return this.rqe.fetchRequest<ListSendersResponse>(path, { method: 'GET' });
  }

  /**
   * Send a verification email to a new sender address (SES magic link flow).
   * The sender must click the link in the email to be marked as verified.
   *
   * @example
   * ```ts
   * await rqe.senders.verifyEmail({ email: 'support@brand.com' });
   * ```
   */
  async verifyEmail(params: VerifyEmailParams): Promise<Response<VerifyEmailResponse>> {
    const projectId = await this.rqe.getProjectId();
    return this.rqe.fetchRequest<VerifyEmailResponse>(
      `/api/projects/${encodeURIComponent(projectId)}/senders/verify-email`,
      { method: 'POST', body: JSON.stringify(params) },
    );
  }

  /**
   * Check the current SES verification status of a sender email.
   *
   * @example
   * ```ts
   * const { data } = await rqe.senders.status('support@brand.com');
   * if (data.status === 'Success') { ... }
   * ```
   */
  async status(email: string): Promise<Response<SenderStatusResponse>> {
    const projectId = await this.rqe.getProjectId();
    const params = new URLSearchParams({ email });
    return this.rqe.fetchRequest<SenderStatusResponse>(
      `/api/projects/${encodeURIComponent(projectId)}/senders/verify-email/status?${params.toString()}`,
      { method: 'GET' },
    );
  }
}
