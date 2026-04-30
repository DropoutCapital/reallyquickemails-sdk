import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RQE } from '../src';

const fetchMock = vi.fn();

describe('leads', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });

  it('upsert hits POST /v1/leads with `data` field', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 201,
      headers: new Headers(),
      json: async () => ({
        success: true,
        total: 1,
        leads: [{ id: 'lead_1', email: 'a@b.com', created: true }],
      }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    const { data, error } = await rqe.leads.upsert({
      email: 'a@b.com',
      data: { plan: 'pro' },
    });

    expect(error).toBeNull();
    expect(data?.leads[0].created).toBe(true);

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://api.reallyquickemails.com/v1/leads');
    expect((init as RequestInit).method).toBe('POST');
    const body = JSON.parse((init as RequestInit).body as string);
    expect(body.email).toBe('a@b.com');
    expect(body.data.plan).toBe('pro');
  });

  it('upsertMany sends `leads` array', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 201,
      headers: new Headers(),
      json: async () => ({
        success: true,
        total: 2,
        leads: [
          { id: '1', email: 'a@x.com', created: true },
          { id: '2', email: 'b@x.com', created: false },
        ],
      }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    await rqe.leads.upsertMany({
      leads: [{ email: 'a@x.com' }, { email: 'b@x.com', data: { foo: 1 } }],
    });

    const [, init] = fetchMock.mock.calls[0]!;
    const body = JSON.parse((init as RequestInit).body as string);
    expect(body.leads).toHaveLength(2);
    expect(body.leads[1].data.foo).toBe(1);
  });

  it('get encodes id in path', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({
        success: true,
        lead: { id: 'lead_1', email: 'a@b.com', data: {}, created_at: '', updated_at: '' },
      }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    await rqe.leads.get('lead with spaces');

    const [url] = fetchMock.mock.calls[0]!;
    expect(url).toContain('/v1/leads/lead%20with%20spaces');
  });

  it('addTags POSTs tags array to /tags endpoint', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({ success: true, tags: ['vip', 'beta'] }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    const { data } = await rqe.leads.addTags('a@b.com', ['vip', 'beta']);

    expect(data?.tags).toEqual(['vip', 'beta']);

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toContain('/v1/leads/a%40b.com/tags');
    expect((init as RequestInit).method).toBe('POST');
    const body = JSON.parse((init as RequestInit).body as string);
    expect(body.tags).toEqual(['vip', 'beta']);
  });

  it('setAttributes sends raw object as body (not wrapped)', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({ success: true, data: { plan: 'pro', total_orders: 5 } }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    await rqe.leads.setAttributes('a@b.com', { plan: 'pro', total_orders: 5 });

    const [, init] = fetchMock.mock.calls[0]!;
    const body = JSON.parse((init as RequestInit).body as string);
    // Body must be the attributes object directly — backend reads `req.body` as the attrs map.
    expect(body.plan).toBe('pro');
    expect(body.total_orders).toBe(5);
    expect(body.attributes).toBeUndefined();
  });

  it('returns 404 error gracefully', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 404,
      statusText: 'Not Found',
      headers: new Headers(),
      text: async () => JSON.stringify({ error: 'Lead not found' }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    const { data, error } = await rqe.leads.get('missing');

    expect(data).toBeNull();
    expect(error?.statusCode).toBe(404);
  });
});
