/**
 * Lead (contact) base shape.
 */
export interface Lead {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  /** Custom properties — arbitrary key/value pairs (e.g. `signup_date`, `plan`). */
  data?: Record<string, unknown>;
  tags?: string[];
  created_at: string;
  updated_at: string;
}

/**
 * Parameters to upsert (create or update) a lead.
 */
export interface UpsertLeadParams {
  email: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  /** Custom properties (merged with existing — set null to clear a key). */
  properties?: Record<string, unknown>;
  /** Tags to attach (replace strategy by default). */
  tags?: string[];
}

export interface UpsertLeadResponse {
  lead: Lead;
  /** True if a new record was created, false if existing was updated. */
  created: boolean;
}

export interface AddTagsParams {
  tags: string[];
}

export interface SetAttributesParams {
  attributes: Record<string, unknown>;
}
