Finalize & Release Checklist

This file collects the final steps to prepare the SpeedTyper project for a developer preview or release.

1) Verify local dev flow (required)
- Install dependencies: `npm install`
- Generate Prisma client: `npx prisma generate`
- Create `.env` from `.env.example` and set `NEXTAUTH_SECRET` (use the node command below to create a secret):
  - `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- Create and apply migrations (recommended):
  - `npm run prisma:migrate`
  - or quick apply: `npx prisma db push`
- Seed demo data: `npm run seed`
- Start dev server: `npm run dev`

2) Sanity checks
- Sign up and sign in flows work at `/signup` and `/signin`.
- TypingLab saves runs when signed in and updates `Progress` and `Leaderboard`.
- Chat returns stored messages and coach replies persist in DB.
- Dashboard shows recent `Progress` and `Leaderboard` entries.

3) Optional production steps
- Use `prisma migrate deploy` in production to apply migrations.
- Use environment variables for database and NextAuth secrets.
- Use a managed DB for production (Postgres recommended) and update `DATABASE_URL`.
- Replace simple in-memory rate limiter with Redis-backed limiter for horizontal scaling.
- Add HTTPS, secure cookies, and proper session settings in NextAuth.

4) CI / Tests
- CI workflow (`.github/workflows/ci.yml`) builds and lints the project.
- Add unit and integration tests (Jest + React Testing Library) before wider release.

5) Release
- Tag the release in Git: `git tag -a v1.0.0 -m "Release v1.0.0"`
- Push tags: `git push --tags`

If you'd like, I can also:
- Generate Prisma migration files based on current `schema.prisma` (I can create them, but applying them must be run locally).
- Add a basic test suite scaffold.
- Prepare a release PR with a changelog.
