export type Status = "todo" | "doing" | "done";
export interface Task { id: number; title: string; assignee: string | null; status: Status; createdAt: string }
export type TaskInput = { title: string; assignee: string | null; status: Status };

async function req<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...init });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed (${res.status})`);
  }
  return res.status === 204 ? (undefined as T) : res.json();
}
export const api = {
  list: () => req<Task[]>("/api/tasks"),
  create: (t: TaskInput) => req<Task>("/api/tasks", { method: "POST", body: JSON.stringify(t) }),
  update: (id: number, t: TaskInput) => req<Task>(`/api/tasks/${id}`, { method: "PUT", body: JSON.stringify(t) }),
  remove: (id: number) => req<void>(`/api/tasks/${id}`, { method: "DELETE" }),
};
