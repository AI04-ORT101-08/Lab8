# UI Exploration – Team Board (Lab 06)

## Design prompt used
> Design the "Team Board" screen for Team Board, a web app for 4–5 university students tracking tasks.
> Users need to: add a task, move it between To do / Doing / Done, search or filter by assignee.
> Data shown: task title, assignee ("Lan", "Minh", "Hoa"), created date, status.
> Style: clean, friendly, mobile-first, lots of white space, one primary colour (#1d4ed8) and one accent (#0f766e).
> Components only, no backend, mock data in a separate file.

## Options compared
- **Option A (Chosen) – 3-column Kanban cards (`TaskColumn`):** shows To do, Doing, and Done side-by-side on desktop with task count badges, stacking to 1 column at <= 720px. Best fits the PRD's "glances at the board to see progress and who is overloaded".
- **Option B – Compact list with status tabs:** saves horizontal space on mobile, but hides Doing and Done behind tabs so the team lead cannot see bottlenecks at a glance.

## Integration notes
- Extracted `client/src/components/generated/TaskColumn.tsx` and `client/src/styles/tokens.css`.
- Wired to the real `/api/tasks` backend via `client/src/api.ts` (zero mock data, zero server changes).
