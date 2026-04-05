# Task Management System Track A Design

**Date:** 2026-04-05
**Assessment Source:** `Task Management System Software Engineering Assessment (2).pdf`
**Track:** `Track A` - Backend API + Web Frontend
**Scope Rule:** Implement only what is explicitly required in the PDF. Do not add extra product features.

## Goal

Build a complete task management system with:

- secure user registration, login, token refresh, and logout
- personal task CRUD for authenticated users only
- pagination, filtering by status, and searching by title on the task list
- a responsive `Next.js` web app for authentication and task management

## Recommended Stack

### Backend

- `Node.js`
- `TypeScript`
- `Express`
- `Prisma`
- `SQLite`
- `JWT`
- `bcrypt`
- `Zod` for request validation

### Frontend

- `Next.js` with App Router
- `TypeScript`
- `React`
- simple client state and form handling
- simple success notifications

## Repository Layout

Use a single repository with two applications:

```text
apps/
  api/
  web/
docs/
  superpowers/
    specs/
    plans/
```

This keeps the backend and frontend separate while staying simple for an assessment submission.

## System Architecture

### Backend Responsibilities

The API is responsible for:

- registering users
- authenticating users
- issuing short-lived access tokens
- issuing long-lived refresh tokens
- invalidating refresh tokens on logout
- enforcing authorization on task operations
- validating all request input
- returning standard HTTP error codes and clear JSON error messages

### Frontend Responsibilities

The web app is responsible for:

- rendering login and registration pages
- storing the access token in memory
- sending the refresh token through an `HttpOnly` cookie
- automatically refreshing the access token when it expires
- rendering the task dashboard
- supporting task create, edit, delete, and status toggle flows
- supporting search, filter, and pagination
- showing responsive layouts and simple success notifications

## Data Model

### User

- `id`
- `email` unique
- `passwordHash`
- `createdAt`
- `updatedAt`

### Task

- `id`
- `userId`
- `title`
- `description` nullable
- `status` enum: `PENDING | COMPLETED`
- `createdAt`
- `updatedAt`

### RefreshToken

- `id`
- `userId`
- `tokenHash`
- `expiresAt`
- `createdAt`
- `revokedAt` nullable

Store refresh tokens in a single-purpose table so logout can invalidate them cleanly.

## Authentication Design

### Register

- endpoint: `POST /auth/register`
- validate email and password
- hash password with `bcrypt`
- create the user
- return access token and set refresh token cookie

### Login

- endpoint: `POST /auth/login`
- verify credentials
- return access token and set refresh token cookie

### Refresh

- endpoint: `POST /auth/refresh`
- read refresh token from cookie
- validate token and expiry
- return a new access token

### Logout

- endpoint: `POST /auth/logout`
- revoke the stored refresh token
- clear the refresh token cookie

### Access Token Strategy

- short-lived JWT
- included by the frontend in the `Authorization: Bearer <token>` header
- required for all task endpoints

### Refresh Token Strategy

- long-lived token
- stored in a secure `HttpOnly` cookie
- revoked on logout

## Task API Design

### Required Endpoints

- `GET /tasks`
- `POST /tasks`
- `GET /tasks/:id`
- `PATCH /tasks/:id`
- `DELETE /tasks/:id`
- `PATCH /tasks/:id/toggle`

### Task Ownership

Every task query must be scoped by the authenticated user's `userId`. A user must never be able to read or modify another user's tasks.

### List Endpoint Behavior

`GET /tasks` must support:

- pagination via `page` and `limit`
- filtering via `status`
- searching via `search` against task title

Suggested response shape:

```json
{
  "items": [
    {
      "id": "task_id",
      "title": "Buy groceries",
      "description": "Milk and eggs",
      "status": "PENDING",
      "createdAt": "2026-04-05T12:00:00.000Z",
      "updatedAt": "2026-04-05T12:00:00.000Z"
    }
  ],
  "page": 1,
  "limit": 10,
  "total": 1,
  "totalPages": 1
}
```

## Validation And Error Handling

### Validation Rules

- reject invalid email format
- require non-empty passwords
- require non-empty task titles
- reject unsupported status values
- validate pagination query parameters

### HTTP Status Codes

- `200` for successful reads and updates
- `201` for successful creation
- `400` for invalid input
- `401` for missing or invalid authentication
- `404` for missing task resources within the user's scope

### Error Response Shape

Use a consistent JSON format:

```json
{
  "message": "Task not found"
}
```

## Frontend Design

### Routes

- `/login`
- `/register`
- `/tasks`

### Auth UX

- unauthenticated users are redirected to `/login`
- login and registration forms submit to backend auth endpoints
- failed submissions show inline form errors

### Task Dashboard UX

The dashboard contains:

- task list
- search input
- status filter
- pagination controls
- add task form or modal
- edit task form or modal
- delete action with confirmation
- toggle status action

### Responsive Behavior

The layout must work on:

- mobile widths with stacked controls
- desktop widths with denser list and filter layout

### Notifications

Show simple success notifications for:

- task created
- task updated
- task deleted
- task status toggled

## Frontend Token Handling

The frontend should use this flow:

1. login or register and receive access token
2. keep the access token in client memory
3. rely on browser-managed refresh cookie for token refresh
4. if a protected request fails due to expired access token, call `/auth/refresh`
5. retry the original request once after refresh succeeds
6. if refresh fails, clear local auth state and redirect to `/login`

This approach keeps the longer-lived token out of JavaScript-readable storage.

## Verification Strategy

Use lightweight verification focused on required behavior:

- auth endpoints work end to end
- protected task routes reject unauthenticated access
- task CRUD works for the logged-in user only
- search, filter, and pagination behave correctly
- web auth screens and task dashboard work on desktop and mobile widths

## Delivery Requirements

The finished repository should include:

- a working backend in `apps/api`
- a working frontend in `apps/web`
- Prisma schema and migration files
- setup instructions in `README.md`
- test commands in `README.md`

## Repository Workflow Notes

- local commits must use `./commit-redd-rani.sh "<message>"`
- `AGENTS.md` is a local instruction file and must not be committed
- build only what the PDF requires

## Scope Guardrails

Do not add:

- task categories
- due dates
- password reset
- email verification
- user profiles
- drag-and-drop task boards
- role-based access control

These are outside the assessment requirements.

## Implementation Order

1. scaffold repository and workspace structure
2. implement database schema and backend auth
3. implement backend task endpoints
4. add backend tests
5. implement frontend authentication pages and auth client flow
6. implement task dashboard with CRUD, search, filter, and pagination
7. add frontend tests
8. document setup and usage in `README.md`
