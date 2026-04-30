/**
 * Lead (contact) row — DB table `recipients`.
 */
export interface Lead {
  id: string;
  email: string;
  /** Custom properties — arbitrary key/value pairs. Backend reserves `_tags` internally. */
  data: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  /** Shopify customer ID, if linked via PRD 1. */
  shopify_customer_id?: string | null;
  /** Segment list IDs the lead belongs to (only present on `get` / `update`). */
  segment_ids?: string[];
}

/**
 * Parameters to upsert a single lead — POST `/v1/leads`.
 */
export interface UpsertLeadParams {
  email: string;
  /** Arbitrary properties (merged with existing on conflict). */
  data?: Record<string, unknown>;
  /** Segment list IDs to attach. Invalid IDs surface in `warnings`. */
  segment_ids?: string[];
}

/**
 * Parameters to upsert a batch of leads (1–1000) — POST `/v1/leads`.
 */
export interface UpsertManyLeadsParams {
  leads: UpsertLeadParams[];
}

/**
 * Response from `rqe.leads.upsert` / `upsertMany`.
 */
export interface UpsertLeadResponse {
  success: true;
  total: number;
  leads: Array<{
    id: string | null;
    email: string;
    /** True if a brand new row was created (vs. updated). */
    created: boolean;
  }>;
  warnings?: string[];
}

/**
 * Parameters to update a lead — PUT `/v1/leads/:id`.
 *
 * At least one of `email`, `data`, `segment_ids` must be present.
 * `segment_ids`, when provided, REPLACES the lead's segment memberships.
 */
export interface UpdateLeadParams {
  email?: string;
  data?: Record<string, unknown>;
  /** Replaces existing segment memberships if provided. */
  segment_ids?: string[];
}

/**
 * Pagination filter for `rqe.leads.list` — GET `/v1/leads`.
 */
export interface ListLeadsFilter {
  /** Page number, 1-indexed. Default 1. */
  page?: number;
  /** Page size. Default 50, max 200. */
  per_page?: number;
  /** Search query — matches against email and `data.name`. */
  search?: string;
  /** Filter by segment list UUID. */
  segment_id?: string;
}

export interface PaginatedResponse<T> {
  success: true;
  data: T[];
  pagination: {
    page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
}

export type ListLeadsResponse = PaginatedResponse<Lead>;

/**
 * Response shapes for tag and attribute endpoints.
 */
export interface TagsResponse {
  success: true;
  tags: string[];
}

export interface AttributesResponse {
  success: true;
  data: Record<string, unknown>;
}

export interface LeadEnvelope {
  success: true;
  lead: Lead;
}
