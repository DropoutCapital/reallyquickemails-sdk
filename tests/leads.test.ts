import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RQE } from '../src';

const fetchMock = vi.fn();

describe('leads', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });

  it('upsert hits POST /v1/leads with body', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({
        lead: { id: 'lead_1', email: 'a@b.com', created_at: '', updated_at: '' },
        created: true,
      }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    const { data, error } = await rqe.leads.upsert({
      email: 'a@b.com',
      first_name: 'Adriano',
      properties: { plan: 'pro' },
    });

    expect(error).toBeNull();
    expect(data?.created).toBe(true);

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://api.reallyquickemails.com/v1/leads');
    expect((init as RequestInit).method).toBe('POST');
    const body = JSON.parse((init as RequestInit).body as string);
    expect(body.email).toBe('a@b.com');
    expect(body.properties.plan).toBe('pro');
  });

  it('get encodes id in path', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({ id: 'lead_1', email: 'a@b.com' }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    await rqe.leads.get('lead with spaces');

    const [url] = fetchMock.mock.calls[0]!;
    expect(url).toContain('/v1/leads/lead%20with%20spaces');
  });

  it('addTags POSTs to /tags endpoint', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({ tags: ['vip', 'beta'] }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    const { data } = await rqe.leads.addTags('a@b.com', ['vip', 'beta']);

    expect(data?.tags).toEqual(['vip', 'beta']);

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toContain('/v1/leads/a%40b.com/tags');
    expect((init as RequestInit).method).toBe('POST');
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
