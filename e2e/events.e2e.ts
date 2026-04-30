import { describe, expect, it } from 'vitest';
import { makeClient, skipE2E, uniqueTag } from './helpers';

describe.skipIf(skipE2E)('e2e: events', () => {
  const rqe = makeClient();
  const email = `sdk-e2e-${uniqueTag('evt')}@example.com`;

  it('tracks a single event (auto-creates lead)', async () => {
    const { data, error } = await rqe.events.track({
      email,
      event: 'sdk_e2e_test',
      properties: { ts: new Date().toISOString() },
    });

    expect(error).toBeNull();
    expect(data?.event_id).toBeTruthy();
    expect(data?.created_lead).toBe(true);
  });

  it('bulk-tracks multiple events', async () => {
    const { data, error } = await rqe.events.bulk([
      { email, event: 'page_view', properties: { url: '/pricing' } },
      { email, event: 'page_view', properties: { url: '/features' } },
    ]);

    expect(error).toBeNull();
    expect(data?.total).toBe(2);
  });

  it('lists events filtered by email', async () => {
    const { data, error } = await rqe.events.list({ email, per_page: 10 });
    expect(error).toBeNull();
    expect(Array.isArray(data?.data)).toBe(true);
    expect((data?.data.length ?? 0)).toBeGreaterThan(0);
  });
});
