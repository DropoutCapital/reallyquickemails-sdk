import type { Response } from '../interfaces';
import type { RQE } from '../rqe';
import type {
  AddTagsParams,
  Lead,
  SetAttributesParams,
  UpsertLeadParams,
  UpsertLeadResponse,
} from './interfaces';

/**
 * Leads (contacts) module — manage contacts in your project.
 *
 * Backend route: `/v1/leads` (DB table: `recipients`).
 */
export class Leads {
  constructor(private readonly rqe: RQE) {}

  /**
   * Create or update a lead by email. Properties are merged.
   *
   * @example
   * ```ts
   * await rqe.leads.upsert({
   *   email: 'user@example.com',
   *   first_name: 'Adriano',
   *   properties: { plan: 'pro', signup_date: '2026-04-27' },
   * });
   * ```
   */
  async upsert(params: UpsertLeadParams): Promise<Response<UpsertLeadResponse>> {
    return this.rqe.fetchRequest<UpsertLeadResponse>('/v1/leads', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  /**
   * Get a lead by ID.
   */
  async get(id: string): Promise<Response<Lead>> {
    return this.rqe.fetchRequest<Lead>(`/v1/leads/${encodeURIComponent(id)}`, {
      method: 'GET',
    });
  }

  /**
   * Delete a lead by ID. Idempotent — succeeds even if lead doesn't exist.
   */
  async delete(id: string): Promise<Response<{ deleted: boolean }>> {
    return this.rqe.fetchRequest<{ deleted: boolean }>(
      `/v1/leads/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
    );
  }

  /**
   * Add tags to a lead by email. Tags are appended (no duplicates).
   */
  async addTags(
    email: string,
    tags: string[],
  ): Promise<Response<{ tags: string[] }>> {
    const params: AddTagsParams = { tags };
    return this.rqe.fetchRequest<{ tags: string[] }>(
      `/v1/leads/${encodeURIComponent(email)}/tags`,
      { method: 'POST', body: JSON.stringify(params) },
    );
  }

  /**
   * Remove specific tags from a lead.
   */
  async removeTags(
    email: string,
    tags: string[],
  ): Promise<Response<{ tags: string[] }>> {
    return this.rqe.fetchRequest<{ tags: string[] }>(
      `/v1/leads/${encodeURIComponent(email)}/tags`,
      { method: 'DELETE', body: JSON.stringify({ tags }) },
    );
  }

  /**
   * Get all tags for a lead.
   */
  async getTags(email: string): Promise<Response<{ tags: string[] }>> {
    return this.rqe.fetchRequest<{ tags: string[] }>(
      `/v1/leads/${encodeURIComponent(email)}/tags`,
      { method: 'GET' },
    );
  }

  /**
   * Set custom attributes (data properties) on a lead. Merges with existing.
   */
  async setAttributes(
    email: string,
    attributes: Record<string, unknown>,
  ): Promise<Response<{ attributes: Record<string, unknown> }>> {
    const params: SetAttributesParams = { attributes };
    return this.rqe.fetchRequest<{ attributes: Record<string, unknown> }>(
      `/v1/leads/${encodeURIComponent(email)}/attributes`,
      { method: 'POST', body: JSON.stringify(params) },
    );
  }

  /**
   * Get custom attributes for a lead.
   */
  async getAttributes(
    email: string,
  ): Promise<Response<{ attributes: Record<string, unknown> }>> {
    return this.rqe.fetchRequest<{ attributes: Record<string, unknown> }>(
      `/v1/leads/${encodeURIComponent(email)}/attributes`,
      { method: 'GET' },
    );
  }
}
