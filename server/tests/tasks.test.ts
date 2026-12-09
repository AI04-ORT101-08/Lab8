import { beforeEach, afterAll, describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";
import { prisma } from "../src/db";

const app = createApp();
beforeEach(async () => { await prisma.task.deleteMany(); });
afterAll(async () => { await prisma.task.deleteMany(); await prisma.$disconnect(); });

describe("POST /api/tasks", () => {
  it("returns 400 when title is empty", async () => {
    const res = await request(app).post("/api/tasks").send({ title: "" });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Title is required" });
  });
  it("creates a task with id, default status and null assignee", async () => {
    const res = await request(app).post("/api/tasks").send({ title: "Write PRD" });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: expect.any(Number), title: "Write PRD", status: "todo", assignee: null });
  });
  it("returns 400 for an 81-char title", async () => {
    const res = await request(app).post("/api/tasks").send({ title: "a".repeat(81) });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Title must be at most 80 characters");
  });
  it("returns 400 for an invalid status", async () => {
    const res = await request(app).post("/api/tasks").send({ title: "x", status: "nope" });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Status must be todo, doing or done" });
  });
  it("returns 400 for malformed JSON", async () => {
    const res = await request(app).post("/api/tasks").set("Content-Type", "application/json").send("{bad");
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Invalid JSON" });
  });
});

describe("GET/PUT/DELETE /api/tasks/:id", () => {
  it("returns 400 for a non-numeric id and 404 for a missing id", async () => {
    expect((await request(app).get("/api/tasks/abc")).body).toEqual({ error: "Invalid id" });
    expect((await request(app).get("/api/tasks/99999")).status).toBe(404);
  });
  it("moves a task to doing so it appears only as doing", async () => {
    const { body: t } = await request(app).post("/api/tasks").send({ title: "Write PRD" });
    const put = await request(app).put(`/api/tasks/${t.id}`).send({ title: "Write PRD", status: "doing" });
    expect(put.status).toBe(200);
    const list = (await request(app).get("/api/tasks")).body;
    expect(list).toHaveLength(1);
    expect(list[0].status).toBe("doing");
  });
  it("deletes a task and it is gone from the DB", async () => {
    const { body: t } = await request(app).post("/api/tasks").send({ title: "Temp" });
    expect((await request(app).delete(`/api/tasks/${t.id}`)).status).toBe(204);
    expect(await prisma.task.count()).toBe(0);
    expect((await request(app).delete(`/api/tasks/${t.id}`)).status).toBe(404);
  });
  it("persists the assignee and stores a blank one as null (checked in the DB, not just the response)", async () => {
    const a = await request(app).post("/api/tasks").send({ title: "a", assignee: "Lan" });
    const b = await request(app).post("/api/tasks").send({ title: "b", assignee: " " });
    expect((await prisma.task.findUniqueOrThrow({ where: { id: a.body.id } })).assignee).toBe("Lan");
    expect((await prisma.task.findUniqueOrThrow({ where: { id: b.body.id } })).assignee).toBeNull();
  });
});

