import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RQE } from '../src';

const fetchMock = vi.fn();
const PROJECT_ID = 'bb72efbb-c408-4d7b-ac40-e00a84c05943';

describe('senders', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });

  it('list hits GET /api/projects/:projectId/senders', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({
        success: true,
        total: 2,
        senders: [
          {
            sender_profile_id: 'sp_1',
            email: 'a@brand.com',
            sender_name: 'Brand A',
            status: 'verified',
            type: 'email',
            email_verified: true,
            domain_authenticated: false,
            created_at: '',
            updated_at: '',
          },
          {
            sender_profile_id: 'sp_2',
            email: 'b@brand.com',
            sender_name: null,
            status: 'pending',
            type: 'email',
            email_verified: false,
            domain_authenticated: false,
            created_at: '',
            updated_at: '',
          },
        ],
      }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test', projectId: PROJECT_ID });
    const { data, error } = await rqe.senders.list();

    expect(error).toBeNull();
    expect(data?.total).toBe(2);
    expect(data?.senders).toHaveLength(2);

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe(`https://api.reallyquickemails.com/api/projects/${PROJECT_ID}/senders`);
    expect((init as RequestInit).method).toBe('GET');
  });

  it('list passes ?status filter via querystring', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({ success: true, total: 0, senders: [] }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test', projectId: PROJECT_ID });
    await rqe.senders.list({ status: 'verified' });

    const [url] = fetchMock.mock.calls[0]!;
    expect(url).toContain('?status=verified');
  });

  it('verifyEmail POSTs to /senders/verify-email with body', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({ success: true, message: 'Verification email sent', email: 'new@brand.com' }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test', projectId: PROJECT_ID });
    const { data } = await rqe.senders.verifyEmail({ email: 'new@brand.com' });

    expect(data?.email).toBe('new@brand.com');

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe(
      `https://api.reallyquickemails.com/api/projects/${PROJECT_ID}/senders/verify-email`,
    );
    expect((init as RequestInit).method).toBe('POST');
    const body = JSON.parse((init as RequestInit).body as string);
    expect(body.email).toBe('new@brand.com');
  });

  it('status hits GET /senders/verify-email/status?email=...', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({ email: 'new@brand.com', status: 'Pending' }),
    });

    const rqe = new RQE({ apiKey: 'sk_proj_test', projectId: PROJECT_ID });
    const { data } = await rqe.senders.status('new@brand.com');

    expect(data?.status).toBe('Pending');

    const [url] = fetchMock.mock.calls[0]!;
    expect(url).toContain('/senders/verify-email/status?email=new%40brand.com');
  });

  it('throws when projectId is not configured', async () => {
    const rqe = new RQE({ apiKey: 'sk_proj_test' });
    await expect(rqe.senders.list()).rejects.toThrow(/Missing projectId/);
  });
});
