import { execSync } from "node:child_process";
// Create/upgrade the separate SQLite test DB (never the dev DB).
export default function setup() {
  execSync("npx prisma migrate deploy", { stdio: "inherit", env: { ...process.env, DATABASE_URL: "file:./test.db" } });
}
