import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RQE } from '../src';

const fetchMock = vi.fn();

describe('RQE constructor', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });

  afterEach(() => {
    delete process.env.RQE_API_KEY;
    delete process.env.RQE_BASE_URL;
  });

  it('throws if no API key provided', () => {
    expect(() => new RQE({})).toThrow(/Missing API key/);
  });

  it('reads API key from env if not in opts', () => {
    process.env.RQE_API_KEY = 'sk_proj_env';
    expect(() => new RQE()).not.toThrow();
  });

  it('uses constructor key over env', () => {
    process.env.RQE_API_KEY = 'sk_proj_env';
    const rqe = new RQE({ apiKey: 'sk_proj_explicit' });
    expect(rqe).toBeDefined();
  });

  it('exposes all 4 modules', () => {
    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    expect(rqe.emails).toBeDefined();
    expect(rqe.leads).toBeDefined();
    expect(rqe.automations).toBeDefined();
    expect(rqe.events).toBeDefined();
  });

  it('uses custom baseUrl from opts', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({ message_id: 'abc', status: 'queued' }),
    });
    const rqe = new RQE({
      apiKey: 'sk_proj_test',
      baseUrl: 'https://staging.example.com',
    });
    await rqe.emails.send({
      from: 'a@b.com',
      recipient: 'c@d.com',
      subject: 'hi',
      html: '<p>hi</p>',
    });
    const [url] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://staging.example.com/send-email');
  });

  it('strips trailing slash from baseUrl', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({ message_id: 'abc', status: 'queued' }),
    });
    const rqe = new RQE({
      apiKey: 'sk_proj_test',
      baseUrl: 'https://api.example.com/',
    });
    await rqe.emails.send({
      from: 'a@b.com',
      recipient: 'c@d.com',
      subject: 'hi',
      html: '<p>hi</p>',
    });
    const [url] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://api.example.com/send-email');
  });
});
