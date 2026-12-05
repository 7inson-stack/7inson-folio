# Security Policy

## Architecture & Threat Surface
- **Framework**: Next.js 15 App Router (frontend portfolio application).
- **Backend / Database / Auth**: None currently present (`src/app/api/` is absent; no Supabase or database client is configured).
- **External Links**: All external links (`target="_blank"`) include `rel="noopener noreferrer"` to prevent reverse tabnabbing.

## Implemented Protections
1. **HTTP Security Headers** (`next.config.mjs`):
   - `poweredByHeader: false` to suppress `X-Powered-By`.
   - `Content-Security-Policy` restricting `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, and `form-action 'self'`.
   - `X-Frame-Options: DENY` (clickjacking protection).
   - `X-Content-Type-Options: nosniff` (MIME-sniffing protection).
   - `Referrer-Policy: strict-origin-when-cross-origin`.
   - `Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()`.
   - `Cross-Origin-Opener-Policy: same-origin` & `Cross-Origin-Resource-Policy: same-origin`.
   - `Strict-Transport-Security` enabled in production (`NODE_ENV === "production"`).
2. **Environment & Secret Hygiene** (`.gitignore`):
   - `.env` and `.env.*` (except `!.env.example`) are excluded from version control.

## Automated Security Workflow
Run dependency vulnerability checks locally or in CI:
```bash
npm run security:audit
```
Recommended external scanners for CI (OWASP / OSS stack):
- **Secrets**: `gitleaks detect --source .`
- **Dependencies**: `osv-scanner --lockfile=package-lock.json` or `trivy fs .`
- **SAST**: `semgrep --config auto src/`
- **DAST (authorized staging/local only)**: OWASP ZAP baseline scan (`zap-baseline.py -t http://localhost:3002`)

## Reporting a Vulnerability
Please report security issues privately via `7inson.5amuel@proton.me` rather than opening a public issue.
