# PrepAI — AI Interview Preparation Platform

An AI-powered platform where students practice technical interviews with
AI-generated questions, get instant rubric-based evaluation, and receive resume
feedback — while admins manage interview tracks and monitor cohort performance
through an analytics dashboard.

Built with a production-grade stack and deployed via an automated CI/CD
pipeline to Vercel.

## Features

### Student
- Sign up / log in (credentials auth, hashed passwords)
- Browse interview tracks (role + skill based)
- Start an interview — Claude generates a tailored set of coding, behavioral,
  system-design, and conceptual questions
- Answer questions and get **instant AI evaluation**: a 0–100 score, rubric
  breakdown, and specific feedback per question
- Get a final AI-generated session summary: overall score, strengths, and
  areas to improve
- Submit a resume for AI feedback: ATS-readiness score, strengths,
  weaknesses, and concrete suggestions

### Admin
- Create and manage interview tracks (title, role, skills, difficulty)
- View analytics: total students, total/completed sessions, average score,
  average score per track (bar chart), recent session activity

### AI Features (all powered by the Gemini API)
- Interview question generation, calibrated to role/skill/difficulty
- Rubric-based answer evaluation
- Behavioral & technical question generation
- Resume feedback and ATS scoring
- Session-level performance summarization

## Tech Stack

| Layer      | Choice                                                |
|------------|--------------------------------------------------------|
| Framework  | Next.js 16 (App Router, TypeScript, Turbopack)          |
| Styling    | Tailwind CSS v4, hand-built accessible UI components     |
| Database   | PostgreSQL                                                |
| ORM        | Drizzle ORM + Drizzle Kit (migrations)                     |
| Auth       | NextAuth v5 (Credentials provider, JWT sessions)             |
| AI         | Gemini API (`@google/genai`)                            |
| Charts     | Recharts                                                          |
| Validation | Zod                                                                 |
| Testing    | Vitest + Testing Library                                              |
| Lint       | ESLint (Next.js config)                                                 |
| CI/CD      | GitHub Actions → Vercel                                                   |

## Project Structure

```
src/
  app/                    # Next.js App Router pages & API routes
    api/                  # REST API endpoints (auth, tracks, sessions, answers, resume, analytics)
    dashboard/            # Student dashboard
    interview/[sessionId] # Interview-taking flow
    resume/                # Resume review UI
    admin/                  # Admin dashboard
    login/ signup/          # Auth pages
  components/
    ui/                    # Reusable UI primitives (Button, Card, Input, etc.)
    navbar.tsx, providers.tsx
  db/
    schema.ts               # Drizzle schema (source of truth for the data model)
    index.ts                 # DB client
  lib/
    auth.ts                   # NextAuth config
    ai.ts                       # AI prompt functions (question gen, evaluation, summary, resume)
    gemini.ts                     # Gemini client wrapper + JSON-safe completion helper
scripts/
  seed.ts                        # Seeds an admin user, a student user, and sample tracks
drizzle/                         # Generated SQL migrations
.github/workflows/
  ci.yml                          # Lint, typecheck, test, build on every push/PR
  deploy.yml                       # Deploy to Vercel + run migrations on merge to main
```

## Data Model

- **users** — students & admins (role-based)
- **tracks** — interview tracks defined by admins (role, skills, difficulty)
- **interview_sessions** — one student attempt at a track
- **questions** — AI-generated questions belonging to a session
- **answers** — student answers + AI evaluation (score, feedback, rubric)
- **resume_reviews** — AI resume feedback history
- Standard NextAuth tables: `accounts`, `sessions`, `verification_tokens`

## Getting Started

