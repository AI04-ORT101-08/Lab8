# AI Engineering Log – Khoa Anh

## Entry 1 – US-02 Task status (Lab 3)
**Plan the agent produced:** see `docs/notes/us-02.md`: split app/index for testability, add API tests for the two US-02 criteria, add a Move button in the client, no new endpoints.
**What I changed in the plan:** kept scope to the status story only (no drag and drop); reused the existing PUT instead of a new PATCH endpoint.
**What the agent got wrong / what I had to fix:**
- First test script used a single `.env`, which would have run tests against the dev database; moved to `.env.test`.
- (Add anything else you observe when you run it.)
**What I would do differently:** write the failing test first, then the code.

## Entry 2 - Testing with AI (Lab 4)
- Wrote US-05 (filter by assignee) tests first; committed red (`test: US-05 acceptance tests (failing)`: 3 server + 1 client failing), then implemented. Tests were not modified during implementation.
- Weak test found: "saves an assignee and stores a blank one as null" only checked the POST response, so it would still pass if the DB write was wrong. Fixed to read the row back with Prisma.
- Also noticed: the test "returns every task when no filter is given" passes before the feature exists. It is a regression guard, not an acceptance test, so I kept it but do not count it for US-05.
- Chromium download for Playwright was very slow locally; E2E verified in CI instead (update this line once CI is green).
- E2E caught a real collision: the new "Filter by assignee" label made getByLabel("Assignee") ambiguous (strict mode violation). Fixed the locator with `{ exact: true }` instead of loosening the test.

## Entry 3 - Extending the Agent (Lab 5)
- Added `/test-and-fix` (`.claude/commands/test-and-fix.md`), `code-reviewer` (`.claude/agents/code-reviewer.md`), and Playwright MCP (`.mcp.json`), documented in `docs/automations.md`.
- Built US-06 (Search tasks by title) test-first on `feat/us-06-search-tasks`, using the `/test-and-fix` workflow (fix source only, never tests) and `code-reviewer` checklist before opening the PR.
- Safety note: `code-reviewer` is restricted to `Read, Grep, Glob, Bash` (no `Edit`/`Write`), and `/test-and-fix` forbids editing test files or `.env`.

## Entry 4 - Rapid UI & MVP (Lab 6)
- Added mini design system in `client/src/styles/tokens.css` and extracted `TaskColumn` in `client/src/components/generated/TaskColumn.tsx` wired to `api.ts` (no server changes).
- Responsive + accessibility audit: added `:focus-visible` outlines, high-contrast button/badge tokens, `aria-label` on columns/badges, and `@media (max-width: 720px)` single-column mobile layout.

## Entry 5 - Secure AI Code (Lab 7)
- Audited the repo and documented findings + triage in `docs/security-report.md`.
- Fixed 3 real issues at root cause with tests in `server/tests/security.test.ts`: CORS origin allowlist, `X-Powered-By` removal + security headers, and `zod` query validation + `16kb` JSON body limit.
- Added `npm audit --workspaces --audit-level=high` and the Semgrep `security` job to `.github/workflows/ci.yml`, plus security rules in `CLAUDE.md`.

## Entry 6 - Code Review & Debugging (Lab 8)
- Opened PR #1 (`feat/us-07-mvp-fixes`, ~89 lines changed, 33 tests + E2E passing) for cross-team human + AI review.
- Prepared `docs/review-comparison.md` (comment judgment, precision/rate metrics, category breakdown, heuristics) and `docs/bug-hunt.md` (5-step Reproduce -> Isolate -> Hypothesise -> Fix -> Regression template).
