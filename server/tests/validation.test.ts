import { describe, it, expect } from "vitest";
import { taskSchema } from "../src/validation";

describe("taskSchema", () => {
  it("rejects an empty or whitespace title", () => {
    const r = taskSchema.safeParse({ title: "  " });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues[0].message).toBe("Title is required");
  });
  it("rejects an 81-char title but accepts 80", () => {
    expect(taskSchema.safeParse({ title: "a".repeat(81) }).success).toBe(false);
    expect(taskSchema.safeParse({ title: "a".repeat(80) }).success).toBe(true);
  });
  it("defaults status to todo and trims the title", () => {
    expect(taskSchema.parse({ title: " Write PRD ", assignee: "Lan" })).toEqual({ title: "Write PRD", assignee: "Lan", status: "todo" });
  });
  it("turns an empty assignee into null", () => {
    expect(taskSchema.parse({ title: "x", assignee: "  " }).assignee).toBeNull();
  });
  it("rejects an unknown status", () => {
    expect(taskSchema.safeParse({ title: "x", status: "nope" }).success).toBe(false);
  });
});
