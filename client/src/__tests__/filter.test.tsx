import { afterEach, describe, it, expect, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const mk = (id: number, title: string, assignee: string | null) => ({ id, title, assignee, status: "todo", createdAt: "2026-01-01T00:00:00Z" });

describe("assignee filter", () => {
  it("shows only the chosen assignee's tasks and restores all with All", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify([mk(1, "Task Lan", "Lan"), mk(2, "Task Minh", "Minh")]), { status: 200 })));
    render(<App />);
    expect(await screen.findByText("Task Minh")).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText("Filter by assignee"), "Lan");
    expect(screen.getByText("Task Lan")).toBeInTheDocument();
    expect(screen.queryByText("Task Minh")).not.toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText("Filter by assignee"), "All");
    expect(screen.getByText("Task Minh")).toBeInTheDocument();
  });
});
