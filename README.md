# Rhythm

Rhythm is a React + TypeScript + Vite habit and task planner with an Express API, Prisma ORM, and SQLite persistence.

## Requirements

- Node.js 20 or newer
- npm

## Setup

Install frontend dependencies and configure the backend:

```bash
npm install
cd server
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate dev --name init
cd ..
```

On PowerShell, use `Copy-Item server/.env.example server/.env` instead of `cp`.
Set a private, random `JWT_SECRET` in `server/.env` before deployment.

## Development

Start the API and frontend in separate terminals:

```bash
cd server && npm run dev
```

```bash
npm run dev
```

Or run both from the root with `npm run dev:full`. Vite proxies `/api` requests to `http://localhost:3001`. The SQLite database is stored at `server/prisma/dev.db`.

Register to create an account. When registering, Rhythm imports habits and tasks currently saved in this browser. Sign in from another browser to access your account data. JSON backup export/import remains available in Settings.

## Build

```bash
npm run build
cd server && npm run build
```

Run migrations in a deployed environment with `npx prisma migrate deploy` from `server`.
