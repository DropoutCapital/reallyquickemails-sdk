import { describe, expect, it } from 'vitest';
import { makeClient, skipE2E, TEST_AUTOMATION_ID, uniqueTag } from './helpers';

const skip = skipE2E || !TEST_AUTOMATION_ID;

describe.skipIf(skip)('e2e: automations', () => {
  const rqe = makeClient();
  const email = `sdk-e2e-${uniqueTag('auto')}@example.com`;
  const externalId = `e2e-${uniqueTag('ext')}`;

  it('enrolls a contact (idempotent via trigger_reference_id)', async () => {
    const { data, error } = await rqe.automations.enroll(TEST_AUTOMATION_ID!, {
      email,
      data: { source: 'sdk-e2e' },
      trigger_reference_id: externalId,
    });

    expect(error).toBeNull();
    expect(data?.automation_run_id).toBeTruthy();
    expect(data?.recipient_email).toBe(email);
  });

  it('idempotent re-enroll returns updated=true', async () => {
    const { data, error } = await rqe.automations.enroll(TEST_AUTOMATION_ID!, {
      email,
      data: { source: 'sdk-e2e', retry: true },
      trigger_reference_id: externalId,
    });

    expect(error).toBeNull();
    expect(data?.updated).toBe(true);
  });

  it('cancels by external_id', async () => {
    const { data, error } = await rqe.automations.cancelByExternalId(TEST_AUTOMATION_ID!, {
      external_id: externalId,
      reason: 'sdk_e2e_cleanup',
    });

    expect(error).toBeNull();
    expect(data?.cancelled_run_id).toBeTruthy();
  });
});
