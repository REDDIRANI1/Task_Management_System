# Task Management System (Track A) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a full-stack task management system with JWT auth and personal task CRUD, backed by Express + Prisma + SQLite, fronted by Next.js App Router.

**Architecture:** Monorepo with two apps (`apps/api`, `apps/web`). The API is a stateless Express server using Prisma/SQLite. The web app is a Next.js client-rendered SPA that stores access tokens in memory and refresh tokens in HttpOnly cookies managed by the API.

**Tech Stack:** Node.js, TypeScript, Express, Prisma, SQLite, JWT, bcrypt, Zod, Next.js (App Router), React

---

## File Structure

### `apps/api`

```text
apps/api/
  package.json
  tsconfig.json
  prisma/
    schema.prisma
  src/
    index.ts                  # Express app bootstrap, listen
    app.ts                    # Express app factory (for testing)
    config.ts                 # env vars: PORT, JWT_SECRET, etc.
    middleware/
      auth.ts                 # JWT verification middleware
      validate.ts             # Zod validation middleware factory
      error-handler.ts        # Global error handler
    routes/
      auth.ts                 # auth router
      tasks.ts                # tasks router
    services/
      auth.service.ts         # register, login, refresh, logout logic
      task.service.ts          # CRUD + list with pagination/filter/search
    schemas/
      auth.schema.ts          # Zod schemas for auth endpoints
      task.schema.ts           # Zod schemas for task endpoints
    types.ts                  # shared types (AuthPayload, etc.)
    __tests__/
      auth.test.ts
      tasks.test.ts
```

### `apps/web`

```text
apps/web/
  package.json
  tsconfig.json
  next.config.ts
  src/
    app/
      layout.tsx              # root layout with NotificationProvider
      login/
        page.tsx
      register/
        page.tsx
      tasks/
        page.tsx
    lib/
      api-client.ts           # fetch wrapper with auto-refresh
      auth-context.tsx         # React context: accessToken, user, login, logout
    components/
      auth-form.tsx            # shared login/register form
      task-list.tsx            # task list with pagination
      task-form.tsx            # add/edit task modal/form
      task-item.tsx            # single task row
      search-filter-bar.tsx    # search input + status filter dropdown
      pagination.tsx           # page controls
      notification.tsx         # toast notification component + provider
```

---

## Task 1: Scaffold Monorepo and Install Dependencies

**Files:**
- Create: `package.json` (root)
- Create: `apps/api/package.json`
- Create: `apps/api/tsconfig.json`
- Create: `apps/web/package.json`
- Create: `apps/web/tsconfig.json`
- Create: `apps/web/next.config.ts`

- [ ] **Step 1: Create root `package.json`**

```json
{
  "name": "task-management-system",
  "private": true,
  "workspaces": ["apps/*"]
}
```

- [ ] **Step 2: Create `apps/api/package.json` and install dependencies**

```json
{
  "name": "api",
  "private": true,
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "db:migrate": "prisma migrate dev",
    "db:generate": "prisma generate",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

Run:
```bash
cd apps/api
npm install express cors cookie-parser bcrypt jsonwebtoken zod @prisma/client
npm install -D typescript tsx vitest supertest @types/express @types/cors @types/cookie-parser @types/bcrypt @types/jsonwebtoken @types/supertest prisma
```

- [ ] **Step 3: Create `apps/api/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "outDir": "dist",
    "rootDir": "src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
```

- [ ] **Step 4: Create `apps/web/package.json` and install dependencies**

```json
{
  "name": "web",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  }
}
```

Run:
```bash
cd apps/web
npm install next react react-dom
npm install -D typescript @types/react @types/react-dom
```

- [ ] **Step 5: Create `apps/web/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 6: Create `apps/web/next.config.ts`**

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://localhost:3001/api/:path*",
      },
    ];
  },
};

