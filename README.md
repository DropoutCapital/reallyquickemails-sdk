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
  sender: 'support@yourbrand.com',
  recipient: 'user@example.com',
  subject: 'Welcome',
  html: '<p>Hello!</p>',
});

if (error) console.error('Send failed:', error.message);
else console.log('Queued:', data.email_id);
```

## Authentication

Get your API key from `https://app.reallyquickemails.com/settings/api-keys`.

Use `sk_proj_*` (or `sk_live_*`) keys for production and `sk_test_*` for testing (no real emails sent, no quota consumed — see PRD 32).

```ts
new RQE({ apiKey: 'sk_proj_xxx...' });   // live mode
new RQE({ apiKey: 'sk_test_xxx...' });   // test mode
```

Or set `RQE_API_KEY` env var and skip the option:

```ts
new RQE();   // reads process.env.RQE_API_KEY
```

## Modules

### `emails` — send transactional and broadcast emails

```ts
// Single email
await rqe.emails.send({
  sender: 'support@brand.com',
  recipient: 'user@example.com',
  subject: 'Welcome',
  html: '<p>Hi</p>',
  attachments: [{ filename: 'invoice.pdf', content: base64Pdf }],
});

// Broadcast (one template, up to 10,000 recipients)
await rqe.emails.sendBatch({
  sender: 'noreply@brand.com',
  subject: 'Hi {{first_name}}',
  html: '<p>Hello {{first_name}}</p>',
  recipients: [
    { email: 'a@x.com', data: { first_name: 'Alice' } },
    { email: 'b@x.com', data: { first_name: 'Bob' } },
  ],
});

// With idempotency key (safe retries)
await rqe.emails.send(
  { sender: '...', recipient: '...', subject: 'Hi', html: '...' },
  { idempotencyKey: 'order-12345-confirmation' },
);
```

### `leads` — manage contacts (DB table `recipients`)

```ts
// Create or update a single contact
await rqe.leads.upsert({
  email: 'user@example.com',
  data: { plan: 'pro', signup_date: '2026-04-27' },
  segment_ids: ['seg-uuid-1'],
});

// Bulk upsert (up to 1000)
await rqe.leads.upsertMany({
  leads: [
    { email: 'a@x.com', data: { plan: 'pro' } },
    { email: 'b@x.com' },
  ],
});

// List + paginate
const { data: page } = await rqe.leads.list({ page: 1, per_page: 50, search: 'pro' });

// Get by ID
const { data: { lead } } = await rqe.leads.get('lead-uuid');

// Update
await rqe.leads.update('lead-uuid', { data: { plan: 'enterprise' } });

// Tag management (by email)
await rqe.leads.addTags('user@example.com', ['vip', 'beta-tester']);
await rqe.leads.removeTags('user@example.com', ['beta-tester']);
const { data: tagsRes } = await rqe.leads.getTags('user@example.com');

// Custom attributes (by email — body sent raw, not wrapped)
await rqe.leads.setAttributes('user@example.com', {
  total_orders: 42,
  last_order_date: '2026-04-27',
});

// Delete
await rqe.leads.delete('lead-uuid');
```

### `automations` — enroll/cancel contacts in flows

```ts
// Enroll a single contact (idempotent when trigger_reference_id is set)
await rqe.automations.enroll('automation-uuid', {
  email: 'user@example.com',
  data: { first_name: 'Adriano', plan: 'pro' },
  trigger_reference_id: 'order-12345',
});

// Manual enroll (UI-style bulk)
await rqe.automations.manualEnroll('automation-uuid', {
  emails: ['user1@example.com', 'user2@example.com'],
});

// Cancel by recipient
await rqe.automations.cancel('automation-uuid', {
  email: 'user@example.com',
  reason: 'payment_succeeded',
});

// Cancel by external_id
await rqe.automations.cancelByExternalId('automation-uuid', {
  external_id: 'order-12345',
});
```

### `events` — track custom events (PRD 50)

```ts
// Single event
await rqe.events.track({
  email: 'user@example.com',
  event: 'offer_accepted',
  properties: { offer_id: 'xyz', amount_usd: 5000 },
});

// Bulk (up to 1000)
await rqe.events.bulk([
  { email: 'a@b.com', event: 'page_view', properties: { url: '/pricing' } },
  { email: 'c@d.com', event: 'page_view', properties: { url: '/features' } },
]);

// List with filters + pagination
const { data } = await rqe.events.list({
  email: 'user@example.com',
  event: 'offer_accepted',
  since: '2026-04-01T00:00:00Z',
  page: 1,
  per_page: 50,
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
    // Network failure (no response received)
  }
  return;
}

// Safe to use data
console.log(data.email_id);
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

For safe retries, pass `idempotencyKey` on write operations (currently `emails.send` + `emails.sendBatch`):

```ts
await rqe.emails.send(
  { sender: '...', recipient: '...', subject: 'Order #123', html: '...' },
  { idempotencyKey: 'order-123-confirmation' },
);
```

The same `(apiKey, idempotencyKey)` pair within 24h returns the cached response without re-processing. Inspect `headers['idempotency-replayed']` to detect replays.

## Configuration

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `apiKey` | `string` | `process.env.RQE_API_KEY` | Project API key |
| `baseUrl` | `string` | `https://api.reallyquickemails.com` | API base URL (override for staging) |

## Compatibility

- **Node.js 18+** (built-in `fetch`)
- **Bun, Deno, Cloudflare Workers, Vercel Edge** — supported via fetch
- **Browser:** ❌ NOT supported (would expose API key — server-side only)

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
