# Team Board

Task board for small teams: add tasks and move them between To do, Doing and Done. React + Express + Prisma (SQLite). See `docs/PRD.md` and `CLAUDE.md`.

## Setup
Requires Node 20+ and npm.

```bash
git clone <repo-url> && cd Lab2
npm install
cp .env.example server/.env      # Windows: copy .env.example server\.env
npm run db:migrate               # creates the SQLite DB
npm run dev
```

- Client: http://localhost:5173
- API: http://localhost:3001/api/tasks

## Scripts
| Command | What it does |
|---|---|
| `npm run dev` | API + client with reload |
| `npm test` | server validation tests |
| `npm run lint` | TypeScript typecheck |
| `npm run build` | production build |

## API
`GET /api/tasks`, `GET /api/tasks/:id`, `POST /api/tasks`, `PUT /api/tasks/:id`, `DELETE /api/tasks/:id`.
Validation errors return 400 `{ "error": "..." }`.

## Troubleshooting
- Port in use: change `PORT` in `server/.env` (and the proxy in `client/vite.config.ts`).
- Prisma errors after schema change: `npm run db:migrate` (from the repo root).

## Team Roles (Session 6 Rotation)
Record your rotated roles here (Session 6):
- Product / Spec owner: <rotate>
- Tech lead: <rotate>
- QA / Test lead: <rotate>
- Security & DevOps lead: <rotate>
- Reviewer: <rotate>
