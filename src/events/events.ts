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
 * Events module — track custom events for segmentation and trigger automations.
 *
 * Backend routes: `/v1/events`, `/v1/events/bulk` (PRD 50).
 */
export class Events {
  constructor(private readonly rqe: RQE) {}

  /**
   * Track a single custom event — POST `/v1/events`.
   *
   * @example
   * ```ts
   * await rqe.events.track({
   *   email: 'merchant@example.com',
   *   event: 'offer_accepted',
   *   properties: { offer_id: 'xyz', amount_usd: 5000 },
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
   * Track up to 1000 events in a single request — POST `/v1/events/bulk`.
   */
  async bulk(events: TrackEventParams[]): Promise<Response<BulkEventResponse>> {
    return this.rqe.fetchRequest<BulkEventResponse>('/v1/events/bulk', {
      method: 'POST',
      body: JSON.stringify({ events }),
    });
  }

  /**
   * List events with filters and offset pagination — GET `/v1/events`.
   */
  async list(filter: ListEventsFilter = {}): Promise<Response<ListEventsResponse>> {
    const params = new URLSearchParams();
    if (filter.email) params.set('email', filter.email);
    if (filter.event) params.set('event', filter.event);
    if (filter.since) params.set('since', filter.since);
    if (filter.until) params.set('until', filter.until);
    if (filter.page) params.set('page', String(filter.page));
    if (filter.per_page) params.set('per_page', String(filter.per_page));

    const qs = params.toString();
    const path = `/v1/events${qs ? `?${qs}` : ''}`;
    return this.rqe.fetchRequest<ListEventsResponse>(path, { method: 'GET' });
  }
}
