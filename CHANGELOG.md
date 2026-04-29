# Changelog

All notable changes to `@reallyquickemails/sdk` are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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
