import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RQE } from '../src';

const fetchMock = vi.fn();

describe('events', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });

  it('track POSTs to /v1/events with body', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({ event_id: 'ev_1', contact_created: false }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    const { data } = await rqe.events.track({
      event_name: 'order_placed',
      contact_email: 'a@b.com',
      data: { order_id: 'o1', total: 99 },
    });

    expect(data?.event_id).toBe('ev_1');
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://api.reallyquickemails.com/v1/events');

    const body = JSON.parse((init as RequestInit).body as string);
    expect(body.event_name).toBe('order_placed');
  });

  it('list builds querystring', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({ events: [], next_cursor: null }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    await rqe.events.list({
      contact_email: 'a@b.com',
      event_name: 'order_placed',
      limit: 10,
    });

    const [url] = fetchMock.mock.calls[0]!;
    expect(url).toContain('contact_email=a%40b.com');
    expect(url).toContain('event_name=order_placed');
    expect(url).toContain('limit=10');
  });

  it('bulk wraps events array', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({ count: 2, event_ids: ['e1', 'e2'] }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    const { data } = await rqe.events.bulk([
      { event_name: 'a', contact_email: 'x@y.com' },
      { event_name: 'b', contact_email: 'z@y.com' },
    ]);

    expect(data?.count).toBe(2);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toContain('/v1/events/bulk');
    const body = JSON.parse((init as RequestInit).body as string);
    expect(body.events).toHaveLength(2);
  });
});
