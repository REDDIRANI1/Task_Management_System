"use client";

interface Task {
  id: string;
  title: string;
  description: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface Props {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export default function TaskItem({ task, onToggle, onEdit, onDelete }: Props) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 16,
        background: "white",
        borderRadius: 8,
        border: "1px solid #e5e7eb",
        gap: 12,
        flexWrap: "wrap",
      }}
    >
      <div style={{ flex: 1, minWidth: 200 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <input
            type="checkbox"
            checked={task.status === "COMPLETED"}
            onChange={() => onToggle(task.id)}
            style={{ width: 18, height: 18, cursor: "pointer" }}
          />
          <span
            style={{
              fontSize: 16,
              fontWeight: 500,
              textDecoration: task.status === "COMPLETED" ? "line-through" : "none",
              color: task.status === "COMPLETED" ? "#9ca3af" : "#111",
            }}
          >
            {task.title}
          </span>
        </div>
        {task.description && (
          <p style={{ fontSize: 13, color: "#6b7280", marginTop: 4, marginLeft: 26 }}>
            {task.description}
          </p>
        )}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button
          onClick={() => onEdit(task)}
          style={{
            padding: "6px 12px",
            borderRadius: 6,
            border: "1px solid #ccc",
            background: "white",
            cursor: "pointer",
            fontSize: 13,
          }}
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(task.id)}
          style={{
            padding: "6px 12px",
            borderRadius: 6,
            border: "1px solid #fca5a5",
            background: "#fef2f2",
            color: "#dc2626",
            cursor: "pointer",
            fontSize: 13,
          }}
        >
          Delete
        </button>
      </div>
    </div>
  );
}