### 1. Prerequisites
- Node.js 20+
- A PostgreSQL database (local, or a hosted instance — see below)
- A [Gemini API key](https://aistudio.google.com/apikey) — free tier, no card required

### 2. Install dependencies
```bash
npm install --legacy-peer-deps
```
`--legacy-peer-deps` is required because `@hookform/resolvers` declares an
optional peer on a pre-release `valibot` version.

### 3. Configure environment
```bash
cp .env.example .env
```
Fill in `DATABASE_URL`, `GEMINI_API_KEY`, and `AUTH_SECRET`
(generate with `openssl rand -base64 32`).

### 4. Set up the database
```bash
npm run db:push     # push schema directly (fastest for local dev)
# or, for tracked migrations:
npm run db:generate
npm run db:migrate

npm run db:seed      # creates an admin + student account and sample tracks
```

Seeded accounts:

| Role    | Email               | Password    |
|---------|----------------------|-------------|
| Admin   | admin@prepai.dev      | password123 |
| Student | student@prepai.dev     | password123 |

### 5. Run locally
```bash
npm run dev
```
Visit `http://localhost:3000`.

### 6. Test, lint, build
```bash
npm test        # Vitest unit tests
npm run lint     # ESLint
npm run build     # Production build
```

## Provisioning a database

Any managed Postgres works. Fast options:
- **Vercel Postgres** — provision directly from your Vercel project's Storage tab
- **Neon** — free serverless Postgres, generous free tier
- **Supabase** — free Postgres with a generous free tier

Copy the connection string into `DATABASE_URL`.

## CI/CD Pipeline

This repo ships with two GitHub Actions workflows:

1. **`ci.yml`** — runs on every push and pull request to `main`: install →
   lint → typecheck → unit tests → production build. This is the quality
   gate.
2. **`deploy.yml`** — runs after CI succeeds on `main`: builds with the
   Vercel CLI and deploys to production, then runs `drizzle-kit migrate`
   against the production database.

### Required GitHub Secrets
Set these under **Settings → Secrets and variables → Actions**:

| Secret        | Where to get it                             |
|---------------|-----------------------------------------------|
| `VERCEL_TOKEN` | Vercel → Account Settings → Tokens              |
| `DATABASE_URL`  | Your production Postgres connection string        |

### Linking the Vercel project
```bash
npm install -g vercel
vercel login
vercel link
```
This creates a `.vercel` folder locally (already gitignored) and links the
repo to a Vercel project. In the Vercel dashboard, also set the same
environment variables (`DATABASE_URL`, `GEMINI_API_KEY`, `AUTH_SECRET`,
`NEXTAUTH_URL`) under **Project Settings → Environment Variables**.

Once linked and secrets are set, every push to `main` that passes CI
automatically deploys to production.

## Manual Vercel Deploy (without CI/CD)
```bash
vercel --prod
```

## API Overview

| Route                          | Method   | Auth          | Purpose                                  |
|---------------------------------|----------|---------------|--------------------------------------------|
| `/api/auth/signup`                | POST     | Public         | Create an account                            |
| `/api/auth/[...nextauth]`           | *        | —               | NextAuth handlers                              |
| `/api/tracks`                         | GET      | Any signed-in    | List active tracks                              |
| `/api/tracks`                           | POST     | Admin              | Create a track                                    |
| `/api/tracks/:id`                         | DELETE   | Admin                | Deactivate a track                                  |
| `/api/sessions`                             | GET      | Student                | List my sessions                                      |
| `/api/sessions`                               | POST     | Student                  | Start a session (AI generates questions)                |
| `/api/sessions/:id`                             | GET      | Owner/Admin                | Get session + questions + answers                        |
| `/api/sessions/:id/complete`                      | POST     | Owner                        | Complete session (AI generates summary)                    |
| `/api/answers`                                      | POST     | Owner                          | Submit an answer (AI evaluates it)                            |
| `/api/resume-review`                                  | GET/POST | Student                          | List / submit resume reviews                                    |
| `/api/analytics`                                        | GET      | Admin                              | Aggregate stats for the dashboard                                  |

## Security Notes
- Passwords hashed with bcrypt (cost factor 12)
- All mutating routes check `auth()` session and role before touching data
- Zod validates every request body server-side
- Session/track ownership is checked before returning or mutating records
