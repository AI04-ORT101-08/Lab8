import { afterEach, describe, it, expect, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const mk = (id: number, title: string, status: "todo" | "doing" | "done", assignee: string | null = "Lan") => ({
  id,
  title,
  assignee,
  status,
  createdAt: "2026-01-01T00:00:00Z",
});

describe("US-07: move backward & clear filters", () => {
  it("moves a Doing task back to To do via Move to To do", async () => {
    let tasks = [mk(1, "Write PRD", "doing")];
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      if (init?.method === "PUT") {
        const body = JSON.parse(init.body as string);
        tasks = tasks.map((t) => (t.id === 1 ? { ...t, status: body.status } : t));
        return new Response(JSON.stringify(tasks[0]), { status: 200 });
      }
      return new Response(JSON.stringify(tasks), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<App />);
    await userEvent.click(await screen.findByRole("button", { name: "Move to To do" }));

    const todo = screen.getByRole("region", { name: "To do" });
    expect(todo).toHaveTextContent("Write PRD");
  });

  it("clears both search query and assignee filter with Clear filters", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify([mk(1, "Write PRD", "todo", "Lan"), mk(2, "Fix bug", "todo", "Minh")]), { status: 200 }))
    );

    render(<App />);
    expect(await screen.findByText("Fix bug")).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText("Search by title"), "PRD");
    await userEvent.selectOptions(screen.getByLabelText("Filter by assignee"), "Lan");
    expect(screen.queryByText("Fix bug")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByText("Fix bug")).toBeInTheDocument();
  });
});
