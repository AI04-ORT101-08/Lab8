import { afterEach, describe, it, expect, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

function stubFetch(tasks: unknown[]) {
  const fn = vi.fn(async (_url?: string, _init?: RequestInit) => new Response(JSON.stringify(tasks), { status: 200 }));
  vi.stubGlobal("fetch", fn);
  return fn;
}

describe("App", () => {
  it("shows tasks in the column matching their status", async () => {
    stubFetch([{ id: 1, title: "Write PRD", assignee: "Lan", status: "doing", createdAt: "2026-01-01T00:00:00Z" }]);
    render(<App />);
    const doing = (await screen.findByRole("heading", { name: "Doing" })).closest("section")!;
    expect(doing).toHaveTextContent("Write PRD");
    expect(doing).toHaveTextContent("Lan");
  });
  it("shows Unassigned when there is no assignee", async () => {
    stubFetch([{ id: 2, title: "No owner", assignee: null, status: "todo", createdAt: "2026-01-01T00:00:00Z" }]);
    render(<App />);
    expect(await screen.findByText(/Unassigned/)).toBeInTheDocument();
  });
  it("shows Title is required and sends no create request for an empty title", async () => {
    const fetchMock = stubFetch([]);
    render(<App />);
    await userEvent.click(await screen.findByRole("button", { name: "Add" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Title is required");
    expect(fetchMock.mock.calls.filter(([, init]) => (init as RequestInit | undefined)?.method === "POST")).toHaveLength(0);
  });
});

