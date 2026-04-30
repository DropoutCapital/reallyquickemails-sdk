import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RQE } from '../src';

const fetchMock = vi.fn();

describe('emails.send', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });

  it('sends with auth header + content-type + user-agent', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers([['x-trace', 'abc']]),
      json: async () => ({
        success: true,
        queued: true,
        jobId: 'job_1',
        email_id: 'act_1',
        activityId: 'act_1',
        message: 'Email queued for sending',
      }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    const { data, error, headers } = await rqe.emails.send({
      sender: 'a@b.com',
      recipient: 'c@d.com',
      subject: 'Hi',
      html: '<p>hi</p>',
    });

    expect(error).toBeNull();
    expect((data as { email_id: string }).email_id).toBe('act_1');
    expect(headers['x-trace']).toBe('abc');

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://api.reallyquickemails.com/send-email');
    expect((init as RequestInit).method).toBe('POST');

    const sentHeaders = (init as RequestInit).headers as Headers;
    expect(sentHeaders.get('Authorization')).toBe('Bearer sk_proj_test');
    expect(sentHeaders.get('Content-Type')).toBe('application/json');
    expect(sentHeaders.get('User-Agent')).toMatch(/^rqe-node:/);

    const body = JSON.parse((init as RequestInit).body as string);
    expect(body.sender).toBe('a@b.com');
    expect(body.recipient).toBe('c@d.com');
  });

  it('passes idempotency key when provided', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({ success: true, queued: true, jobId: 'j', email_id: 'e', activityId: 'e', message: 'ok' }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    await rqe.emails.send(
      { sender: 'a@b.com', recipient: 'c@d.com', subject: 'Hi' },
      { idempotencyKey: 'unique-key-abc' },
    );

    const [, init] = fetchMock.mock.calls[0]!;
    const sentHeaders = (init as RequestInit).headers as Headers;
    expect(sentHeaders.get('Idempotency-Key')).toBe('unique-key-abc');
  });

  it('parses 401 error response correctly', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 401,
      statusText: 'Unauthorized',
      headers: new Headers(),
      text: async () =>
        JSON.stringify({
          name: 'unauthorized',
          statusCode: 401,
          message: 'Invalid API key',
        }),
    });

    const rqe = new RQE({ apiKey: 'wrong' });
    const { data, error } = await rqe.emails.send({
      sender: 'a@b.com',
      recipient: 'c@d.com',
      subject: 'Hi',
    });

    expect(data).toBeNull();
    expect(error?.statusCode).toBe(401);
    expect(error?.name).toBe('unauthorized');
    expect(error?.message).toBe('Invalid API key');
  });

  it('parses backend `{ error: msg }` shape', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 400,
      statusText: 'Bad Request',
      headers: new Headers(),
      text: async () => JSON.stringify({ error: 'recipient and sender are required' }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    const { error } = await rqe.emails.send({
      sender: 'a@b.com',
      recipient: '',
      subject: 'Hi',
    });

    expect(error?.statusCode).toBe(400);
    expect(error?.message).toBe('recipient and sender are required');
  });

  it('handles network error gracefully', async () => {
    fetchMock.mockRejectedValue(new Error('ECONNREFUSED'));

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    const { data, error } = await rqe.emails.send({
      sender: 'a@b.com',
      recipient: 'c@d.com',
      subject: 'Hi',
    });

    expect(data).toBeNull();
    expect(error?.name).toBe('network_error');
    expect(error?.message).toContain('ECONNREFUSED');
  });
});

describe('emails.sendBatch', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });

  it('hits /v1/send-batch with broadcast body shape', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({
        batch_id: 'b1',
        total: 2,
        queued: 2,
        scheduled: false,
        scheduled_for: null,
        activities: [
          { email: 'x@y.com', activity_id: 'a1' },
          { email: 'z@y.com', activity_id: 'a2' },
        ],
      }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    const { data } = await rqe.emails.sendBatch({
      sender: 'a@b.com',
      subject: 'Hi {{name}}',
      html: '<p>{{name}}</p>',
      recipients: [
        { email: 'x@y.com', data: { name: 'Alice' } },
        { email: 'z@y.com', data: { name: 'Bob' } },
      ],
    });

    expect(data?.batch_id).toBe('b1');
    expect(data?.total).toBe(2);

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://api.reallyquickemails.com/v1/send-batch');

    const body = JSON.parse((init as RequestInit).body as string);
    expect(body.sender).toBe('a@b.com');
    expect(body.recipients).toHaveLength(2);
    expect(body.recipients[0].email).toBe('x@y.com');
    expect(body.recipients[0].data.name).toBe('Alice');
  });
});
