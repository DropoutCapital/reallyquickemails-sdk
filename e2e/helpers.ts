import { RQE } from '../src';

const apiKey = process.env.RQE_E2E_API_KEY;
const baseUrl = process.env.RQE_E2E_BASE_URL;

export const skipE2E = !apiKey || !baseUrl;

export const TEST_RECIPIENT = process.env.RQE_E2E_TEST_RECIPIENT || 'sdk-e2e@example.com';
export const TEST_AUTOMATION_ID = process.env.RQE_E2E_AUTOMATION_ID;

export function makeClient(): RQE {
  // Guard against module-load failure when env vars are absent. Tests that
  // need a real client are gated behind `describe.skipIf(skipE2E)`, so this
  // stub is never actually used to perform a request.
  if (skipE2E) return new Proxy({}, {}) as RQE;
  return new RQE({ apiKey, baseUrl });
}

export function uniqueTag(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
