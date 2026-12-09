import { beforeEach, afterAll, describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";
import { prisma } from "../src/db";

const app = createApp();

beforeEach(async () => {
  await prisma.task.deleteMany();
  await prisma.task.createMany({
    data: [
      { title: "Write PRD", assignee: "Lan" },
      { title: "Fix login", assignee: "Minh" },
      { title: "Review PRD draft", assignee: "Minh", status: "doing" },
    ],
  });
});

afterAll(async () => {
  await prisma.task.deleteMany();
  await prisma.$disconnect();
});

describe("GET /api/tasks?q=", () => {
  it("matches title case-insensitively", async () => {
    const res = await request(app).get("/api/tasks").query({ q: "prd" });
    expect(res.status).toBe(200);
    expect(res.body.map((t: { title: string }) => t.title).sort()).toEqual([
      "Review PRD draft",
      "Write PRD",
    ]);
  });

  it("returns 200 and an empty list when nothing matches", async () => {
    const res = await request(app).get("/api/tasks").query({ q: "xyz" });
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("combines q with assignee filter", async () => {
    const res = await request(app).get("/api/tasks").query({ q: "prd", assignee: "Lan" });
    expect(res.status).toBe(200);
    expect(res.body.map((t: { title: string }) => t.title)).toEqual(["Write PRD"]);
  });
});
