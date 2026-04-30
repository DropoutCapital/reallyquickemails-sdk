/**
 * Custom event tracked for a contact — backend route `/v1/events` (PRD 50).
 */
export interface TrackEventParams {
  /** Contact email — auto-creates the lead if it doesn't exist. */
  email: string;
  /** Event name (e.g. `order_placed`, `offer_accepted`). Lowercase + underscores recommended. */
  event: string;
  /** Optional event payload (custom data, ~10KB max). */
  properties?: Record<string, unknown>;
  /** ISO 8601 timestamp. Defaults to server time if omitted. */
  timestamp?: string;
}

export interface TrackEventResponse {
  success: true;
  event_id: string;
  recipient_id: string;
  /** True if the lead was auto-created from `email`. */
  created_lead: boolean;
}

/**
 * Bulk tracking — backend route `/v1/events/bulk`. Up to 1000 events per call.
 */
export interface BulkEventResponse {
  success: true;
  total: number;
  /** Number of leads auto-created from this batch. */
  created_leads: number;
}

/**
 * Filter for `rqe.events.list` — GET `/v1/events`.
 */
export interface ListEventsFilter {
  /** Filter by contact email (exact match, normalized to lowercase). */
  email?: string;
  /** Filter by event name (exact match). */
  event?: string;
  /** ISO datetime — events `>=` this timestamp. */
  since?: string;
  /** ISO datetime — events `<=` this timestamp. */
  until?: string;
  /** Page number, 1-indexed. Default 1. */
  page?: number;
  /** Page size. Default 50, max 200. */
  per_page?: number;
}

/**
 * One event row returned by `rqe.events.list`.
 */
export interface EventRow {
  id: string;
  email: string;
  event: string;
  properties: Record<string, unknown>;
  timestamp: string;
  recipient_id: string | null;
  created_at: string;
}

export interface ListEventsResponse {
  success: true;
  data: EventRow[];
  pagination: {
    page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
}
