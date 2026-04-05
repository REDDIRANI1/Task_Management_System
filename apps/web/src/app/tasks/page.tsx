"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import TaskList from "@/components/task-list";
import { useAuth } from "@/lib/auth-context";
import { getAuthRedirectPath } from "@/lib/auth-routing";

export default function TasksPage() {
  const { isAuthReady, isAuthenticated, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const redirectPath = getAuthRedirectPath({
      isAuthReady,
      isAuthenticated,
      page: "protected",
    });

    if (redirectPath) {
      router.replace(redirectPath);
    }
  }, [isAuthReady, isAuthenticated, router]);

  if (!isAuthReady || !isAuthenticated) {
    return null;
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "32px 16px 48px",
      }}
    >
      <div
        style={{
          maxWidth: 880,
          margin: "0 auto",
        }}
      >
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 16,
            flexWrap: "wrap",
            marginBottom: 24,
          }}
        >
          <div>
            <h1 style={{ fontSize: 32, lineHeight: 1.1, marginBottom: 6 }}>My Tasks</h1>
            <p style={{ color: "#6b7280", fontSize: 15 }}>
              Manage your personal task list with search, filtering, and pagination.
            </p>
          </div>

          <button
            onClick={logout}
            style={{
              padding: "10px 16px",
              borderRadius: 999,
              border: "1px solid #d1d5db",
              background: "white",
              color: "#111827",
              cursor: "pointer",
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            Sign Out
          </button>
        </header>

        <section
          style={{
            background: "rgba(255, 255, 255, 0.86)",
            border: "1px solid #e5e7eb",
            borderRadius: 20,
            padding: 20,
            boxShadow: "0 20px 45px rgba(15, 23, 42, 0.08)",
          }}
        >
          <TaskList />
        </section>
      </div>
    </main>
  );
}
