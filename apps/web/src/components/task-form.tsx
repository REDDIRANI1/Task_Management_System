"use client";

import { useState, FormEvent, useEffect } from "react";
import { buildTaskPayload } from "@/lib/task-payload";

interface Task {
  id: string;
  title: string;
  description: string | null;
  status: string;
}

interface Props {
  task?: Task | null;
  onSubmit: (data: { title: string; description?: string | null }) => Promise<void>;
  onCancel: () => void;
}

export default function TaskForm({ task, onSubmit, onCancel }: Props) {
  const [title, setTitle] = useState(task?.title || "");
  const [description, setDescription] = useState(task?.description || "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setTitle(task?.title || "");
    setDescription(task?.description || "");
  }, [task]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await onSubmit(
        buildTaskPayload({
          mode: task ? "edit" : "create",
          title,
          description,
        })
      );
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.4)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 999,
        padding: 16,
      }}
    >
      <div style={{ background: "white", borderRadius: 12, padding: 24, width: "100%", maxWidth: 480 }}>
        <h2 style={{ marginBottom: 16, fontSize: 20 }}>
          {task ? "Edit Task" : "Add Task"}
        </h2>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <input
            type="text"
            placeholder="Task title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ padding: 10, borderRadius: 6, border: "1px solid #ccc", fontSize: 14 }}
          />
          <textarea
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            style={{ padding: 10, borderRadius: 6, border: "1px solid #ccc", fontSize: 14, resize: "vertical" }}
          />
          {error && <div style={{ color: "#dc2626", fontSize: 13 }}>{error}</div>}
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button
              type="button"
              onClick={onCancel}
              style={{ padding: "8px 16px", borderRadius: 6, border: "1px solid #ccc", background: "white", cursor: "pointer" }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: "8px 16px",
                borderRadius: 6,
                border: "none",
                background: "#2563eb",
                color: "white",
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading ? "..." : task ? "Update" : "Add"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
