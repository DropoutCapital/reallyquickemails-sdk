import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RQE } from '../src';

const fetchMock = vi.fn();

describe('events', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });

  it('track POSTs to /v1/events with backend field names', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 201,
      headers: new Headers(),
      json: async () => ({
        success: true,
        event_id: 'ev_1',
        recipient_id: 'rec_1',
        created_lead: false,
      }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    const { data } = await rqe.events.track({
      email: 'a@b.com',
      event: 'order_placed',
      properties: { order_id: 'o1', total: 99 },
    });

    expect(data?.event_id).toBe('ev_1');
    expect(data?.created_lead).toBe(false);

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://api.reallyquickemails.com/v1/events');

    const body = JSON.parse((init as RequestInit).body as string);
    expect(body.event).toBe('order_placed');
    expect(body.email).toBe('a@b.com');
    expect(body.properties.order_id).toBe('o1');
  });

  it('list builds querystring with backend filter names', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({
        success: true,
        data: [],
        pagination: { page: 1, per_page: 10, total: 0, total_pages: 0 },
      }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    await rqe.events.list({
      email: 'a@b.com',
      event: 'order_placed',
      per_page: 10,
    });

    const [url] = fetchMock.mock.calls[0]!;
    expect(url).toContain('email=a%40b.com');
    expect(url).toContain('event=order_placed');
    expect(url).toContain('per_page=10');
  });

  it('bulk wraps events array', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 201,
      headers: new Headers(),
      json: async () => ({ success: true, total: 2, created_leads: 1 }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    const { data } = await rqe.events.bulk([
      { email: 'x@y.com', event: 'a' },
      { email: 'z@y.com', event: 'b' },
    ]);

    expect(data?.total).toBe(2);
    expect(data?.created_leads).toBe(1);

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toContain('/v1/events/bulk');
    const body = JSON.parse((init as RequestInit).body as string);
    expect(body.events).toHaveLength(2);
    expect(body.events[0].event).toBe('a');
  });
});
