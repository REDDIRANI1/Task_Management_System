// @vitest-environment jsdom

import { render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import LoginPage from "./login/page";
import TasksPage from "./tasks/page";
import { AuthProvider } from "../lib/auth-context";

const replace = vi.fn();
const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace,
    push,
  }),
}));

function createJsonResponse(body: unknown, status: number) {
  return Promise.resolve(
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    })
  );
}

describe("auth bootstrap redirects", () => {
  beforeEach(() => {
    replace.mockReset();
    push.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("redirects authenticated users away from the login page after refresh succeeds", async () => {
    const fetchMock = vi.fn((input: RequestInfo | URL) => {
      if (String(input) === "/api/auth/refresh") {
        return createJsonResponse({ accessToken: "token-123" }, 200);
      }

      throw new Error(`Unexpected fetch: ${String(input)}`);
    });

    vi.stubGlobal("fetch", fetchMock);

    render(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith("/tasks");
    });
  });

  it("redirects unauthenticated users away from the tasks page after refresh fails", async () => {
    const fetchMock = vi.fn((input: RequestInfo | URL) => {
      if (String(input) === "/api/auth/refresh") {
        return createJsonResponse({ message: "No session" }, 401);
      }

      throw new Error(`Unexpected fetch: ${String(input)}`);
    });

    vi.stubGlobal("fetch", fetchMock);

    render(
      <AuthProvider>
        <TasksPage />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith("/login");
    });
  });
});
