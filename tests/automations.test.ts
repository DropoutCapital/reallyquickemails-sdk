import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RQE } from '../src';

const fetchMock = vi.fn();

describe('automations', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });

  it('enroll posts to /v1/automations/:id/enroll with backend field names', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 201,
      headers: new Headers(),
      json: async () => ({
        success: true,
        automation_run_id: 'run_1',
        automation_name: 'Welcome',
        recipient_email: 'user@example.com',
        updated: false,
      }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    const { data } = await rqe.automations.enroll('auto_123', {
      email: 'user@example.com',
      data: { first_name: 'A' },
      trigger_reference_id: 'order-12345',
    });

    expect(data?.automation_run_id).toBe('run_1');
    expect(data?.updated).toBe(false);

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://api.reallyquickemails.com/v1/automations/auto_123/enroll');

    const body = JSON.parse((init as RequestInit).body as string);
    expect(body.email).toBe('user@example.com');
    expect(body.data.first_name).toBe('A');
    expect(body.trigger_reference_id).toBe('order-12345');
  });

  it('manualEnroll accepts recipient_ids + emails arrays', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({ success: true, enrolled: 2, skipped: 0, total: 2, errors: [] }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    await rqe.automations.manualEnroll('auto_123', {
      recipient_ids: ['rec-uuid-1'],
      emails: ['extra@x.com'],
    });

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toContain('/v1/automations/auto_123/manual-enroll');
    const body = JSON.parse((init as RequestInit).body as string);
    expect(body.recipient_ids).toEqual(['rec-uuid-1']);
    expect(body.emails).toEqual(['extra@x.com']);
  });

  it('cancel sends email + optional reason', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({ success: true, cancelled_count: 1, cancelled_run_ids: ['run_1'] }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    await rqe.automations.cancel('auto_123', {
      email: 'user@example.com',
      reason: 'payment_succeeded',
    });

    const [, init] = fetchMock.mock.calls[0]!;
    const body = JSON.parse((init as RequestInit).body as string);
    expect(body.email).toBe('user@example.com');
    expect(body.reason).toBe('payment_succeeded');
  });

  it('cancelByExternalId hits correct endpoint', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({ success: true, cancelled_run_id: 'run_99' }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    const { data } = await rqe.automations.cancelByExternalId('auto_123', {
      external_id: 'ext_1',
    });

    expect(data?.cancelled_run_id).toBe('run_99');
    const [url] = fetchMock.mock.calls[0]!;
    expect(url).toContain('/v1/automations/auto_123/cancel-by-external-id');
  });
});
