# Security Report (Lab 07)

## Scan & Review Summary
- **Dependency scan:** `npm audit --workspaces --audit-level=high` (run locally and added to `.github/workflows/ci.yml`).
- **SAST:** Semgrep is not installed on this Windows machine (`semgrep` / `docker` unavailable locally); added the `semgrep/semgrep` `security` job to `.github/workflows/ci.yml` so GitHub Actions runs `semgrep scan --config auto --error` on every PR.
- **Manual / AI security review:** Audited `server/src/`, `client/src/`, `.env*`, and `git log` for injection, broken access control, auth/secrets, XSS, CORS, validation, and stack trace leaks.

## Triage Table

| Source | Finding | File:line | Real issue? | Severity | Decision |
|---|---|---|---|---|---|
| Semgrep | `github-actions-mutable-action-tag`: `actions/checkout@v4` & `actions/setup-node@v4` use mutable tags | `.github/workflows/ci.yml:11,12,29` | Yes | Medium | **Fixed now** (pinned both actions to full 40-char commit SHAs) |
| npm audit | `zod <4.6.6` memory exhaustion on oversized constrained collections (GHSA-mrhx-c7xc-m3w5); `tinypool <=2.1.1` RCE in `vitest` devDependency | `package-lock.json` | Yes (`zod` mitigated by 16 KB body limit; `tinypool` is dev-only) | High / Critical | **Later** (major-version upgrades tracked; `npm audit` runs non-blocking in CI) |
| AI Review | Wildcard CORS (`cors()` with no origin allowlist) allows any third-party site to query `/api/tasks` | `server/src/app.ts:7` | Yes | Medium | **Fixed now** (allowlist via `CORS_ORIGIN`, default `http://localhost:5173`) |
| AI Review | Express `X-Powered-By` enabled & missing `X-Content-Type-Options` / `X-Frame-Options` headers | `server/src/app.ts:6` | Yes | Low | **Fixed now** (`app.disable("x-powered-by")` + security headers middleware) |
| AI Review | Unvalidated query params (`q`, `assignee`) and unbounded JSON body size | `server/src/routes/tasks.ts:13-15`, `server/src/app.ts:8` | Yes | Medium | **Fixed now** (`taskQuerySchema` in `validation.ts` + `16kb` JSON limit) |
| Manual Check | No authentication / ownership check on `PUT`/`DELETE /api/tasks/:id` | `server/src/routes/tasks.ts:41-58` | False positive for v1 | Info | **Ignore (by design)** — `docs/PRD.md` explicitly puts login/user accounts out of scope for v1; 4–5 students share one board |
| Manual Check | `dangerouslySetInnerHTML` / XSS in React UI | `client/src/` | False positive (none) | Info | **No action** — React escapes `{t.title}` / `{t.assignee}` by default; no `dangerouslySetInnerHTML` anywhere |
| Manual Check | Stack traces returned on 500 errors or `.env` secrets in git | `server/src/app.ts:12-13`, `git log` | False positive (none) | Info | **No action** — 500 returns `{ "error": "Internal server error" }`; `.env` is gitignored and absent from history |

---

## Fixes Applied (Before → After)

### 1. Restrict CORS to allowed origins (`server/src/app.ts`)
- **Risk:** `app.use(cors())` sets `Access-Control-Allow-Origin: *`, allowing any malicious website opened in the same browser to read or mutate tasks on `localhost:3001`.
- **Change:**
  ```diff
  - app.use(cors());
  + const allowedOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:5173")
  +   .split(",").map((o) => o.trim()).filter(Boolean);
  + app.use(cors({ origin: allowedOrigins }));
  ```
- **Why it works:** Only origins listed in `CORS_ORIGIN` (defaulting to the local Vite dev server) receive `Access-Control-Allow-Origin`. Verified by `server/tests/security.test.ts`.

### 2. Disable `X-Powered-By` and add defensive response headers (`server/src/app.ts`)
- **Risk:** Advertising `X-Powered-By: Express` aids fingerprinting, and omitting `X-Content-Type-Options: nosniff` / `X-Frame-Options: DENY` weakens browser MIME-sniffing and clickjacking protections.
- **Change:**
  ```diff
  + app.disable("x-powered-by");
  + app.use((_req, res, next) => {
  +   res.setHeader("X-Content-Type-Options", "nosniff");
  +   res.setHeader("X-Frame-Options", "DENY");
  +   next();
  + });
  ```
- **Why it works:** Strips framework fingerprinting and instructs browsers not to MIME-sniff responses or frame the API. Verified by `server/tests/security.test.ts`.

### 3. Validate query parameters with `zod` and cap JSON body size (`server/src/validation.ts`, `server/src/routes/tasks.ts`, `server/src/app.ts`)
- **Risk:** Unbounded `q`/`assignee` query strings and default `100kb` JSON bodies allow oversized inputs (e.g., array/object query params or large payloads) to reach Prisma/Express handlers.
- **Change:**
  ```diff
  - app.use(express.json());
  + app.use(express.json({ limit: "16kb" }));
  ```
  and added `taskQuerySchema` (`assignee` max 50, `q` max 80) in `server/src/validation.ts` returning HTTP 400 on invalid query params.
- **Why it works:** Rejects malformed/oversized query params with 400 before hitting Prisma, and rejects payloads > 16 KB with 413 `Payload too large`. Verified by `server/tests/security.test.ts`.
