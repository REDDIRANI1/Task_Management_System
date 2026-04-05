import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import { createApp } from "../app.js";

const app = createApp();

describe("Tasks API", () => {
  let accessToken: string;
  let taskId: string;

  beforeAll(async () => {
    const email = `tasks-${Date.now()}@example.com`;
    const res = await request(app)
      .post("/api/auth/register")
      .send({ email, password: "password123" });
    accessToken = res.body.accessToken;
  });

  describe("POST /api/tasks", () => {
    it("creates a task", async () => {
      const res = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${accessToken}`)
        .send({ title: "Test task", description: "A description" });

      expect(res.status).toBe(201);
      expect(res.body.title).toBe("Test task");
      expect(res.body.status).toBe("PENDING");
      taskId = res.body.id;
    });

    it("rejects empty title", async () => {
      const res = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${accessToken}`)
        .send({ title: "" });

      expect(res.status).toBe(400);
    });

    it("rejects unauthenticated request", async () => {
      const res = await request(app)
        .post("/api/tasks")
        .send({ title: "Test" });

      expect(res.status).toBe(401);
    });
  });

  describe("GET /api/tasks", () => {
    it("returns paginated task list", async () => {
      const res = await request(app)
        .get("/api/tasks")
        .set("Authorization", `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("items");
      expect(res.body).toHaveProperty("page");
      expect(res.body).toHaveProperty("total");
      expect(res.body).toHaveProperty("totalPages");
    });

    it("filters by status", async () => {
      const res = await request(app)
        .get("/api/tasks?status=PENDING")
        .set("Authorization", `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      for (const item of res.body.items) {
        expect(item.status).toBe("PENDING");
      }
    });

    it("searches by title", async () => {
      const res = await request(app)
        .get("/api/tasks?search=Test")
        .set("Authorization", `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.items.length).toBeGreaterThan(0);
    });
  });

  describe("GET /api/tasks/:id", () => {
    it("returns a task by id", async () => {
      const res = await request(app)
        .get(`/api/tasks/${taskId}`)
        .set("Authorization", `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.id).toBe(taskId);
    });

    it("returns 404 for non-existent task", async () => {
      const res = await request(app)
        .get("/api/tasks/nonexistent")
        .set("Authorization", `Bearer ${accessToken}`);

      expect(res.status).toBe(404);
    });
  });

  describe("PATCH /api/tasks/:id", () => {
    it("updates a task", async () => {
      const res = await request(app)
        .patch(`/api/tasks/${taskId}`)
        .set("Authorization", `Bearer ${accessToken}`)
        .send({ title: "Updated task" });

      expect(res.status).toBe(200);
      expect(res.body.title).toBe("Updated task");
    });
  });

  describe("PATCH /api/tasks/:id/toggle", () => {
    it("toggles task status", async () => {
      const res = await request(app)
        .patch(`/api/tasks/${taskId}/toggle`)
        .set("Authorization", `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe("COMPLETED");
    });

    it("toggles back to PENDING", async () => {
      const res = await request(app)
        .patch(`/api/tasks/${taskId}/toggle`)
        .set("Authorization", `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe("PENDING");
    });
  });

  describe("DELETE /api/tasks/:id", () => {
    it("deletes a task", async () => {
      const res = await request(app)
        .delete(`/api/tasks/${taskId}`)
        .set("Authorization", `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
    });

    it("returns 404 after deletion", async () => {
      const res = await request(app)
        .get(`/api/tasks/${taskId}`)
        .set("Authorization", `Bearer ${accessToken}`);

      expect(res.status).toBe(404);
    });
  });

  describe("Cross-user isolation", () => {
    it("another user cannot see the first user's tasks", async () => {
      const createRes = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${accessToken}`)
        .send({ title: "Private task" });
      const privateTaskId = createRes.body.id;

      const otherRes = await request(app)
        .post("/api/auth/register")
        .send({ email: `other-${Date.now()}@example.com`, password: "password123" });
      const otherToken = otherRes.body.accessToken;

      const res = await request(app)
        .get(`/api/tasks/${privateTaskId}`)
        .set("Authorization", `Bearer ${otherToken}`);

      expect(res.status).toBe(404);
    });
  });
});
