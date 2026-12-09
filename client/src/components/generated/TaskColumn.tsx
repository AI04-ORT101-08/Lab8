import type { Task } from "../../api";

interface TaskColumnProps {
  label: string;
  tasks: Task[];
  prevLabel?: string;
  nextLabel?: string;
  onMoveBack: (task: Task) => void;
  onMove: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskColumn({ label, tasks, prevLabel, nextLabel, onMoveBack, onMove, onEdit, onDelete }: TaskColumnProps) {
  return (
    <section className="column" aria-label={label}>
      <header className="column-header">
        <h2>{label}</h2>
        <span className="badge" aria-label={`${tasks.length} tasks`}>{tasks.length}</span>
      </header>
      {tasks.length === 0 ? (
        <p className="empty-state">No tasks in {label}.</p>
      ) : (
        tasks.map((t) => (
          <article className="task-card" key={t.id}>
            <strong className="task-title">{t.title}</strong>
            <small className="task-meta">
              {t.assignee ?? "Unassigned"} · {new Date(t.createdAt).toLocaleDateString()}
            </small>
            <div className="task-actions">
              {prevLabel && (
                <button type="button" className="btn-secondary" onClick={() => onMoveBack(t)}>
                  Move to {prevLabel}
                </button>
              )}
              {nextLabel && (
                <button type="button" className="btn-accent" onClick={() => onMove(t)}>
                  Move to {nextLabel}
                </button>
              )}
              <button type="button" className="btn-secondary" onClick={() => onEdit(t)}>
                Edit
              </button>
              <button type="button" className="btn-danger" onClick={() => onDelete(t)}>
                Delete
              </button>
            </div>
          </article>
        ))
      )}
    </section>
  );
}
