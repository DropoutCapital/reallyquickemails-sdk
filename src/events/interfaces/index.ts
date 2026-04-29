/**
 * Custom event tracked for a contact.
 */
export interface TrackEventParams {
  /** Event name (e.g. 'invoice_uploaded', 'offer_accepted'). Lowercase + underscores recommended. */
  event_name: string;
  /** Contact email — must exist as a lead, will be auto-upserted otherwise. */
  contact_email: string;
  /** Optional event payload (custom data, max ~10KB). */
  data?: Record<string, unknown>;
  /** ISO 8601 timestamp. Defaults to server time if omitted. */
  occurred_at?: string;
}

export interface TrackEventResponse {
  event_id: string;
  /** True if a new lead was auto-created from `contact_email`. */
  contact_created: boolean;
}

export interface BulkEventResponse {
  /** Number of events accepted. */
  count: number;
  /** Per-event IDs in the order received. */
  event_ids: string[];
}

export interface ListEventsFilter {
  contact_email?: string;
  event_name?: string;
  /** ISO datetime — events `>=` this date. */
  from_date?: string;
  /** ISO datetime — events `<` this date. */
  to_date?: string;
  /** Page size, default 50, max 100. */
  limit?: number;
  /** Cursor for pagination (from previous response). */
  cursor?: string;
}

export interface ListEventsResponse {
  events: Array<{
    id: string;
    event_name: string;
    contact_email: string;
    data: Record<string, unknown>;
    occurred_at: string;
  }>;
  /** Cursor for next page. Null if no more results. */
  next_cursor: string | null;
}
