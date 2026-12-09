import express from "express";
import cors from "cors";
import { tasksRouter } from "./routes/tasks.js";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  const allowedOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:5173")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
  app.use(cors({ origin: allowedOrigins }));
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    next();
  });
  app.use(express.json({ limit: "16kb" }));
  app.use("/api/tasks", tasksRouter);
  app.use((err: Error & { type?: string }, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON" });
    if (err.type === "entity.too.large") return res.status(413).json({ error: "Payload too large" });
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  });
  return app;
}
