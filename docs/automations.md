# Automations & Agent Extensions (Lab 05)

Repeated workflows identified in Labs 1–4:
1. Running tests after edits, diagnosing failures, and fixing source code without weakening tests.
2. Reviewing a feature branch diff against `docs/PRD.md` and `CLAUDE.md` before opening a PR.
3. Verifying the running UI in a real browser after changes.

---

## 1. `/test-and-fix` (Slash Command)

- **Goal:** Replace the manual loop of running `npm test`, reading Vitest output, fixing source code, and re-running without accidentally editing tests to make them pass.
- **Design:**
  - **Type:** Custom slash command (`.claude/commands/test-and-fix.md`).
  - **Inputs:** Optional `[test file or pattern]` (`$ARGUMENTS`).
  - **Outputs:** One-line summary if green; otherwise a table of failures and fixes, changed files, and any unresolved issues.
  - **Tools / rules:** Runs `npm test` (or targeted `vitest run`) and edits only source files (`server/src/`, `client/src/`). Bounded to 3 iterations so the agent does not loop indefinitely.
- **How to run it:**
  ```
  /test-and-fix
  /test-and-fix server/tests/tasks.test.ts
  ```
- **Before vs. after:**
  - *Before:* ~5–10 minutes of copy-pasting Vitest errors back to the agent and reminding it not to weaken assertions.
  - *After:* ~1–2 minutes in a single command; consistent summary table and zero accidental edits to test files.
- **Safety:** Explicitly forbids editing `server/tests/`, `client/src/__tests__/`, `e2e/`, or `.env`, and forbids adding dependencies. Requires stopping and explaining if a test itself appears wrong.

---

## 2. `code-reviewer` (Subagent)

- **Goal:** Replace ad-hoc pre-PR diff checks so every branch is checked against `docs/PRD.md` acceptance criteria and `CLAUDE.md` conventions before a teammate reviews it.
- **Design:**
  - **Type:** Read-only subagent (`.claude/agents/code-reviewer.md`) with its own clean context window.
  - **Inputs:** Current branch diff (`git diff main...HEAD`), `docs/PRD.md`, `CLAUDE.md`.
  - **Outputs:** Findings formatted as `[severity HIGH/MED/LOW] file:line - problem - suggested fix`, ending with `Ready for PR: yes/no`.
  - **Tools allowed:** `Read, Grep, Glob, Bash` only — `Edit` and `Write` are excluded so the reviewer cannot modify code.
- **How to run it:**
  ```
  Use the code-reviewer subagent on my branch.
  ```
- **Before vs. after:**
  - *Before:* Easy to miss `CLAUDE.md` rules (e.g., `any` slipped into PR #1 in Lab 2) or forget error-path tests.
  - *After:* Catches convention violations, missing error tests, and scope creep in ~30 seconds before opening a PR.
- **Safety:** Enforced at the tool level by omitting `Edit` and `Write` from `tools: Read, Grep, Glob, Bash`, plus prompt instructions not to modify files.

---

## 3. `playwright` (MCP Server)

- **Goal:** Let the agent interact with the running Team Board UI in a real browser for visual/UI checks instead of relying solely on curl or unit tests.
- **Design:**
  - **Type:** Project-scoped stdio MCP server in `.mcp.json` (`npx @playwright/mcp@latest`).
  - **Inputs:** Browser navigation, clicks, form fills, and screenshots against `http://localhost:5173`.
  - **Outputs:** Observed DOM/accessibility tree state and screenshots.
  - **Tools allowed:** Playwright MCP browser tools only, scoped to the project config.
- **How to run it:**
  Added with:
  ```bash
  claude mcp add --scope project playwright -- npx @playwright/mcp@latest
  ```
  Verify inside Claude Code with `/mcp`, then prompt:
  ```
  Start the dev server, then use the Playwright tools to open http://localhost:5173,
  create a new Task through the UI, and tell me whether the list updates correctly.
  Take a screenshot of the final state.
  ```
- **Before vs. after:**
  - *Before:* Agent could only guess how the UI looked or rely on existing E2E scripts.
  - *After:* Agent can inspect live browser state and verify UI flows interactively.
- **Safety:** Uses only the official `@playwright/mcp` package, project-scoped in `.mcp.json` (no global config or untrusted third-party MCP servers), and never exposes `.env` secrets.
