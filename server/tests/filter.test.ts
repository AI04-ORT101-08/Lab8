import { beforeEach, afterAll, describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";
import { prisma } from "../src/db";

const app = createApp();
beforeEach(async () => {
  await prisma.task.deleteMany();
  await prisma.task.createMany({ data: [
    { title: "A", assignee: "Lan" }, { title: "B", assignee: "Minh" }, { title: "C", assignee: "Lan", status: "done" }, { title: "D", assignee: null },
  ] });
});
afterAll(async () => { await prisma.task.deleteMany(); await prisma.$disconnect(); });

describe("GET /api/tasks?assignee=", () => {
  it("returns only the tasks of that assignee, in every status", async () => {
    const res = await request(app).get("/api/tasks").query({ assignee: "Lan" });
    expect(res.status).toBe(200);
    expect(res.body.map((t: { title: string }) => t.title).sort()).toEqual(["A", "C"]);
  });
  it("returns 200 and an empty list when nobody matches", async () => {
    const res = await request(app).get("/api/tasks").query({ assignee: "Zed" });
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
  it("returns every task when no filter is given", async () => {
    const res = await request(app).get("/api/tasks");
    expect(res.body).toHaveLength(4);
  });
  it("matches the assignee name exactly, not as a prefix", async () => {
    const res = await request(app).get("/api/tasks").query({ assignee: "La" });
    expect(res.body).toEqual([]);
  });
});
