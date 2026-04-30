# E2E tests

End-to-end tests that hit a real RQE backend (staging or test-mode prod).
Skipped automatically when credentials are absent — safe to run in any CI.

## Setup

Two env vars (both required to enable):

```bash
RQE_E2E_API_KEY=sk_test_xxx          # use a sk_test_* key — no real emails sent, no quota
RQE_E2E_BASE_URL=https://api.reallyquickemails.com   # or staging URL
```

Optional:

```bash
RQE_E2E_AUTOMATION_ID=<uuid>         # to exercise automations.* (skipped if absent)
RQE_E2E_TEST_RECIPIENT=test@example.com   # default: sdk-e2e@example.com
```

## Run

```bash
npm run test:e2e
```

When env vars are missing the suite reports `skipped` rather than failing.
This lets the workflow_dispatch trigger fire safely in any environment.

## Conventions

- Use `sk_test_*` keys — these don't consume monthly quota and don't send real
  emails (PRD 32 test-mode).
- Avoid hard-coded UUIDs — derive identifiers from previous responses where possible.
- Each test cleans up after itself (delete recipients, cancel runs, etc.) when feasible.
