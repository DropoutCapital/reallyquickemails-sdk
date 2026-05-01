# Changelog

All notable changes to `@reallyquickemails/sdk` are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.1] - 2026-04-30

### Added
- `senders` module — list / verify / check status of project senders
  - `rqe.senders.list({ status? })` — `GET /api/projects/:projectId/senders` (new
    backend endpoint shipped alongside this release)
  - `rqe.senders.verifyEmail({ email })` — `POST /api/projects/:projectId/senders/verify-email`
  - `rqe.senders.status(email)` — `GET /api/projects/:projectId/senders/verify-email/status`
- `RQE` constructor accepts `projectId` (required by the `senders` module);
  falls back to `process.env.RQE_PROJECT_ID` when omitted. Other modules are
  unaffected — they derive the project from the API key on the backend.
- `RQE#getProjectId()` helper for internal modules that hit project-scoped routes.
- Unit tests for the `senders` module (5 cases — list, list filtered, verifyEmail,
  status, missing-projectId guard). Total unit suite: 30 tests, all green.

### Notes
- The `senders` module enables programmatic sender selection (e.g. picking a
  verified sender at runtime in multi-tenant apps). Previously clients had to
  read the dashboard manually to know which senders were available.

### Changed (BREAKING — pre-publish refactor)
- `emails.send` param renamed `from` → `sender` to match backend literal contract
- `emails.sendBatch` rewritten as broadcast model: single `sender`/`subject`/`html`
  applied to a `recipients[]` array (was: list of independent emails)
- `leads.upsert` param renamed `properties` → `data`; dropped unsupported
  `first_name`/`last_name`/`phone`/`tags`; added `segment_ids?: string[]`
- `leads.setAttributes` now sends the attributes object as the raw body
  (backend reads `req.body` directly, not `body.attributes`)
- `events.track` params renamed: `event_name` → `event`, `contact_email` → `email`,
  `data` → `properties`, `occurred_at` → `timestamp`
- `events.list` filter renamed: `contact_email` → `email`, `event_name` → `event`,
  `from_date` → `since`, `to_date` → `until`; cursor pagination replaced by
  offset (`page`/`per_page`)
- `automations.enroll` params renamed: `contact_email` → `email`,
  `variables` → `data`, `external_id` → `trigger_reference_id`
- `automations.manualEnroll` signature changed from single-contact to
  `{ recipient_ids?, emails? }` arrays (backend-correct shape)
- `automations.cancel` params renamed `contact_email` → `email`; `reason?` added
- `automations.cancelByExternalId` `reason?` added
- All response types updated to backend literal shapes (`{success, ...}` envelopes,
  paginated `{data, pagination}`, etc.)
- `package.json` `main`/`exports.require` corrected to `./dist/index.js`
  (tsup CJS output filename); `types` now ordered first per TS recommendation

### Added
- `leads.upsertMany({ leads })` — bulk upsert up to 1000 leads
- `leads.list({ page?, per_page?, search?, segment_id? })` — paginated lead list
- `leads.update(id, params)` — PUT `/v1/leads/:id`
- E2E test scaffold under `e2e/` with separate `vitest.config.e2e.mts`
- E2E canary GitHub Actions workflow (`e2e-canary.yml`, weekly + manual)
- Issue templates: `bug-report`, `feature-request`, `backend-change`
- Pull-request template
- `SECURITY.md`

## [0.1.0] - 2026-04-27

### Added
- `RQE` class with API key + custom baseUrl options
- `emails` module: `send`, `sendBatch` (`/send-email`, `/v1/send-batch`)
- `leads` module: `upsert`, `get`, `delete`, `addTags`, `removeTags`, `getTags`, `setAttributes`, `getAttributes`
- `automations` module: `enroll`, `manualEnroll`, `cancel`, `cancelByExternalId`
- `events` module: `track`, `bulk`, `list`
- Idempotency key support on `emails.send` + `emails.sendBatch`
- TypeScript types for all params and responses
- Unit tests with Vitest (mocked `fetch`)
- Multi-runtime support (Node 18+, Bun, Deno, Cloudflare Workers, Vercel Edge)
- ESM + CJS dual build via tsup
- Refuse to run in browser (prevents API key leak)
