import { describe, expect, it } from "vitest";

import { getAuthRedirectPath } from "./auth-routing";
import { readJsonOrThrow } from "./response-utils";
import { buildTaskPayload } from "./task-payload";

describe("getAuthRedirectPath", () => {
  it("does not redirect while auth bootstrap is still pending", () => {
    expect(
      getAuthRedirectPath({
        isAuthReady: false,
        isAuthenticated: false,
        page: "protected",
      })
    ).toBeNull();
  });

  it("redirects protected pages to login after auth bootstrap resolves unauthenticated", () => {
    expect(
      getAuthRedirectPath({
        isAuthReady: true,
        isAuthenticated: false,
        page: "protected",
      })
    ).toBe("/login");
  });

  it("redirects public auth pages to tasks when a session exists", () => {
    expect(
      getAuthRedirectPath({
        isAuthReady: true,
        isAuthenticated: true,
        page: "public-auth",
      })
    ).toBe("/tasks");
  });
});

describe("buildTaskPayload", () => {
  it("omits an empty description when creating a task", () => {
    expect(
      buildTaskPayload({
        mode: "create",
        title: "  Review API  ",
        description: "   ",
      })
    ).toEqual({
      title: "Review API",
      description: undefined,
    });
  });

  it("clears the description when editing and the field is emptied", () => {
    expect(
      buildTaskPayload({
        mode: "edit",
        title: "Review API",
        description: "   ",
      })
    ).toEqual({
      title: "Review API",
      description: null,
    });
  });
});

describe("readJsonOrThrow", () => {
  it("throws the API message for non-ok responses", async () => {
    const response = new Response(JSON.stringify({ message: "Task not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });

    await expect(readJsonOrThrow(response, "Request failed")).rejects.toThrow("Task not found");
  });
});
