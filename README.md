# Task Management System

A full-stack task management application built for Track A of the assessment. The backend uses Express, Prisma, SQLite, JWT, and Zod. The frontend uses Next.js App Router with a small client-side auth layer and task dashboard.

## Prerequisites

- Node.js 18+
- npm 9+

## Install

```bash
npm install
```

## Database Setup

```bash
cd apps/api
npx prisma migrate dev
npm run seed:demo
cd ../..
```

This creates the SQLite database at [`apps/api/prisma/dev.db`](/Users/salauddin/Projects/learning/assigments/earn/apps/api/prisma/dev.db).

The demo seed is safe to rerun. It creates or updates the fixed demo account:

- email: `demo@example.com`
- password: `demo12345`

## Run The Apps

Start the API server:

```bash
cd apps/api
npm run dev
```

The API runs on `http://localhost:3001`.

In another terminal, start the web app:

```bash
cd apps/web
npm run dev
```

The web app runs on `http://localhost:3000`.

## Demo Credentials

- email: `demo@example.com`
- password: `demo12345`

## Available Features

- User registration, login, refresh, and logout
- Authenticated personal task CRUD
- Task status toggle between `PENDING` and `COMPLETED`
- Search by title
- Filter by status
- Pagination
- Responsive task dashboard UI

## Run Tests

Backend integration tests:

```bash
cd apps/api
npm test
```

Frontend tests:

```bash
cd apps/web
npm test
```

Frontend production build:

```bash
cd apps/web
npm run build
```

## Project Structure

```text
apps/
  api/   Express + Prisma + SQLite API
  web/   Next.js frontend
```
