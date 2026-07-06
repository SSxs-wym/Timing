# Timing

Timing is a personal study planning and schedule management app. Module 1 sets up
the Next.js foundation, local SQLite data model, seed data, read-only pages, and
basic API routes.

## Tech Stack

- Next.js App Router
- TypeScript
- Prisma + SQLite
- Zod
- TailwindCSS
- shadcn/ui-style components
- pnpm
- ESLint + Prettier

## Setup

Install dependencies:

```bash
pnpm install
```

Create a local environment file:

```bash
cp .env.example .env
```

The default SQLite database URL is:

```env
DATABASE_URL="file:./dev.db"
```

Generate Prisma Client and initialize the database:

```bash
pnpm prisma:generate
pnpm prisma:migrate
pnpm prisma:seed
```

Start the app:

```bash
pnpm dev
```

Open http://localhost:3000.

## Scripts

- `pnpm dev` - start the local Next.js dev server
- `pnpm build` - build the app
- `pnpm lint` - run ESLint
- `pnpm prisma:generate` - generate Prisma Client
- `pnpm prisma:migrate` - run a local Prisma migration
- `pnpm prisma:seed` - seed local SQLite data

## Available Routes

- `/`
- `/tasks`
- `/courses`
- `/goals`
- `/resources`
- `/calendar`
- `/focus`
- `/reports`
- `/settings`
- `/api/health`
- `/api/tasks`

## Module 1 Scope

Implemented:

- Project foundation
- Basic app routing
- Prisma + SQLite schema
- Repeatable seed data
- Simple Zod schemas for health and task list responses
- Read-only dashboard and placeholder module pages
- `GET /api/health`
- `GET /api/tasks`

Not implemented yet:

- Full CRUD
- AI integration
- Dynamic scheduling
- Login, permissions, multi-user features, payment, or cloud sync
