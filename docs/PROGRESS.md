# Task Management System — Progress Report

**Date:** 2026-04-05
**Track:** A — Backend API + Web Frontend

---

## Overall Progress

| Phase | Status | Tasks |
|-------|--------|-------|
| Backend API | ✅ Complete | Tasks 1–12 |
| Frontend Web | ⬜ Not started | Tasks 13–19 |

**Completion: 12 / 19 tasks (63%)**

---

## Completed Tasks

### Task 1: Scaffold Monorepo ✅
- Root `package.json` with npm workspaces (`apps/*`)
- `apps/api` — Express, Prisma, Zod, JWT, bcrypt, vitest, supertest
- `apps/web` — Next.js, React, TypeScript
- Next.js rewrites proxy `/api/*` → `http://localhost:3001/api/*`

### Task 2: Prisma Schema & Migration ✅
- SQLite database with three models: `User`, `Task`, `RefreshToken`
- Initial migration applied and committed

### Task 3: API Config & Shared Types ✅
- `config.ts` — port, JWT secret, token expiry settings
- `types.ts` — `AuthPayload`, `PaginatedResponse<T>`

### Task 4: Zod Schemas & Validation Middleware ✅
- `validate.ts` — generic middleware factory for body/query validation
- `auth.schema.ts` — register and login schemas (email + password)
- `task.schema.ts` — create, update, and list query schemas with coerced pagination defaults

### Task 5: JWT Auth Middleware ✅
- `auth.ts` — extracts and verifies Bearer token, sets `req.userId`

### Task 6: Global Error Handler ✅
- `error-handler.ts` — catches unhandled errors, returns 500

### Task 7: Auth Service ✅
- `register` — hash password, create user, issue tokens
- `login` — verify credentials, issue tokens
- `refresh` — validate hashed refresh token, issue new access token
- `logout` — revoke refresh token
- Refresh tokens stored as SHA-256 hashes in the database

### Task 8: Auth Routes ✅
- `POST /api/auth/register` → 201 + access token + httpOnly refresh cookie
- `POST /api/auth/login` → 200 + access token + httpOnly refresh cookie
- `POST /api/auth/refresh` → 200 + new access token
- `POST /api/auth/logout` → 200 + clears cookie + revokes token

### Task 9: Task Service ✅
- `list` — paginated, filterable by status, searchable by title
- `getById` — scoped by userId
- `create` — with title and optional description
- `update` — partial update (title, description, status)
- `remove` — delete with ownership check
- `toggle` — swap PENDING ↔ COMPLETED

### Task 10: Task Routes ✅
- `GET /api/tasks` — paginated list with query params
- `POST /api/tasks` → 201
- `GET /api/tasks/:id`
- `PATCH /api/tasks/:id`
- `DELETE /api/tasks/:id`
- `PATCH /api/tasks/:id/toggle`
- All routes require Bearer authentication

### Task 11: Express App Factory & Entry Point ✅
- `app.ts` — `createApp()` factory (used by both server and tests)
- `index.ts` — starts server on port 3001

### Task 12: Backend API Tests ✅
- **24 tests passing** across 2 test files
- Auth tests: register, duplicate email, invalid email, empty password, login, wrong password, non-existent user, refresh, no cookie, logout
- Task tests: create, empty title, unauthenticated, list, filter by status, search by title, get by id, 404, update, toggle twice, delete, 404 after delete, cross-user isolation

---

## Test Results

```
 ✓ src/__tests__/tasks.test.ts (14 tests) 136ms
 ✓ src/__tests__/auth.test.ts  (10 tests) 279ms

 Test Files  2 passed (2)
      Tests  24 passed (24)
```

---

## Commit History

| Commit | Message |
|--------|---------|
| `f178621` | init |
| `c57fdea` | docs: add Track A implementation plan |
| `5db9bd4` | chore: scaffold monorepo with api and web workspaces |
| `d94325a` | feat: add prisma schema with User, Task, RefreshToken models |
| `1de390e` | feat: add api config and shared types |
| `a18250a` | fix: add typeRoots to api tsconfig for hoisted node types |
| `b77fb20` | feat: add zod schemas and validation middleware |
| `f282ec3` | feat: add auth service with register, login, refresh, logout |
| `2629685` | feat: add task service with CRUD, list, and toggle |
| `a691b7d` | feat: add task routes with CRUD, list, and toggle |
| `f7afba0` | feat: add express app factory and server entry point |
| `69f7da3` | fix: cast req.params.id to string for Express 5 types |
| `3db7c51` | test: add auth and task API integration tests |

---

## Remaining Work

| Task | Description |
|------|-------------|
| 13 | Frontend auth context & API client with auto-refresh |
| 14 | Toast notification component |
| 15 | Root layout with providers |
| 16 | Auth form component, login/register/home pages |
| 17 | Task dashboard components (list, item, form, search, pagination) |
| 18 | Tasks page with auth guard |
| 19 | README with setup instructions |

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Node.js, TypeScript, Express, Prisma, SQLite |
| Auth | JWT (access) + hashed refresh tokens in DB, bcrypt |
| Validation | Zod v4 |
| Testing | Vitest + Supertest |
| Frontend | Next.js (App Router), React, TypeScript |
