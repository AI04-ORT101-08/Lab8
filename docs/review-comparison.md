# Review Comparison: Human vs. AI (Lab 08)

> Fill in the tables below during Part A (Step 1: Human review, Step 2: AI review, Step 3: Author-team scoring) and Part C (Heuristics).

## Setup
- **PR reviewed:** `<peer-team-PR-link>` (Team `<X>`, `<US-XX>`, `<N>` lines, `<M>` files)
- **Human reviewers:** `<count>` reviewers, total `<minutes>` person-minutes
- **AI reviewer:** Claude Code / `code-reviewer` subagent (Lab 08 prompt, plan mode), `<minutes>` min
- **Judged by:** Author team (Team `<X>`)

## Comment Judgment Table

| # | Source | Category | File:line | Valid? | Severity | Found by other side? | Notes |
|---|---|---|---|---|---|---|---|
| H1 | Human | correctness | `...` | Yes / No | H / M / L | Yes (A1) / No | |
| A1 | AI | security | `...` | Yes / No | H / M / L | Yes (H1) / No | |

## Metrics

| Metric | How to calculate | Human | AI |
|---|---|---|---|
| Total comments | Count | | |
| Valid comments | Count `Valid? = Yes` | | |
| Precision | `Valid / Total` | | |
| High-severity valid | Count `Valid? = Yes` and `Severity = H` | | |
| Unique valid findings | `Valid? = Yes` and `Found by other side = No` | | |
| Time | Person-minutes | | |
| Valid findings per 10 min | `Valid / Time * 10` | | |

### By Category

| Category | Human valid | AI valid |
|---|---|---|
| `correctness` | | |
| `security` | | |
| `performance` | | |
| `readability` | | |
| `tests` | | |
| `api-design` | | |
| `ux` | | |
| `docs` | | |

## Representative Examples
- **Only humans found:** `<file:line - explanation>`
- **Only AI found:** `<file:line - explanation>`
- **AI false positive:** `<file:line - why it was not a real issue>`

## Heuristics (3–5 data-backed rules)
1. `<e.g. AI found X/Y valid security issues in N min, while humans found Z -> ...>`
2. `<e.g. X/Y AI [performance] comments were false positives -> ...>`
3. `<e.g. X/Y AC [correctness] bugs were only caught by humans -> ...>`

## Limitations
- Single PR sample; author team knew which comments came from AI; results depend on prompt and model version.
