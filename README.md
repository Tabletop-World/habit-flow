# Rhythm

Rhythm is a habit and task planner built with React, TypeScript, and Vite. Its Express API uses Prisma and SQLite to store account-scoped habits and tasks.

## Tech Stack

Frontend: React, TypeScript, Vite

Backend: Node.js, Express, Prisma, SQLite, Zod, JWT

## Features

- Register and sign in with email and password.
- Create, edit, complete, and delete habits and tasks.
- Keep habit check-ins and tasks isolated to the signed-in account.
- Export and import a JSON backup from Settings.
- Choose the week start day and light or dark appearance.
- Use responsive desktop and mobile layouts.

## Requirements

- Node.js 20 or newer
- npm

## Install and configure

From the project root, install both frontend and backend dependencies:

```bash
npm install
npm --prefix server install
```

Create the backend environment file and initialize SQLite and Prisma:

```bash
cd server
cp .env.example .env
npx prisma generate
npx prisma migrate dev --name init
cd ..
```

In PowerShell, replace the `cp` command with `Copy-Item .env.example .env` while in the `server` directory.

Set a long, random `JWT_SECRET` in `server/.env` before exposing the API beyond local development. The example file uses a placeholder secret. The default database URL creates `server/prisma/dev.db`; no separate database service is needed.

## Run locally

Start the frontend and API together from the project root:

```bash
npm run dev:full
```

Or run them in separate terminals:

```bash
# Terminal 1
npm --prefix server run dev

# Terminal 2
npm run dev
```

Open the Vite URL shown in the terminal (usually `http://localhost:5173`). Vite proxies `/api` requests to the backend at `http://localhost:3001`.

Create an account to begin. If this browser has legacy guest habits or tasks, registration imports them into the new account and then removes those guest storage entries. Signing out clears account data from the in-memory app state and removes the legacy guest keys. Logging in fetches habits and tasks from that account's API data.

## API

All planner and account-detail routes require a bearer token, except registration and login.

| Method                   | Route                | Purpose                                                           |
| ------------------------ | -------------------- | ----------------------------------------------------------------- |
| `POST`                   | `/api/auth/register` | Create an account and return a token                              |
| `POST`                   | `/api/auth/login`    | Sign in and return a token                                        |
| `GET`                    | `/api/auth/me`       | Get the current account                                           |
| `GET`, `POST`            | `/api/habits`        | List or create habits                                             |
| `PUT`, `PATCH`, `DELETE` | `/api/habits/:id`    | Update or delete a habit                                          |
| `GET`, `POST`            | `/api/tasks`         | List or create tasks                                              |
| `PUT`, `PATCH`, `DELETE` | `/api/tasks/:id`     | Update or delete a task                                           |
| `POST`                   | `/api/sync/import`   | Replace the current account's habits and tasks with imported data |

Request bodies are validated with Zod. Passwords are hashed with bcryptjs, and JWTs are used for API authentication.

## Build and production

Build the frontend and check backend TypeScript:

```bash
npm run build
cd server
npx tsc --noEmit
```

Apply committed migrations in a deployed environment from `server`:

```bash
npx prisma migrate deploy
```

The frontend production bundle is written to `dist`. The backend listens on `PORT` (default `3001`); set `CLIENT_ORIGIN`, `DATABASE_URL`, and a secure `JWT_SECRET` for the deployment environment.

## Data storage

Habits and tasks are stored in SQLite and associated with the account that owns them. Week-start and appearance preferences are stored in this browser. Use Settings to export a JSON backup before moving data manually between accounts or environments.
