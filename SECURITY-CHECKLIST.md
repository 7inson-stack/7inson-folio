# Security Checklist

## Pre-Commit & Secrets
- [x] `.env` and `.env.*` excluded in `.gitignore`
- [x] Zero hardcoded API keys, tokens, or private keys in `src/`
- [ ] Run `gitleaks detect --source .` in CI before merging

## Frontend & Browser Hardening
- [x] `Content-Security-Policy` configured in `next.config.mjs`
- [x] `X-Frame-Options: DENY` and `frame-ancestors 'none'` enabled
- [x] `X-Content-Type-Options: nosniff` enabled
- [x] `Referrer-Policy: strict-origin-when-cross-origin` enabled
- [x] `Permissions-Policy` restricts camera, microphone, geolocation
- [x] `poweredByHeader: false` enabled
- [x] Zero `dangerouslySetInnerHTML`, `eval()`, or `innerHTML` usage
- [x] All `target="_blank"` links include `rel="noopener noreferrer"`

## Dependencies & Scanning
- [x] `npm run security:audit` script added to `package.json`
- [ ] Upgrade `next` to `16.5.0+` in a dedicated tested PR to resolve nested `postcss` advisories
- [ ] Configure `osv-scanner`, `semgrep`, and OWASP ZAP baseline checks in CI

## Backend / API / Database (If Added Later)
- [ ] Validate all request bodies server-side (e.g. Zod)
- [ ] Keep service-role keys strictly server-side (never `NEXT_PUBLIC_`)
- [ ] Enable Supabase Row Level Security (RLS) on all public tables and verify policies
- [ ] Add rate limiting on public form/API endpoints