export default nextConfig;
```

This proxies `/api/*` requests from the web dev server to the API server so the browser sends cookies to the same origin.

- [ ] **Step 7: Install root dependencies and verify workspace**

Run:
```bash
npm install
```

Expected: `node_modules` appears at the root, both workspaces are linked.

- [ ] **Step 8: Commit**

```bash
./commit-redd-rani.sh "chore: scaffold monorepo with api and web workspaces"
```

---

## Task 2: Prisma Schema and Database Migration

**Files:**
- Create: `apps/api/prisma/schema.prisma`

- [ ] **Step 1: Create `apps/api/prisma/schema.prisma`**

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = "file:./dev.db"
}

model User {
  id           String         @id @default(cuid())
  email        String         @unique
  passwordHash String
  createdAt    DateTime       @default(now())
  updatedAt    DateTime       @updatedAt
  tasks        Task[]
  refreshTokens RefreshToken[]
}

model Task {
  id          String   @id @default(cuid())
  title       String
  description String?
  status      String   @default("PENDING")
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  userId      String
  user        User     @relation(fields: [userId], references: [id])
}

model RefreshToken {
  id        String    @id @default(cuid())
  tokenHash String
  expiresAt DateTime
  createdAt DateTime  @default(now())
  revokedAt DateTime?
  userId    String
  user      User      @relation(fields: [userId], references: [id])
}
```

- [ ] **Step 2: Run initial migration**

Run:
```bash
cd apps/api
npx prisma migrate dev --name init
```

Expected: `prisma/migrations/` directory created, `dev.db` created, Prisma Client generated.

- [ ] **Step 3: Verify Prisma Client generation**

Run:
```bash
cd apps/api
npx prisma generate
```

Expected: No errors.

- [ ] **Step 4: Add `dev.db` to `.gitignore`**

Create `apps/api/.gitignore`:
```text
dev.db
dev.db-journal
```

- [ ] **Step 5: Commit**

```bash
./commit-redd-rani.sh "feat: add prisma schema with User, Task, RefreshToken models"
```

---

## Task 3: API Config and Shared Types

**Files:**
- Create: `apps/api/src/config.ts`
- Create: `apps/api/src/types.ts`

- [ ] **Step 1: Create `apps/api/src/config.ts`**

```typescript
export const config = {
  port: parseInt(process.env.PORT || "3001", 10),
  jwtSecret: process.env.JWT_SECRET || "dev-secret-change-in-production",
  accessTokenExpiry: "15m",
  refreshTokenExpiry: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
};
```

- [ ] **Step 2: Create `apps/api/src/types.ts`**

```typescript
export interface AuthPayload {
  userId: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
```

- [ ] **Step 3: Commit**

```bash
./commit-redd-rani.sh "feat: add api config and shared types"
```

---

## Task 4: Validation Middleware and Zod Schemas

**Files:**
- Create: `apps/api/src/middleware/validate.ts`
- Create: `apps/api/src/schemas/auth.schema.ts`
- Create: `apps/api/src/schemas/task.schema.ts`

- [ ] **Step 1: Create `apps/api/src/middleware/validate.ts`**

```typescript
import { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodError } from "zod";

export function validate(schema: ZodSchema, source: "body" | "query" = "body") {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = schema.parse(req[source]);
      req[source] = data;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ message: error.errors[0].message });
        return;
      }
      next(error);
    }
  };
}
```

- [ ] **Step 2: Create `apps/api/src/schemas/auth.schema.ts`**

```typescript
import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
});
```

- [ ] **Step 3: Create `apps/api/src/schemas/task.schema.ts`**

```typescript
import { z } from "zod";

export const createTaskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().min(1, "Title is required").optional(),
  description: z.string().nullable().optional(),
  status: z.enum(["PENDING", "COMPLETED"]).optional(),
});

export const taskListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  status: z.enum(["PENDING", "COMPLETED"]).optional(),
  search: z.string().optional(),
});
```

- [ ] **Step 4: Commit**

```bash
./commit-redd-rani.sh "feat: add zod schemas and validation middleware"
```

---

## Task 5: Auth Middleware (JWT Verification)

**Files:**
- Create: `apps/api/src/middleware/auth.ts`

- [ ] **Step 1: Create `apps/api/src/middleware/auth.ts`**

```typescript
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { AuthPayload } from "../types.js";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, config.jwtSecret) as AuthPayload;
    req.userId = payload.userId;
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
}
```

- [ ] **Step 2: Commit**

```bash
./commit-redd-rani.sh "feat: add JWT auth middleware"
```

---

## Task 6: Global Error Handler

**Files:**
- Create: `apps/api/src/middleware/error-handler.ts`

- [ ] **Step 1: Create `apps/api/src/middleware/error-handler.ts`**

```typescript
import { Request, Response, NextFunction } from "express";

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
}
```

- [ ] **Step 2: Commit**

```bash
./commit-redd-rani.sh "feat: add global error handler middleware"
```

---

## Task 7: Auth Service

**Files:**
- Create: `apps/api/src/services/auth.service.ts`

- [ ] **Step 1: Create `apps/api/src/services/auth.service.ts`**

```typescript
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { config } from "../config.js";
import { AuthPayload } from "../types.js";

const prisma = new PrismaClient();

function generateAccessToken(userId: string): string {
  const payload: AuthPayload = { userId };
  return jwt.sign(payload, config.jwtSecret, { expiresIn: config.accessTokenExpiry });
}

async function generateRefreshToken(userId: string): Promise<string> {
  const token = crypto.randomBytes(40).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash,
      expiresAt: new Date(Date.now() + config.refreshTokenExpiry),
    },
  });

  return token;
}

export async function register(email: string, password: string) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError(400, "Email already registered");
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { email, passwordHash },
  });

  const accessToken = generateAccessToken(user.id);
  const refreshToken = await generateRefreshToken(user.id);
  return { accessToken, refreshToken };
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new AppError(401, "Invalid email or password");
  }

  const accessToken = generateAccessToken(user.id);
  const refreshToken = await generateRefreshToken(user.id);
  return { accessToken, refreshToken };
}

export async function refresh(token: string) {
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  const stored = await prisma.refreshToken.findFirst({
    where: {
      tokenHash,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
  });

  if (!stored) {
    throw new AppError(401, "Invalid or expired refresh token");
  }

  const accessToken = generateAccessToken(stored.userId);
  return { accessToken };
}

export async function logout(token: string) {
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  const stored = await prisma.refreshToken.findFirst({
    where: { tokenHash, revokedAt: null },
  });

  if (stored) {
    await prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });
  }
}

export class AppError extends Error {
  constructor(public statusCode: number, message: string) {
    super(message);
  }
}
```

- [ ] **Step 2: Commit**

```bash
./commit-redd-rani.sh "feat: add auth service with register, login, refresh, logout"
```

---

## Task 8: Auth Routes

**Files:**
- Create: `apps/api/src/routes/auth.ts`

- [ ] **Step 1: Create `apps/api/src/routes/auth.ts`**

```typescript
import { Router, Request, Response, NextFunction } from "express";
import { validate } from "../middleware/validate.js";
import { registerSchema, loginSchema } from "../schemas/auth.schema.js";
import * as authService from "../services/auth.service.js";
import { AppError } from "../services/auth.service.js";

const router = Router();

const REFRESH_COOKIE = "refresh_token";
const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: false, // set to true in production with HTTPS
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function handleError(error: unknown, res: Response, next: NextFunction) {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({ message: error.message });
    return;
  }
  next(error);
}

router.post("/register", validate(registerSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    const { accessToken, refreshToken } = await authService.register(email, password);
    res.cookie(REFRESH_COOKIE, refreshToken, COOKIE_OPTIONS);
    res.status(201).json({ accessToken });
  } catch (error) {
    handleError(error, res, next);
  }
});

router.post("/login", validate(loginSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    const { accessToken, refreshToken } = await authService.login(email, password);
    res.cookie(REFRESH_COOKIE, refreshToken, COOKIE_OPTIONS);
    res.status(200).json({ accessToken });
  } catch (error) {
    handleError(error, res, next);
  }
});

router.post("/refresh", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.cookies[REFRESH_COOKIE];
    if (!token) {
      res.status(401).json({ message: "No refresh token provided" });
      return;
    }
    const { accessToken } = await authService.refresh(token);
    res.status(200).json({ accessToken });
  } catch (error) {
    handleError(error, res, next);
  }
});

router.post("/logout", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.cookies[REFRESH_COOKIE];
    if (token) {
      await authService.logout(token);
    }
    res.clearCookie(REFRESH_COOKIE, { path: "/" });
    res.status(200).json({ message: "Logged out" });
  } catch (error) {
    handleError(error, res, next);
  }
});

export default router;
```

- [ ] **Step 2: Commit**

```bash
./commit-redd-rani.sh "feat: add auth routes (register, login, refresh, logout)"
```

---

## Task 9: Task Service

**Files:**
- Create: `apps/api/src/services/task.service.ts`

- [ ] **Step 1: Create `apps/api/src/services/task.service.ts`**

```typescript
import { PrismaClient } from "@prisma/client";
import { AppError } from "./auth.service.js";
import { PaginatedResponse } from "../types.js";

const prisma = new PrismaClient();

interface ListParams {
  userId: string;
  page: number;
  limit: number;
  status?: string;
  search?: string;
}

export async function list(params: ListParams): Promise<PaginatedResponse<any>> {
  const { userId, page, limit, status, search } = params;

  const where: any = { userId };
  if (status) where.status = status;
  if (search) where.title = { contains: search };

  const [items, total] = await Promise.all([
    prisma.task.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        description: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    prisma.task.count({ where }),
  ]);

  return {
    items,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getById(taskId: string, userId: string) {
  const task = await prisma.task.findFirst({
    where: { id: taskId, userId },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!task) {
    throw new AppError(404, "Task not found");
  }

  return task;
}

export async function create(userId: string, data: { title: string; description?: string }) {
  return prisma.task.create({
    data: {
      userId,
      title: data.title,
      description: data.description,
    },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function update(
  taskId: string,
  userId: string,
  data: { title?: string; description?: string | null; status?: string }
) {
  const task = await prisma.task.findFirst({ where: { id: taskId, userId } });
  if (!task) {
    throw new AppError(404, "Task not found");
  }

  return prisma.task.update({
    where: { id: taskId },
    data,
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function remove(taskId: string, userId: string) {
  const task = await prisma.task.findFirst({ where: { id: taskId, userId } });
  if (!task) {
    throw new AppError(404, "Task not found");
  }

  await prisma.task.delete({ where: { id: taskId } });
}

export async function toggle(taskId: string, userId: string) {
  const task = await prisma.task.findFirst({ where: { id: taskId, userId } });
  if (!task) {
    throw new AppError(404, "Task not found");
  }

  const newStatus = task.status === "PENDING" ? "COMPLETED" : "PENDING";

  return prisma.task.update({
    where: { id: taskId },
    data: { status: newStatus },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}
```

- [ ] **Step 2: Commit**

```bash
./commit-redd-rani.sh "feat: add task service with CRUD, list, and toggle"
```

---

## Task 10: Task Routes

**Files:**
- Create: `apps/api/src/routes/tasks.ts`

- [ ] **Step 1: Create `apps/api/src/routes/tasks.ts`**

```typescript
import { Router, Request, Response, NextFunction } from "express";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createTaskSchema, updateTaskSchema, taskListQuerySchema } from "../schemas/task.schema.js";
import * as taskService from "../services/task.service.js";
import { AppError } from "../services/auth.service.js";

const router = Router();

function handleError(error: unknown, res: Response, next: NextFunction) {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({ message: error.message });
    return;
  }
  next(error);
}

router.use(authenticate);

router.get("/", validate(taskListQuerySchema, "query"), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page, limit, status, search } = req.query as any;
    const result = await taskService.list({
      userId: req.userId!,
      page,
      limit,
      status,
      search,
    });
    res.json(result);
  } catch (error) {
    handleError(error, res, next);
  }
});

router.post("/", validate(createTaskSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const task = await taskService.create(req.userId!, req.body);
    res.status(201).json(task);
  } catch (error) {
    handleError(error, res, next);
  }
});

router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const task = await taskService.getById(req.params.id, req.userId!);
    res.json(task);
  } catch (error) {
    handleError(error, res, next);
  }
});

router.patch("/:id", validate(updateTaskSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const task = await taskService.update(req.params.id, req.userId!, req.body);
    res.json(task);
  } catch (error) {
    handleError(error, res, next);
  }
});

router.delete("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    await taskService.remove(req.params.id, req.userId!);
    res.status(200).json({ message: "Task deleted" });
  } catch (error) {
    handleError(error, res, next);
  }
});

router.patch("/:id/toggle", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const task = await taskService.toggle(req.params.id, req.userId!);
    res.json(task);
  } catch (error) {
    handleError(error, res, next);
  }
});

export default router;
```

- [ ] **Step 2: Commit**

```bash
./commit-redd-rani.sh "feat: add task routes with CRUD, list, and toggle"
```

---

## Task 11: Express App Factory and Server Entry

**Files:**
- Create: `apps/api/src/app.ts`
- Create: `apps/api/src/index.ts`

- [ ] **Step 1: Create `apps/api/src/app.ts`**

```typescript
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRouter from "./routes/auth.js";
import tasksRouter from "./routes/tasks.js";
import { errorHandler } from "./middleware/error-handler.js";

export function createApp() {
  const app = express();

  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json());
  app.use(cookieParser());

  app.use("/api/auth", authRouter);
  app.use("/api/tasks", tasksRouter);

  app.use(errorHandler);

  return app;
}
```

- [ ] **Step 2: Create `apps/api/src/index.ts`**

```typescript
import { createApp } from "./app.js";
import { config } from "./config.js";

const app = createApp();

app.listen(config.port, () => {
  console.log(`API server running on http://localhost:${config.port}`);
});
```

- [ ] **Step 3: Start the API server and verify it responds**

Run:
```bash
cd apps/api
npx tsx src/index.ts &
sleep 2
curl -s http://localhost:3001/api/auth/login | head
kill %1
```

Expected: A JSON error response (validation error or similar) confirming the server is running.

- [ ] **Step 4: Commit**

```bash
./commit-redd-rani.sh "feat: add express app factory and server entry point"
```

---

## Task 12: Backend API Tests

**Files:**
- Create: `apps/api/vitest.config.ts`
- Create: `apps/api/src/__tests__/auth.test.ts`
- Create: `apps/api/src/__tests__/tasks.test.ts`

- [ ] **Step 1: Create `apps/api/vitest.config.ts`**

```typescript
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
  },
});
```

- [ ] **Step 2: Write auth tests in `apps/api/src/__tests__/auth.test.ts`**

```typescript
import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import { createApp } from "../app.js";

const app = createApp();

describe("Auth API", () => {
  const testEmail = `test-${Date.now()}@example.com`;
  const testPassword = "password123";

  describe("POST /api/auth/register", () => {
    it("registers a new user and returns access token", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ email: testEmail, password: testPassword });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty("accessToken");
      expect(res.headers["set-cookie"]).toBeDefined();
    });

    it("rejects duplicate email", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ email: testEmail, password: testPassword });

      expect(res.status).toBe(400);
      expect(res.body.message).toBe("Email already registered");
    });

    it("rejects invalid email", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ email: "not-an-email", password: testPassword });

      expect(res.status).toBe(400);
    });

    it("rejects empty password", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ email: "new@example.com", password: "" });

      expect(res.status).toBe(400);
    });
  });

  describe("POST /api/auth/login", () => {
    it("logs in with valid credentials", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: testEmail, password: testPassword });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("accessToken");
    });

    it("rejects wrong password", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: testEmail, password: "wrong" });

      expect(res.status).toBe(401);
    });

    it("rejects non-existent user", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "nobody@example.com", password: testPassword });

      expect(res.status).toBe(401);
    });
  });

  describe("POST /api/auth/refresh", () => {
    it("returns a new access token with valid refresh cookie", async () => {
      const loginRes = await request(app)
        .post("/api/auth/login")
        .send({ email: testEmail, password: testPassword });

      const cookies = loginRes.headers["set-cookie"];

      const res = await request(app)
        .post("/api/auth/refresh")
        .set("Cookie", cookies);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("accessToken");
    });

    it("rejects when no refresh cookie", async () => {
      const res = await request(app).post("/api/auth/refresh");
      expect(res.status).toBe(401);
    });
  });

  describe("POST /api/auth/logout", () => {
    it("clears the refresh cookie", async () => {
      const loginRes = await request(app)
        .post("/api/auth/login")
        .send({ email: testEmail, password: testPassword });

      const cookies = loginRes.headers["set-cookie"];

      const res = await request(app)
        .post("/api/auth/logout")
        .set("Cookie", cookies);

      expect(res.status).toBe(200);
    });
  });
});
```

- [ ] **Step 3: Write task tests in `apps/api/src/__tests__/tasks.test.ts`**

```typescript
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
      // Create a task as the first user
      const createRes = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${accessToken}`)
        .send({ title: "Private task" });
      const privateTaskId = createRes.body.id;

      // Register a second user
      const otherRes = await request(app)
        .post("/api/auth/register")
        .send({ email: `other-${Date.now()}@example.com`, password: "password123" });
      const otherToken = otherRes.body.accessToken;

      // Second user tries to access first user's task
      const res = await request(app)
        .get(`/api/tasks/${privateTaskId}`)
        .set("Authorization", `Bearer ${otherToken}`);

      expect(res.status).toBe(404);
    });
  });
});
```

- [ ] **Step 4: Run tests to verify they pass**

Run:
```bash
cd apps/api
npx vitest run
```

Expected: All tests pass.

- [ ] **Step 5: Commit**

```bash
./commit-redd-rani.sh "test: add auth and task API integration tests"
```

---

## Task 13: Frontend Auth Context and API Client

**Files:**
- Create: `apps/web/src/lib/auth-context.tsx`
- Create: `apps/web/src/lib/api-client.ts`

- [ ] **Step 1: Create `apps/web/src/lib/api-client.ts`**

```typescript
let accessToken: string | null = null;
let onAuthFailure: (() => void) | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

export function setOnAuthFailure(callback: () => void) {
  onAuthFailure = callback;
}

async function refreshAccessToken(): Promise<boolean> {
  try {
    const res = await fetch("/api/auth/refresh", {
      method: "POST",
      credentials: "include",
    });
    if (!res.ok) return false;
    const data = await res.json();
    accessToken = data.accessToken;
    return true;
  } catch {
    return false;
  }
}

export async function apiClient(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (accessToken) {
    headers["Authorization"] = `Bearer ${accessToken}`;
  }

  let res = await fetch(url, {
    ...options,
    headers,
    credentials: "include",
  });

  if (res.status === 401 && accessToken) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      headers["Authorization"] = `Bearer ${accessToken}`;
      res = await fetch(url, {
        ...options,
        headers,
        credentials: "include",
      });
    } else {
      accessToken = null;
      onAuthFailure?.();
    }
  }

  return res;
}
```

- [ ] **Step 2: Create `apps/web/src/lib/auth-context.tsx`**

```tsx
"use client";

import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import { setAccessToken, getAccessToken, setOnAuthFailure } from "./api-client";

interface AuthContextType {
  isAuthenticated: boolean;
  login: (accessToken: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const login = useCallback((token: string) => {
    setAccessToken(token);
    setIsAuthenticated(true);
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // ignore
    }
    setAccessToken(null);
    setIsAuthenticated(false);
  }, []);

  useEffect(() => {
    setOnAuthFailure(() => {
      setAccessToken(null);
      setIsAuthenticated(false);
    });

    // Try to refresh on mount in case a valid refresh cookie exists
    fetch("/api/auth/refresh", { method: "POST", credentials: "include" })
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error("No session");
      })
      .then((data) => {
        setAccessToken(data.accessToken);
        setIsAuthenticated(true);
      })
      .catch(() => {
        // No valid session, stay logged out
      });
  }, []);

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
```

- [ ] **Step 3: Commit**

```bash
./commit-redd-rani.sh "feat: add frontend auth context and api client with auto-refresh"
```

---

## Task 14: Notification Component

**Files:**
- Create: `apps/web/src/components/notification.tsx`

- [ ] **Step 1: Create `apps/web/src/components/notification.tsx`**

```tsx
"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";

interface Notification {
  id: number;
  message: string;
}

interface NotificationContextType {
  notify: (message: string) => void;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

let nextId = 0;

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const notify = useCallback((message: string) => {
    const id = nextId++;
    setNotifications((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 3000);
  }, []);

  return (
    <NotificationContext.Provider value={{ notify }}>
      {children}
      <div style={{
        position: "fixed",
        bottom: 20,
        right: 20,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        zIndex: 1000,
      }}>
        {notifications.map((n) => (
          <div
            key={n.id}
            style={{
              background: "#22c55e",
              color: "white",
              padding: "12px 20px",
              borderRadius: 8,
              boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
              fontSize: 14,
            }}
          >
            {n.message}
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotification must be used within NotificationProvider");
  return ctx;
}
```

- [ ] **Step 2: Commit**

```bash
./commit-redd-rani.sh "feat: add toast notification component"
```

---

## Task 15: Root Layout

**Files:**
- Create: `apps/web/src/app/layout.tsx`
- Create: `apps/web/src/app/globals.css`

- [ ] **Step 1: Create `apps/web/src/app/globals.css`**

```css
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background: #f5f5f5;
  color: #111;
}

a {
  color: #2563eb;
  text-decoration: none;
}

a:hover {
  text-decoration: underline;
}
```

- [ ] **Step 2: Create `apps/web/src/app/layout.tsx`**

```tsx
import { AuthProvider } from "@/lib/auth-context";
import { NotificationProvider } from "@/components/notification";
import "./globals.css";

export const metadata = {
  title: "Task Manager",
  description: "Task Management System",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <NotificationProvider>
            {children}
          </NotificationProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
```

- [ ] **Step 3: Commit**

```bash
./commit-redd-rani.sh "feat: add root layout with auth and notification providers"
```

---

## Task 16: Auth Form Component and Auth Pages

**Files:**
- Create: `apps/web/src/components/auth-form.tsx`
- Create: `apps/web/src/app/login/page.tsx`
- Create: `apps/web/src/app/register/page.tsx`
- Create: `apps/web/src/app/page.tsx`

- [ ] **Step 1: Create `apps/web/src/components/auth-form.tsx`**

```tsx
"use client";

import { useState, FormEvent } from "react";

interface AuthFormProps {
  mode: "login" | "register";
  onSubmit: (email: string, password: string) => Promise<void>;
}

export default function AuthForm({ mode, onSubmit }: AuthFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await onSubmit(email, password);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: "80px auto", padding: 24 }}>
      <h1 style={{ marginBottom: 24, fontSize: 24 }}>
        {mode === "login" ? "Sign In" : "Create Account"}
      </h1>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ padding: 12, borderRadius: 6, border: "1px solid #ccc", fontSize: 16 }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ padding: 12, borderRadius: 6, border: "1px solid #ccc", fontSize: 16 }}
        />
        {error && (
          <div style={{ color: "#dc2626", fontSize: 14 }}>{error}</div>
        )}
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: 12,
            borderRadius: 6,
            border: "none",
            background: "#2563eb",
            color: "white",
            fontSize: 16,
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "..." : mode === "login" ? "Sign In" : "Create Account"}
        </button>
      </form>
      <p style={{ marginTop: 16, fontSize: 14, textAlign: "center" }}>
        {mode === "login" ? (
          <>Don&apos;t have an account? <a href="/register">Register</a></>
        ) : (
          <>Already have an account? <a href="/login">Sign In</a></>
        )}
      </p>
    </div>
  );
}
```

- [ ] **Step 2: Create `apps/web/src/app/login/page.tsx`**

```tsx
"use client";

import { useRouter } from "next/navigation";
import AuthForm from "@/components/auth-form";
import { useAuth } from "@/lib/auth-context";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  async function handleLogin(email: string, password: string) {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message);

    login(data.accessToken);
    router.push("/tasks");
  }

  return <AuthForm mode="login" onSubmit={handleLogin} />;
}
```

- [ ] **Step 3: Create `apps/web/src/app/register/page.tsx`**

```tsx
"use client";

import { useRouter } from "next/navigation";
import AuthForm from "@/components/auth-form";
import { useAuth } from "@/lib/auth-context";

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();

  async function handleRegister(email: string, password: string) {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message);

    login(data.accessToken);
    router.push("/tasks");
  }

  return <AuthForm mode="register" onSubmit={handleRegister} />;
}
```

- [ ] **Step 4: Create `apps/web/src/app/page.tsx`**

```tsx
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    router.replace(isAuthenticated ? "/tasks" : "/login");
  }, [isAuthenticated, router]);

  return null;
}
```

- [ ] **Step 5: Commit**

```bash
./commit-redd-rani.sh "feat: add auth form component, login, register, and home pages"
```

---

## Task 17: Task Dashboard Components

**Files:**
- Create: `apps/web/src/components/search-filter-bar.tsx`
- Create: `apps/web/src/components/pagination.tsx`
- Create: `apps/web/src/components/task-item.tsx`
- Create: `apps/web/src/components/task-form.tsx`
- Create: `apps/web/src/components/task-list.tsx`

- [ ] **Step 1: Create `apps/web/src/components/search-filter-bar.tsx`**

```tsx
"use client";

interface Props {
  search: string;
  onSearchChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
}

export default function SearchFilterBar({ search, onSearchChange, status, onStatusChange }: Props) {
  return (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
      <input
        type="text"
        placeholder="Search by title..."
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        style={{ flex: 1, minWidth: 200, padding: 10, borderRadius: 6, border: "1px solid #ccc", fontSize: 14 }}
      />
      <select
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
        style={{ padding: 10, borderRadius: 6, border: "1px solid #ccc", fontSize: 14 }}
      >
        <option value="">All Status</option>
        <option value="PENDING">Pending</option>
        <option value="COMPLETED">Completed</option>
      </select>
    </div>
  );
}
```

- [ ] **Step 2: Create `apps/web/src/components/pagination.tsx`**

```tsx
"use client";

interface Props {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ page, totalPages, onPageChange }: Props) {
  if (totalPages <= 1) return null;

  return (
    <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 16 }}>
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        style={{
          padding: "8px 16px",
          borderRadius: 6,
          border: "1px solid #ccc",
          background: page <= 1 ? "#eee" : "white",
          cursor: page <= 1 ? "not-allowed" : "pointer",
        }}
      >
        Previous
      </button>
      <span style={{ padding: "8px 12px", fontSize: 14 }}>
        Page {page} of {totalPages}
      </span>
      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        style={{
          padding: "8px 16px",
          borderRadius: 6,
          border: "1px solid #ccc",
          background: page >= totalPages ? "#eee" : "white",
          cursor: page >= totalPages ? "not-allowed" : "pointer",
        }}
      >
        Next
      </button>
    </div>
  );
}
```

- [ ] **Step 3: Create `apps/web/src/components/task-item.tsx`**

```tsx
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
```

- [ ] **Step 4: Create `apps/web/src/components/task-form.tsx`**

```tsx
"use client";

import { useState, FormEvent, useEffect } from "react";

interface Task {
  id: string;
  title: string;
  description: string | null;
  status: string;
}

interface Props {
  task?: Task | null;
  onSubmit: (data: { title: string; description?: string }) => Promise<void>;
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
      await onSubmit({ title: title.trim(), description: description.trim() || undefined });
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
```

- [ ] **Step 5: Create `apps/web/src/components/task-list.tsx`**

This is a wrapper component that composes the other components. It will be used inside the tasks page.

```tsx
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

  // Reset to page 1 when filters change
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
```

- [ ] **Step 6: Commit**

```bash
./commit-redd-rani.sh "feat: add task dashboard components (list, item, form, search, pagination)"
```

---

## Task 18: Tasks Page

**Files:**
- Create: `apps/web/src/app/tasks/page.tsx`

- [ ] **Step 1: Create `apps/web/src/app/tasks/page.tsx`**

```tsx
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import TaskList from "@/components/task-list";

export default function TasksPage() {
  const { isAuthenticated, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) return null;

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 600 }}>My Tasks</h1>
        <button
          onClick={logout}
          style={{
            padding: "8px 16px",
            borderRadius: 6,
            border: "1px solid #ccc",
            background: "white",
            cursor: "pointer",
            fontSize: 14,
          }}
        >
          Sign Out
        </button>
      </div>
      <TaskList />
    </div>
  );
}
```

- [ ] **Step 2: Start both servers and manually verify**

Run the API:
```bash
cd apps/api
npx tsx src/index.ts
```

Run the web app (in another terminal):
```bash
cd apps/web
npm run dev
```

Open `http://localhost:3000`. Verify:
- Redirect to `/login`
- Register a user → redirect to `/tasks`
- Create, edit, toggle, delete tasks
- Search and filter work
- Pagination works when >10 tasks
- Layout is responsive (resize browser)
- Toast notifications appear

- [ ] **Step 3: Commit**

```bash
./commit-redd-rani.sh "feat: add tasks page with auth guard"
```

---

## Task 19: README

**Files:**
- Create: `README.md`

- [ ] **Step 1: Create `README.md`**

```markdown
# Task Management System

A full-stack task management application built with Express, Prisma, SQLite, and Next.js.

## Prerequisites

- Node.js 18+
- npm 9+

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Set up the database

```bash
cd apps/api
npx prisma migrate dev --name init
cd ../..
```

### 3. Start the API server

```bash
cd apps/api
npm run dev
```

The API runs on `http://localhost:3001`.

### 4. Start the web app

In a new terminal:

```bash
cd apps/web
npm run dev
```

The web app runs on `http://localhost:3000`.

## Testing

### API tests

```bash
cd apps/api
npm test
```

## Project Structure

```text
apps/
  api/          # Express + Prisma backend
  web/          # Next.js frontend
docs/           # Design specs and plans
```

## API Endpoints

### Auth

| Method | Path              | Description         |
|--------|-------------------|---------------------|
| POST   | /api/auth/register | Register a new user |
| POST   | /api/auth/login    | Login               |
| POST   | /api/auth/refresh  | Refresh access token|
| POST   | /api/auth/logout   | Logout              |

### Tasks (requires authentication)

| Method | Path                   | Description          |
|--------|------------------------|----------------------|
| GET    | /api/tasks             | List tasks (paginated, filterable, searchable) |
| POST   | /api/tasks             | Create a task        |
| GET    | /api/tasks/:id         | Get a task           |
| PATCH  | /api/tasks/:id         | Update a task        |
| DELETE | /api/tasks/:id         | Delete a task        |
| PATCH  | /api/tasks/:id/toggle  | Toggle task status   |
```

- [ ] **Step 2: Commit**

```bash
./commit-redd-rani.sh "docs: add README with setup and usage instructions"
```

---

## Self-Review

### 1. Spec Coverage

| Spec Requirement | Task |
|---|---|
| Register, login, refresh, logout endpoints | Tasks 7–8 |
| JWT access + refresh token strategy | Tasks 5, 7–8 |
| bcrypt password hashing | Task 7 |
| Task CRUD + toggle | Tasks 9–10 |
| Pagination, filter by status, search by title | Tasks 4, 9–10 |
| Zod validation | Task 4 |
| Standard HTTP error codes | Tasks 6–10 |
| Prisma + SQLite | Task 2 |
| Next.js App Router | Tasks 15–18 |
| Login / register pages | Task 16 |
| Access token in memory, refresh in HttpOnly cookie | Tasks 8, 13 |
| Auto-refresh on 401 | Task 13 |
| Task dashboard with CRUD, search, filter, pagination | Tasks 17–18 |
| Responsive layout | Tasks 17 (inline styles with flex-wrap) |
| Success notifications | Task 14 |
| Cross-user isolation | Task 12 (test) |
| README with setup + test commands | Task 19 |

All spec sections covered. ✅

### 2. Placeholder Scan

No TBD, TODO, "implement later", or "similar to Task N" found. All code blocks are complete. ✅

### 3. Type Consistency

- `AuthPayload` defined in Task 3, used in Tasks 5, 7. ✅
- `PaginatedResponse` defined in Task 3, used in Task 9. ✅
- `AppError` defined in Task 7, used in Tasks 8–10. ✅
- `Task` interface shape is consistent across frontend components. ✅
- `apiClient` signature consistent between Task 13 and Task 17. ✅
