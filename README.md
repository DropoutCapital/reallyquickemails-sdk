# @reallyquickemails/sdk

Official Node.js SDK for [ReallyQuickEmails](https://reallyquickemails.com) — send emails, manage contacts, trigger automations, and track events with 3 lines of code.

[![npm version](https://img.shields.io/npm/v/@reallyquickemails/sdk.svg)](https://www.npmjs.com/package/@reallyquickemails/sdk)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## Install

```bash
npm install @reallyquickemails/sdk
```

Requires Node.js 18+ (or any runtime with native `fetch`: Bun, Deno, Cloudflare Workers, Vercel Edge).

## Quick start

```ts
import { RQE } from '@reallyquickemails/sdk';

const rqe = new RQE({ apiKey: process.env.RQE_API_KEY });

const { data, error } = await rqe.emails.send({
  from: 'support@yourbrand.com',
  recipient: 'user@example.com',
  subject: 'Welcome',
  html: '<p>Hello!</p>',
});

if (error) console.error('Send failed:', error.message);
else console.log('Sent:', data.message_id);
```

## Authentication

Get your API key from `https://app.reallyquickemails.com/settings/api-keys`.

Use `sk_proj_*` keys for production and `sk_test_*` keys for testing (no real emails sent, no quota consumed).

```ts
new RQE({ apiKey: 'sk_proj_xxx...' });   // live mode
new RQE({ apiKey: 'sk_test_xxx...' });   // test mode (PRD 32)
```

Or set `RQE_API_KEY` env var and skip the option:

```ts
new RQE();   // reads process.env.RQE_API_KEY
```

## Modules

### `emails` — send transactional emails

```ts
// Single email
await rqe.emails.send({
  from: 'support@brand.com',
  recipient: 'user@example.com',
  subject: 'Welcome',
  html: '<p>Hi</p>',
  attachments: [{ filename: 'invoice.pdf', content: base64Pdf }],
});

// Batch (max 100)
await rqe.emails.sendBatch([
  { from: '...', recipient: 'a@x.com', subject: 'A', html: '...' },
  { from: '...', recipient: 'b@x.com', subject: 'B', html: '...' },
]);

// With idempotency key (safe retries)
await rqe.emails.send(
  { from: '...', recipient: '...', subject: 'Hi', html: '...' },
  { idempotencyKey: 'order-12345-confirmation' },
);
```

### `leads` — manage contacts

```ts
// Create or update
await rqe.leads.upsert({
  email: 'user@example.com',
  first_name: 'Adriano',
  properties: { plan: 'pro', signup_date: '2026-04-27' },
});

// Get by ID
const { data: lead } = await rqe.leads.get('lead-uuid');

// Tag management
await rqe.leads.addTags('user@example.com', ['vip', 'beta-tester']);
await rqe.leads.removeTags('user@example.com', ['beta-tester']);

// Custom attributes
await rqe.leads.setAttributes('user@example.com', {
  total_orders: 42,
  last_order_date: '2026-04-27',
});

// Delete
await rqe.leads.delete('lead-uuid');
```

### `automations` — trigger flows

```ts
// Enroll a contact in a flow
await rqe.automations.enroll('automation-uuid', {
  contact_email: 'user@example.com',
  variables: { first_name: 'Adriano', plan: 'pro' },
  external_id: 'order-12345',  // optional, for cancel-by-external-id later
});

// Cancel an active run
await rqe.automations.cancel('automation-uuid', {
  contact_email: 'user@example.com',
});

// Cancel by external_id (when you don't have the email)
await rqe.automations.cancelByExternalId('automation-uuid', {
  external_id: 'order-12345',
});
```

### `events` — track custom events

```ts
// Single event
await rqe.events.track({
  event_name: 'offer_accepted',
  contact_email: 'user@example.com',
  data: { offer_id: 'xyz', amount_usd: 5000 },
});

// Bulk
await rqe.events.bulk([
  { event_name: 'page_view', contact_email: 'a@b.com', data: { url: '/pricing' } },
  { event_name: 'page_view', contact_email: 'c@d.com', data: { url: '/features' } },
]);

// List with filters
const { data } = await rqe.events.list({
  contact_email: 'user@example.com',
  event_name: 'offer_accepted',
  from_date: '2026-04-01T00:00:00Z',
  limit: 50,
});
```

## Error handling

Every method returns `{ data, error, headers }`. Always check `error` before using `data`:

```ts
const { data, error } = await rqe.emails.send({ ... });

if (error) {
  if (error.statusCode === 401) {
    // Invalid API key
  } else if (error.statusCode === 429) {
    // Rate limited — wait and retry
  } else if (error.name === 'network_error') {
    // Network failure (no internet, DNS, etc.)
  }
  return;
}

// Safe to use data
console.log(data.message_id);
```

### Error types

| `error.name` | When |
|---|---|
| `unauthorized` | Invalid/missing API key |
| `validation_error` | Bad request body |
| `not_found` | Resource not found |
| `network_error` | Network failure (no response received) |
| `parse_error` | Backend returned non-JSON response |
| `application_error` | Generic backend error (5xx) |

## Idempotency

For safe retries, pass `idempotencyKey` on write operations:

```ts
await rqe.emails.send(
  { from: '...', recipient: '...', subject: 'Order #123', html: '...' },
  { idempotencyKey: 'order-123-confirmation' },
);
```

The same `(apiKey, idempotencyKey)` pair within 24h returns the cached response without re-processing. Currently supported on `emails.send` and `emails.sendBatch`.

## Configuration

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `apiKey` | `string` | `process.env.RQE_API_KEY` | Your project API key |
| `baseUrl` | `string` | `https://api.reallyquickemails.com` | API base URL (override for staging/self-hosted) |

## Compatibility

- **Node.js 18+** (built-in `fetch`)
- **Bun, Deno, Cloudflare Workers, Vercel Edge** — all supported via fetch
- **Browser:** ❌ NOT supported (would expose API key — use server-side only)

## Webhooks

The SDK is for sending requests TO the API. To receive notifications FROM RQE (delivered, opened, clicked, replied, etc.), configure webhooks in your project dashboard:

`https://app.reallyquickemails.com/settings/webhooks`

See [docs](https://reallyquickemails.gitbook.io/docs/webhooks) for the webhook payload schema.

## Testing locally

```bash
npm install
npm test                # unit tests with mocked fetch
npm run test:coverage   # coverage report
npm run typecheck       # TypeScript validation
npm run lint            # biome linter
npm run build           # produce dist/
```

## Roadmap

- v0.1 (current): `emails`, `leads`, `automations`, `events`
- v0.2: `campaigns`, `domains`, `senders`
- v0.3: `templates`, `webhooks`, `attachments` upload helper
- v0.4: React Email integration, auto retries, telemetry opt-in
- v1.0: stable API surface

## Contributing

PRs welcome. Please:
1. Open an issue first to discuss
2. Add tests for new methods
3. Update README + CHANGELOG

## License

[MIT](./LICENSE) — Dropout Capital, 2026.

## Support

- Docs: https://reallyquickemails.gitbook.io/docs
- Issues: https://github.com/DropoutCapital/reallyquickemails-sdk/issues
- Email: support@reallyquickemails.com
