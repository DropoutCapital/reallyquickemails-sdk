import { describe, expect, it } from 'vitest';
import { makeClient, skipE2E, TEST_RECIPIENT, uniqueTag } from './helpers';

describe.skipIf(skipE2E)('e2e: emails', () => {
  const rqe = makeClient();

  it('sends a single transactional email (test-mode)', async () => {
    const { data, error } = await rqe.emails.send({
      sender: 'sdk-e2e@reallyquickemails.com',
      recipient: TEST_RECIPIENT,
      subject: `SDK e2e ${uniqueTag('send')}`,
      html: '<p>SDK e2e send test</p>',
    });

    expect(error).toBeNull();
    expect(data).toBeTruthy();
    if (data && 'queued' in data) {
      expect(data.queued).toBe(true);
    }
  });

  it('rejects 401 when API key is invalid', async () => {
    const { RQE } = await import('../src');
    const wrong = new RQE({
      apiKey: 'sk_test_invalid_key_for_e2e',
      baseUrl: process.env.RQE_E2E_BASE_URL,
    });
    const { error } = await wrong.emails.send({
      sender: 'sdk-e2e@reallyquickemails.com',
      recipient: TEST_RECIPIENT,
      subject: 'wont-send',
    });
    expect(error?.statusCode).toBe(401);
  });

  it('sends a broadcast batch (2 recipients, test-mode)', async () => {
    const { data, error } = await rqe.emails.sendBatch({
      sender: 'sdk-e2e@reallyquickemails.com',
      subject: `SDK e2e batch ${uniqueTag('batch')}`,
      html: '<p>Hello {{name}}</p>',
      recipients: [
        { email: TEST_RECIPIENT, data: { name: 'Alice' } },
        { email: 'sdk-e2e-bob@example.com', data: { name: 'Bob' } },
      ],
    });

    expect(error).toBeNull();
    expect(data?.batch_id).toBeTruthy();
    expect(data?.total).toBe(2);
  });
});
