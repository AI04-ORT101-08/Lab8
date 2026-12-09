import { afterEach, describe, it, expect, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const mk = (id: number, title: string, assignee: string | null) => ({
  id,
  title,
  assignee,
  status: "todo",
  createdAt: "2026-01-01T00:00:00Z",
});

describe("search by title", () => {
  it("filters tasks case-insensitively and restores all when cleared", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify([mk(1, "Write PRD", "Lan"), mk(2, "Fix login", "Minh")]), { status: 200 }))
    );
    render(<App />);
    expect(await screen.findByText("Fix login")).toBeInTheDocument();

    const search = screen.getByLabelText("Search by title");
    await userEvent.type(search, "prd");
    expect(screen.getByText("Write PRD")).toBeInTheDocument();
    expect(screen.queryByText("Fix login")).not.toBeInTheDocument();

    await userEvent.clear(search);
    expect(screen.getByText("Fix login")).toBeInTheDocument();
  });
});
