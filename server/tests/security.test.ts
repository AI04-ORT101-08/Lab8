import { afterAll, describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";
import { prisma } from "../src/db";

const app = createApp();
afterAll(async () => {
  await prisma.$disconnect();
});

describe("Security hardening (Lab 7)", () => {
  it("disables X-Powered-By and sets nosniff / X-Frame-Options headers", async () => {
    const res = await request(app).get("/api/tasks");
    expect(res.headers["x-powered-by"]).toBeUndefined();
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-frame-options"]).toBe("DENY");
  });

  it("rejects disallowed CORS origins", async () => {
    const res = await request(app).get("/api/tasks").set("Origin", "https://evil.example");
    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("allows configured client CORS origin", async () => {
    const res = await request(app).get("/api/tasks").set("Origin", "http://localhost:5173");
    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
  });

  it("rejects oversized search query parameters with 400", async () => {
    const res = await request(app).get("/api/tasks").query({ q: "a".repeat(81) });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Search query must be at most 80 characters" });
  });

  it("rejects JSON payloads over 16kb with 413", async () => {
    const res = await request(app)
      .post("/api/tasks")
      .send({ title: "a".repeat(20_000) });
    expect(res.status).toBe(413);
    expect(res.body).toEqual({ error: "Payload too large" });
  });
});
