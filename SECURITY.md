# Security policy

## Reporting a vulnerability

Please **do not open a public GitHub issue** for security vulnerabilities.

Email: `security@reallyquickemails.com`

Include:
- A description of the vulnerability
- Steps to reproduce or proof-of-concept
- Affected SDK version(s)
- Your suggested mitigation if any

We aim to acknowledge reports within 48 hours and to ship a fix within 7 days
for high-severity issues.

## Scope

In scope:
- `@reallyquickemails/sdk` package source and published artifacts
- Build pipeline (GitHub Actions, npm provenance)

Out of scope:
- The RQE backend API itself — report those at `security@reallyquickemails.com`
  with subject `[backend]`
- Misuse of leaked API keys (rotate via the dashboard immediately)

## API key handling guidance

The SDK never logs the API key. Errors redact headers. If you discover a leak
path, treat it as in-scope and report it.
