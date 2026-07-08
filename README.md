# Timing

Timing is a personal study planning and schedule management app. Module 1 sets up
the Next.js foundation, local SQLite data model, seed data, read-only pages, and
basic API routes. Module 2 adds a usable task pool for creating, editing,
deleting, filtering, sorting, and updating study tasks. Module 3 adds fixed
weekly courses and local personal rhythm settings. Module 4 adds manual today
plan items and a simple weekly calendar view. Module 5 adds a local focus timer,
Pomodoro mode, task binding, and saved focus records. Module 6 adds manual study
goals and a learning resource library.
Module 7 adds a local rule-based scheduling engine for generating today's plan
and manually rescheduling the remaining day.
Module 8 adds AI-assisted drafts, goal breakdowns, resource candidates, and
daily study reports. AI writes are confirmation-based.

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
OPENAI_API_KEY=""
OPENAI_MODEL="gpt-5.5"
```

`OPENAI_API_KEY` is required only for AI-assisted features. Without it, normal
local planning features still work and AI endpoints return a configuration
error.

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
- `/api/tasks/[id]`
- `/api/courses`
- `/api/courses/[id]`
- `/api/preferences`
- `/api/plan-items`
- `/api/plan-items/[id]`
- `/api/focus-records`
- `/api/goals`
- `/api/goals/[id]`
- `/api/resources`
- `/api/resources/[id]`
- `/api/schedule/today`
- `/api/schedule/reschedule`
- `/api/ai/task-draft`
- `/api/ai/goal-draft`
- `/api/ai/goal-breakdown`
- `/api/ai/resource-recommendations`
- `/api/reports`
- `/api/reports/daily`

## Implemented Scope

Implemented:

- Project foundation
- Basic app routing
- Prisma + SQLite schema
- Repeatable seed data
- Simple Zod schemas for health and task list responses
- Read-only dashboard and placeholder non-task module pages
- `GET /api/health`
- `GET /api/tasks`
- `POST /api/tasks`
- `PATCH /api/tasks/[id]`
- `DELETE /api/tasks/[id]`
- Task creation, editing, deletion, status updates, filtering, and sorting
- Course creation, editing, deletion, and simple weekly schedule display
- Personal rhythm settings for wake/sleep time, nap time, study ranges, focus
  length, break length, daily load, night difficulty, and sleep report offset
- Manual plan item creation, editing, deletion, status updates, today timeline,
  current/next block summary, must-do/deferrable task lists, and simple weekly
  calendar view
- Local focus timer, Pomodoro mode, task-bound focus recording, today's focus
  summary, and focus record history
- Goal creation, editing, deletion, progress tracking, and resource/task summary
  counts
- Learning resource creation, editing, deletion, filtering, goal linking, manual
  progress, ratings, and included-in-plan flags
- Rule-based today plan generation from open tasks, protected courses, and
  personal study rhythm
- Manual remaining-day rescheduling with preview/commit flow and scheduling
  decision summaries
- AI task and goal drafts that require user confirmation before saving
- AI goal breakdown drafts that require user confirmation before writing to a
  goal
- AI resource candidates that require user selection before adding to the
  library
- Daily study report generation from plan items, focus records, and task
  completion, with AI suggestions for tomorrow

Not implemented yet:

- Always-on AI automation
- Unconfirmed AI writes
- AI natural language rescheduling
- Live online course/resource search
- Automatic resource duration detection
- Fully optimized scheduling
- Login, permissions, multi-user features, payment, or cloud sync
- Reminder notifications
- Automatic background today plan generation
- Advanced focus charts
- Background or cross-device focus timer sync
- Complex recurring course rules
- Drag-and-drop course calendar
- Monthly calendar view
