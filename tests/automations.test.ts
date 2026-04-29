import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RQE } from '../src';

const fetchMock = vi.fn();

describe('automations', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });

  it('enroll posts to /v1/automations/:id/enroll', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({ run_id: 'run_1', status: 'active' }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    const { data } = await rqe.automations.enroll('auto_123', {
      contact_email: 'user@example.com',
      variables: { first_name: 'A' },
    });

    expect(data?.run_id).toBe('run_1');
    const [url] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://api.reallyquickemails.com/v1/automations/auto_123/enroll');
  });

  it('cancelByExternalId hits correct endpoint', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({ cancelled: true, cancelled_count: 1 }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    await rqe.automations.cancelByExternalId('auto_123', { external_id: 'ext_1' });

    const [url] = fetchMock.mock.calls[0]!;
    expect(url).toContain('/v1/automations/auto_123/cancel-by-external-id');
  });
});
