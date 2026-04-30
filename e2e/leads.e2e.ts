import { describe, expect, it } from 'vitest';
import { makeClient, skipE2E, uniqueTag } from './helpers';

describe.skipIf(skipE2E)('e2e: leads', () => {
  const rqe = makeClient();
  const email = `sdk-e2e-${uniqueTag('lead')}@example.com`;
  let leadId: string | null = null;

  it('upserts a single lead', async () => {
    const { data, error } = await rqe.leads.upsert({
      email,
      data: { source: 'sdk-e2e', plan: 'free' },
    });

    expect(error).toBeNull();
    expect(data?.leads[0]?.created).toBe(true);
    leadId = data?.leads[0]?.id ?? null;
    expect(leadId).toBeTruthy();
  });

  it('adds + retrieves tags by email', async () => {
    const tag1 = uniqueTag('tag');
    const tag2 = uniqueTag('tag');
    const { data: addRes, error: addErr } = await rqe.leads.addTags(email, [tag1, tag2]);
    expect(addErr).toBeNull();
    expect(addRes?.tags).toEqual(expect.arrayContaining([tag1, tag2]));

    const { data: getRes } = await rqe.leads.getTags(email);
    expect(getRes?.tags).toEqual(expect.arrayContaining([tag1, tag2]));
  });

  it('sets + retrieves custom attributes by email (raw body)', async () => {
    const { data: setRes, error: setErr } = await rqe.leads.setAttributes(email, {
      total_orders: 7,
      last_seen_at: new Date().toISOString(),
    });
    expect(setErr).toBeNull();
    expect(setRes?.data.total_orders).toBe(7);

    const { data: getRes } = await rqe.leads.getAttributes(email);
    expect(getRes?.data.total_orders).toBe(7);
  });

  it('deletes the lead by id', async () => {
    if (!leadId) return;
    const { error } = await rqe.leads.delete(leadId);
    expect(error).toBeNull();
  });
});
