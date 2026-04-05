"use client";

import { useState, useEffect, useCallback } from "react";
import { apiClient } from "@/lib/api-client";
import { useNotification } from "@/components/notification";
import TaskItem from "./task-item";
import TaskForm from "./task-form";
import SearchFilterBar from "./search-filter-bar";
import Pagination from "./pagination";

interface Task {
  id: string;
  title: string;
  description: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export default function TaskList() {
  const { notify } = useNotification();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const fetchTasks = useCallback(async () => {
    const params = new URLSearchParams({ page: String(page), limit: "10" });
    if (status) params.set("status", status);
    if (search) params.set("search", search);

    const res = await apiClient(`/api/tasks?${params}`);
    if (res.ok) {
      const data = await res.json();
      setTasks(data.items);
      setTotalPages(data.totalPages);
    }
  }, [page, status, search]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    setPage(1);
  }, [search, status]);

  async function handleCreate(data: { title: string; description?: string }) {
    const res = await apiClient("/api/tasks", {
      method: "POST",
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message);
    }
    setShowForm(false);
    notify("Task created");
    fetchTasks();
  }

  async function handleUpdate(data: { title: string; description?: string }) {
    if (!editingTask) return;
    const res = await apiClient(`/api/tasks/${editingTask.id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message);
    }
    setEditingTask(null);
    notify("Task updated");
    fetchTasks();
  }

  async function handleToggle(id: string) {
    const res = await apiClient(`/api/tasks/${id}/toggle`, { method: "PATCH" });
    if (res.ok) {
      notify("Task status toggled");
      fetchTasks();
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this task?")) return;
    const res = await apiClient(`/api/tasks/${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Task deleted");
      fetchTasks();
    }
  }

  return (
    <div>
      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
      />

      <button
        onClick={() => setShowForm(true)}
        style={{
          marginBottom: 16,
          padding: "10px 20px",
          borderRadius: 6,
          border: "none",
          background: "#2563eb",
          color: "white",
          fontSize: 14,
          cursor: "pointer",
        }}
      >
        + Add Task
      </button>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {tasks.length === 0 ? (
          <p style={{ textAlign: "center", color: "#9ca3af", padding: 32 }}>
            No tasks found
          </p>
        ) : (
          tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={handleToggle}
              onEdit={setEditingTask}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {showForm && (
        <TaskForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
      )}

      {editingTask && (
        <TaskForm
          task={editingTask}
          onSubmit={handleUpdate}
          onCancel={() => setEditingTask(null)}
        />
      )}
    </div>
  );
}
