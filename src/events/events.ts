import type { Response } from '../interfaces';
import type { RQE } from '../rqe';
import type {
  BulkEventResponse,
  ListEventsFilter,
  ListEventsResponse,
  TrackEventParams,
  TrackEventResponse,
} from './interfaces';

/**
 * Events module — track custom events for segmentation and triggering automations.
 *
 * Backend route: `/v1/events` (PRD 50 — events foundation).
 */
export class Events {
  constructor(private readonly rqe: RQE) {}

  /**
   * Track a single custom event.
   *
   * @example
   * ```ts
   * await rqe.events.track({
   *   event_name: 'offer_accepted',
   *   contact_email: 'merchant@example.com',
   *   data: { offer_id: 'xyz', amount_usd: 5000 },
   * });
   * ```
   */
  async track(params: TrackEventParams): Promise<Response<TrackEventResponse>> {
    return this.rqe.fetchRequest<TrackEventResponse>('/v1/events', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  /**
   * Track up to 100 events in a single request.
   */
  async bulk(events: TrackEventParams[]): Promise<Response<BulkEventResponse>> {
    return this.rqe.fetchRequest<BulkEventResponse>('/v1/events/bulk', {
      method: 'POST',
      body: JSON.stringify({ events }),
    });
  }

  /**
   * List events with filters and cursor pagination.
   */
  async list(filter: ListEventsFilter = {}): Promise<Response<ListEventsResponse>> {
    const params = new URLSearchParams();
    if (filter.contact_email) params.set('contact_email', filter.contact_email);
    if (filter.event_name) params.set('event_name', filter.event_name);
    if (filter.from_date) params.set('from_date', filter.from_date);
    if (filter.to_date) params.set('to_date', filter.to_date);
    if (filter.limit) params.set('limit', String(filter.limit));
    if (filter.cursor) params.set('cursor', filter.cursor);

    const qs = params.toString();
    const path = `/v1/events${qs ? `?${qs}` : ''}`;
    return this.rqe.fetchRequest<ListEventsResponse>(path, { method: 'GET' });
  }
}
