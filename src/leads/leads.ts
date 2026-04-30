import type { Response } from '../interfaces';
import type { RQE } from '../rqe';
import type {
  AttributesResponse,
  LeadEnvelope,
  ListLeadsFilter,
  ListLeadsResponse,
  TagsResponse,
  UpdateLeadParams,
  UpsertLeadParams,
  UpsertLeadResponse,
  UpsertManyLeadsParams,
} from './interfaces';

/**
 * Leads (contacts) module — backend route `/v1/leads`.
 *
 * Backend stores leads in DB table `recipients`. Custom data lives in `data`
 * (a JSONB column). Tags are stored under `data._tags` and exposed via the
 * dedicated tag endpoints.
 */
export class Leads {
  constructor(private readonly rqe: RQE) {}

  /**
   * Create or update a single lead by email — POST `/v1/leads`.
   *
   * @example
   * ```ts
   * await rqe.leads.upsert({
   *   email: 'user@example.com',
   *   data: { plan: 'pro', signup_date: '2026-04-27' },
   *   segment_ids: ['seg-uuid-1'],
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
   * Bulk upsert up to 1000 leads in a single request — POST `/v1/leads`.
   *
   * @example
   * ```ts
   * await rqe.leads.upsertMany({
   *   leads: [
   *     { email: 'a@x.com', data: { plan: 'pro' } },
   *     { email: 'b@x.com', segment_ids: ['seg-1'] },
   *   ],
   * });
   * ```
   */
  async upsertMany(params: UpsertManyLeadsParams): Promise<Response<UpsertLeadResponse>> {
    return this.rqe.fetchRequest<UpsertLeadResponse>('/v1/leads', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  /**
   * List leads with pagination — GET `/v1/leads`.
   */
  async list(filter: ListLeadsFilter = {}): Promise<Response<ListLeadsResponse>> {
    const params = new URLSearchParams();
    if (filter.page) params.set('page', String(filter.page));
    if (filter.per_page) params.set('per_page', String(filter.per_page));
    if (filter.search) params.set('search', filter.search);
    if (filter.segment_id) params.set('segment_id', filter.segment_id);
    const qs = params.toString();
    return this.rqe.fetchRequest<ListLeadsResponse>(`/v1/leads${qs ? `?${qs}` : ''}`, {
      method: 'GET',
    });
  }

  /**
   * Get a single lead by UUID — GET `/v1/leads/:id`.
   */
  async get(id: string): Promise<Response<LeadEnvelope>> {
    return this.rqe.fetchRequest<LeadEnvelope>(`/v1/leads/${encodeURIComponent(id)}`, {
      method: 'GET',
    });
  }

  /**
   * Update a lead by UUID — PUT `/v1/leads/:id`.
   *
   * `segment_ids` REPLACES existing memberships when provided.
   */
  async update(id: string, params: UpdateLeadParams): Promise<Response<LeadEnvelope>> {
    return this.rqe.fetchRequest<LeadEnvelope>(`/v1/leads/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(params),
    });
  }

  /**
   * Delete a lead by UUID — DELETE `/v1/leads/:id`.
   */
  async delete(id: string): Promise<Response<{ success: true }>> {
    return this.rqe.fetchRequest<{ success: true }>(`/v1/leads/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  }

  /**
   * Add tags to a lead by email — POST `/v1/leads/:email/tags`.
   * Tags are appended (no duplicates).
   */
  async addTags(email: string, tags: string[]): Promise<Response<TagsResponse>> {
    return this.rqe.fetchRequest<TagsResponse>(`/v1/leads/${encodeURIComponent(email)}/tags`, {
      method: 'POST',
      body: JSON.stringify({ tags }),
    });
  }

  /**
   * Remove specific tags from a lead — DELETE `/v1/leads/:email/tags`.
   */
  async removeTags(email: string, tags: string[]): Promise<Response<TagsResponse>> {
    return this.rqe.fetchRequest<TagsResponse>(`/v1/leads/${encodeURIComponent(email)}/tags`, {
      method: 'DELETE',
      body: JSON.stringify({ tags }),
    });
  }

  /**
   * Get all tags for a lead — GET `/v1/leads/:email/tags`.
   */
  async getTags(email: string): Promise<Response<TagsResponse>> {
    return this.rqe.fetchRequest<TagsResponse>(`/v1/leads/${encodeURIComponent(email)}/tags`, {
      method: 'GET',
    });
  }

  /**
   * Set / merge custom attributes on a lead — POST `/v1/leads/:email/attributes`.
   *
   * The `attributes` object is sent as the raw request body and shallow-merged
   * with the lead's existing `data` (preserving the internal `_tags` field).
   */
  async setAttributes(
    email: string,
    attributes: Record<string, unknown>,
  ): Promise<Response<AttributesResponse>> {
    return this.rqe.fetchRequest<AttributesResponse>(
      `/v1/leads/${encodeURIComponent(email)}/attributes`,
      { method: 'POST', body: JSON.stringify(attributes) },
    );
  }

  /**
   * Get custom attributes for a lead — GET `/v1/leads/:email/attributes`.
   * Returns `data` without the internal `_tags` key.
   */
  async getAttributes(email: string): Promise<Response<AttributesResponse>> {
    return this.rqe.fetchRequest<AttributesResponse>(
      `/v1/leads/${encodeURIComponent(email)}/attributes`,
      { method: 'GET' },
    );
  }
}
