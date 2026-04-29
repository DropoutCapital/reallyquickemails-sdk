import { Automations } from './automations/automations';
import { applicationError, networkError } from './common/errors';
import { Emails } from './emails/emails';
import { Events } from './events/events';
import type { ErrorResponse, Response } from './interfaces';
import { Leads } from './leads/leads';

const VERSION = '0.1.0';
const DEFAULT_BASE_URL = 'https://api.reallyquickemails.com';

/**
 * Options passed to the {@link RQE} constructor.
 */
export interface RQEOptions {
  /**
   * Project API key (`sk_proj_*`, `sk_live_*`, or `sk_test_*`).
   *
   * Falls back to `process.env.RQE_API_KEY` if omitted.
   * Throws if neither is provided.
   */
  apiKey?: string;
  /**
   * Override the API base URL (default: `https://api.reallyquickemails.com`).
   *
   * Falls back to `process.env.RQE_BASE_URL` if omitted.
   * Useful for staging environments and self-hosted deployments.
   */
  baseUrl?: string;
}

/**
 * Optional extras supported by all RQE write methods.
 */
export interface RequestOptions {
  /**
   * Idempotency key. If the same `(projectId, idempotencyKey)` pair is sent
   * twice within 24h, the cached response is returned without re-processing.
   *
   * Currently supported on:
   * - `emails.send`
   * - `emails.sendBatch`
   *
   * @see https://reallyquickemails.gitbook.io/docs/api/idempotency
   */
  idempotencyKey?: string;
}

/**
 * ReallyQuickEmails SDK client.
 *
 * @example
 * ```ts
 * import { RQE } from '@reallyquickemails/sdk';
 *
 * const rqe = new RQE({ apiKey: process.env.RQE_API_KEY });
 *
 * await rqe.emails.send({
 *   from: 'support@brand.com',
 *   to: 'user@example.com',
 *   subject: 'Welcome',
 *   html: '<p>Hi</p>',
 * });
 * ```
 */
export class RQE {
  /** Send transactional and bulk emails. */
  readonly emails: Emails;
  /** Manage contacts (leads): create, update, delete, tag. */
  readonly leads: Leads;
  /** Trigger and cancel automation runs. */
  readonly automations: Automations;
  /** Track custom events for segmentation. */
  readonly events: Events;

  private readonly key: string;
  private readonly baseUrl: string;

  constructor(opts: RQEOptions = {}) {
    // Refuse to run in browser — exposes API key in bundle.
    if (typeof window !== 'undefined') {
      throw new Error(
        '@reallyquickemails/sdk is server-side only. Do not use in a browser.',
      );
    }

    const envKey =
      typeof process !== 'undefined' ? process.env?.RQE_API_KEY : undefined;
    this.key = (opts.apiKey ?? envKey ?? '').trim();
    if (!this.key) {
      throw new Error(
        'Missing API key. Pass it to the constructor: new RQE({ apiKey: "sk_proj_..." }) or set RQE_API_KEY env var.',
      );
    }

    const envBase =
      typeof process !== 'undefined' ? process.env?.RQE_BASE_URL : undefined;
    this.baseUrl = (opts.baseUrl ?? envBase ?? DEFAULT_BASE_URL).replace(/\/$/, '');

    this.emails = new Emails(this);
    this.leads = new Leads(this);
    this.automations = new Automations(this);
    this.events = new Events(this);
  }

  /**
   * Internal — used by modules to perform authenticated HTTP requests.
   *
   * Returns a normalized `Response<T>` with `{ data, error, headers }`.
   * Never throws; network/parse failures appear as `error.name === 'network_error'`.
   */
  async fetchRequest<T>(
    path: string,
    init: RequestInit & { idempotencyKey?: string } = {},
  ): Promise<Response<T>> {
    const url = `${this.baseUrl}${path.startsWith('/') ? path : `/${path}`}`;

    const headers = new Headers({
      Authorization: `Bearer ${this.key}`,
      'Content-Type': 'application/json',
      'User-Agent': `rqe-node:${VERSION}`,
    });
    if (init.headers) {
      const extra = new Headers(init.headers);
      extra.forEach((value, key) => headers.set(key, value));
    }
    if (init.idempotencyKey) {
      headers.set('Idempotency-Key', init.idempotencyKey);
    }

    let response: globalThis.Response;
    try {
      response = await fetch(url, { ...init, headers });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown network error';
      return { data: null, error: networkError(message), headers: {} };
    }

    const responseHeaders = headersToRecord(response.headers);

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      let parsed: ErrorResponse;
      try {
        const body = JSON.parse(text) as Partial<ErrorResponse> & { error?: string };
        parsed = {
          name: body.name ?? (body.error ? 'application_error' : 'application_error'),
          statusCode: body.statusCode ?? response.status,
          message: body.message ?? body.error ?? response.statusText ?? `HTTP ${response.status}`,
        };
      } catch {
        parsed = applicationError(response.status, text || response.statusText);
      }
      return { data: null, error: parsed, headers: responseHeaders };
    }

    // 204 No Content returns empty body
    if (response.status === 204) {
      return { data: null as T, error: null, headers: responseHeaders };
    }

    try {
      const data = (await response.json()) as T;
      return { data, error: null, headers: responseHeaders };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to parse response JSON';
      return {
        data: null,
        error: { name: 'parse_error', statusCode: response.status, message },
        headers: responseHeaders,
      };
    }
  }
}

function headersToRecord(headers: Headers): Record<string, string> {
  const out: Record<string, string> = {};
  headers.forEach((value, key) => {
    out[key] = value;
  });
  return out;
}
