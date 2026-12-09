import { FormEvent, useEffect, useState } from "react";
import { api, Status, Task } from "./api";
import { TaskColumn } from "./components/generated/TaskColumn";

const STATUSES: { key: Status; label: string }[] = [
  { key: "todo", label: "To do" },
  { key: "doing", label: "Doing" },
  { key: "done", label: "Done" },
];

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [assignee, setAssignee] = useState("");
  const [status, setStatus] = useState<Status>("todo");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");

  const people = [...new Set(tasks.map((t) => t.assignee).filter((a): a is string => !!a))].sort();
  const qLower = query.trim().toLowerCase();
  const visible = tasks.filter(
    (t) => (filter === "All" || t.assignee === filter) && (!qLower || t.title.toLowerCase().includes(qLower))
  );

  const refresh = () => api.list().then(setTasks).catch((e) => setError(e.message));
  useEffect(() => {
    refresh();
  }, []);

  function reset() {
    setTitle("");
    setAssignee("");
    setStatus("todo");
    setEditingId(null);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return setError("Title is required");
    const input = { title, assignee: assignee.trim() || null, status };
    try {
      if (editingId === null) await api.create(input);
      else await api.update(editingId, input);
      reset();
      setError("");
      await refresh();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const prev = (s: Status) => STATUSES[STATUSES.findIndex((c) => c.key === s) - 1];
  const next = (s: Status) => STATUSES[STATUSES.findIndex((c) => c.key === s) + 1];

  async function moveTo(t: Task, target?: { key: Status; label: string }) {
    if (!target) return;
    try {
      await api.update(t.id, { title: t.title, assignee: t.assignee, status: target.key });
      setError("");
      await refresh();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function edit(t: Task) {
    setEditingId(t.id);
    setTitle(t.title);
    setAssignee(t.assignee ?? "");
    setStatus(t.status);
  }

  async function remove(t: Task) {
    if (!confirm(`Delete "${t.title}"?`)) return;
    try {
      await api.remove(t.id);
      if (editingId === t.id) reset();
      await refresh();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <main>
      <h1>Team Board</h1>
      <form className="task-form" onSubmit={submit}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Task title" aria-label="Title" />
        <input value={assignee} onChange={(e) => setAssignee(e.target.value)} placeholder="Assignee (optional)" aria-label="Assignee" />
        <select value={status} onChange={(e) => setStatus(e.target.value as Status)} aria-label="Status">
          {STATUSES.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
        <button type="submit" className="btn-primary">
          {editingId === null ? "Add" : "Save"}
        </button>
        {editingId !== null && (
          <button type="button" className="btn-secondary" onClick={reset}>
            Cancel
          </button>
        )}
      </form>
      <div className="toolbar">
        <label className="field-inline">
          Search by title{" "}
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tasks..." />
        </label>
        <label className="field-inline">
          Filter by assignee{" "}
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option>All</option>
            {people.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        {(query || filter !== "All") && (
          <button type="button" className="btn-secondary" onClick={() => { setQuery(""); setFilter("All"); }}>
            Clear filters
          </button>
        )}
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="board">
        {STATUSES.map((col) => (
          <TaskColumn
            key={col.key}
            label={col.label}
            tasks={visible.filter((t) => t.status === col.key)}
            prevLabel={prev(col.key)?.label}
            nextLabel={next(col.key)?.label}
            onMoveBack={(t) => moveTo(t, prev(t.status))}
            onMove={(t) => moveTo(t, next(t.status))}
            onEdit={edit}
            onDelete={remove}
          />
        ))}
      </div>
    </main>
  );
}

