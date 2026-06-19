# SpeedTyper Academy

This project is a starter website for typing speed improvement, academic accuracy tracking, leaderboard competition, and coach-style chat support.

## Features

- Interactive typing drills with live WPM and accuracy tracking
- Progress dashboard with academic and soft skills metrics
- Registered user leaderboard for motivation
- Coach-style chat panel for learner support
- Authentication scaffold with NextAuth and demo sign-in
- Prisma schema for progress and leaderboard persistence

## Quick start

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment variables:
   ```bash
   copy .env.example .env
   ```
3. Initialize Prisma database:
   ```bash
   npx prisma db push
   ```
4. (optional) If using migrations for structured DB schema, run:
   ```bash
   npx prisma migrate dev --name init
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open the app:
   ```bash
   http://localhost:3000
   ```

## Demo sign-in

- Email: `student@speedtyper.local`
- Password: `speed123`

## Project structure

- `app/` – Next.js App Router pages and layouts
- `components/` – interactive training, leaderboard, chat, and progress UI
- `app/api/` – backend routes for auth, leaderboard, chat, and progress
- `lib/` – shared helpers for auth and Prisma
- `prisma/` – Prisma schema for database models

CI

This repository contains a basic GitHub Actions workflow to build and lint on push/PR: `.github/workflows/ci.yml`.

If you'd like a badge added to this README after you enable Actions, tell me and I'll add it.

Finalization

Follow the steps in `FINALIZE.md` to run migrations, seed data, and verify the app locally. Key commands:

```powershell
npm install
npx prisma generate
npm run prisma:migrate    # creates & applies migrations (recommended)
npm run seed
npm run dev
```

If you prefer a quicker setup without migration history, run `npx prisma db push` instead of `npm run prisma:migrate`.

## Next steps

- Add real authentication and user registration flows
- Persist progress and leaderboard entries in the database
- Add a real-time chat backend using WebSockets or a modern realtime service
- Add lesson modules, typing exercises, and student learning paths
