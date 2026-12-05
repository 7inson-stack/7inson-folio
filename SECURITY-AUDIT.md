# Security Audit Report

**Target**: `c:\Users\Jinu\Downloads\7inosn-stack` (Next.js 15.5.29)  
**Standards Referenced**: OWASP CheatSheetSeries, OWASP ASVS, OWASP WSTG, OWASP Threat Dragon

---

## 1. Threat Model & Attack Surface
- **Architecture**: Static/SSR Next.js 15 App Router portfolio website with client-side WebGL/Canvas animations (`GridTrails`, `CursorDotTrail`, `DotGridBackground`, `ParticleTextHeading`) and Web Audio synthesis (`sounds.ts`).
- **Backend / Database / Auth**: None (`src/app/api/` is absent; no Supabase, database, user accounts, or file upload endpoints exist).
- **Primary Threats**:
  1. Clickjacking / UI redressing
  2. MIME-sniffing & XSS via missing CSP / permissive headers
  3. Accidental `.env` / secret leakage when initializing Git
  4. Supply-chain vulnerabilities in npm dependencies
  5. Browser source-map / server header fingerprinting

---

## 2. Automated Scans Performed
| Scan / Tool | Executed | Result |
| :--- | :--- | :--- |
| `npm audit` | Yes | **2 vulnerabilities** (1 Moderate, 1 High) in nested `postcss <=8.5.22` inside `next@15.5.29`. |
| Static Pattern Scan (`src/`) | Yes | **0 findings** for `dangerouslySetInnerHTML`, `eval(`, `innerHTML`, `NEXT_PUBLIC_`, hardcoded keys/JWTs/private keys. |
| External Link Audit (`target="_blank"`) | Yes | All external links include `rel="noopener noreferrer"`. |
| Live HTTP Header Verification (`localhost:3003`) | Yes | Verified `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `COOP`, `CORP`, and absence of `X-Powered-By`. |
| `gitleaks` / `osv-scanner` / `semgrep` / `trivy` / `OWASP ZAP` | No (Not Installed) | Not installed on this Windows host PATH; documented in `SECURITY.md` for CI. |

---

## 3. Findings & Severity Breakdown

### High
- **[Remaining — Requires Approval] Nested `postcss <=8.5.22` Advisories in `next@15.5.29`**:
  - Advisories: GHSA-qx2v-qp2m-jg93, GHSA-6g55-p6wh-862q, GHSA-fxqj-rqcc-2cmp, GHSA-r28c-9q8g-f849.
  - Impact: Build-time CSS compiler on trusted local CSS only (no user-supplied CSS); low runtime exploitability.
  - Remediation: Upgrading requires a breaking major version bump to `next@16.5.0` (`npm audit fix --force`). **Awaiting user approval** before performing a major Next.js upgrade.

### Medium
- **[Fixed] Unignored `.env` File in `.gitignore`**:
  - `.gitignore` previously ignored `.env*.local` but not `.env` (which exists at project root).
  - Fixed by adding `.env`, `.env.*`, and `!.env.example` to `.gitignore` and creating `.env.example`.
- **[Fixed] Missing HTTP Security Headers & CSP**:
  - `next.config.mjs` lacked `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `COOP`, `CORP`, and `HSTS`.
  - Fixed in `next.config.mjs` via `async headers()`.

### Low
- **[Fixed] `X-Powered-By` Server Fingerprinting**:
  - Disabled via `poweredByHeader: false` in `next.config.mjs`.
- **[Fixed] Explicit Source-Map Exposure Guard**:
  - Explicitly set `productionBrowserSourceMaps: false` in `next.config.mjs`.

### Informational
- **No Git Repository Initialized**: `.git` is not present locally; run `gitleaks` once Git is initialized.
- **No Backend / Supabase / Auth Present**: Server-side API, CSRF, and Supabase RLS checks are N/A until backend features are introduced.
