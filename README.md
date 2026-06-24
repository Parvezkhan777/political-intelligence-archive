# Political Intelligence Archive

A source-driven, evidence-ranked political research and intelligence platform — part **news platform**, part **research portal**, part **statistics dashboard**, part **relationship-mapping system**, and part **AI-assisted investigation workspace**.

The defining editorial rule of the platform: **an allegation is never presented as an established fact.** Every entry carries an explicit **evidence level (1–8)** and a **claim status**, and AI-generated content is *never* auto-published — it becomes a draft that an admin must approve.

> ⚠️ **Data disclaimer.** The seeded statistics are clearly-labelled *representative sample figures* for demonstration. The seeded events are matters of public record, classified accurately (e.g. matters that ended in acquittal are marked `ACQUITTED`). Replace sample data with sourced official figures before any real-world use.

---

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [The classification system](#the-classification-system)
- [Quick start](#quick-start)
- [1 · Install dependencies](#1--install-dependencies)
- [2 · Configure the database](#2--configure-the-database)
- [3 · Run locally](#3--run-locally)
- [4 · Push to GitHub](#4--push-to-github)
- [5 · Deploy to Vercel](#5--deploy-to-vercel)
- [Demo accounts](#demo-accounts)
- [AI Command Center](#ai-command-center)
- [Security](#security)
- [Scripts](#scripts)

---

## Features

**Public platform**
- **Homepage** with six sections: National Dashboard, Breaking Developments, Featured Investigations, interactive State Dashboard (India map), Timeline preview, and global Search.
- **National Dashboard** — 25 indicators (GDP, inflation, unemployment, debt, deficit, reserves, corruption cases, court backlog, parliament productivity, crime, infrastructure, literacy, HDI, energy, accidents, disasters, …) with multi-year trend sparklines and YoY comparison.
- **Event articles** — headline, summary, background, timeline, key people, organizations, evidence level, claim status, reliability score, sources, related events, and related statistics.
- **People / Organization profiles** — biography, related events, associated articles, and an interactive **relationship network graph**.
- **Statistics dashboards** — `/stats/economy`, `/stats/crime`, `/stats/governance`, `/stats/elections`, `/stats/infrastructure`, `/stats/states` with Recharts visualizations and historical trends.
- **Timeline** (1947 → present) filterable by category, evidence level, claim status, state, and party.
- **Relationship Explorer** — force-directed graph of people ↔ organizations ↔ events.
- **Global full-text search** across events, people, organizations, and articles.

**Admin workspace** (`/admin`, role-gated)
- **AI Command Center** (`/admin/ai`, ADMIN only) — ChatGPT-style interface with conversation history, folders, search, and the **Claude API**.
- **AI knowledge-entry → structured drafts** — type *"Create an article on the 2G Spectrum case"* and get a validated draft.
- **Draft approval** — nothing publishes until an admin approves; approval materializes the record into the database.
- **Prompt Library** (`/admin/prompts`) — reusable prompts by category.
- **Newsroom** — article drafts, publishing, editing, archiving, categories, tags, featured.
- **Import / Export** — CSV, JSON, Markdown (imports land as drafts for review).
- **Audit log** — AI generations, edits, approvals, deletions, publication history, logins.

---

## Tech stack

| Layer | Technology |
|---|---|
| Framework | **Next.js 15** (App Router) + **TypeScript** |
| Styling | **Tailwind CSS** + **shadcn/ui** (Radix primitives) |
| Database | **PostgreSQL** + **Prisma ORM** |
| Auth | **NextAuth** (credentials + JWT, role-based) |
| AI | **Claude** via `@anthropic-ai/sdk` |
| Charts | **Recharts** |
| Maps | **react-simple-maps** |
| Graph | **d3-force** |
| Validation | **Zod** |
| Deploy | **Vercel** + **Neon** Postgres |

---

## Project structure

```
prisma/
  schema.prisma          # full data model (events, people, orgs, articles,
                         #   sources, relationships, statistics, drafts,
                         #   conversations, prompts, audit log)
  seed.ts                # users, states, indicators, sample events
src/
  app/
    page.tsx             # homepage (6 sections)
    events/ people/ organizations/ articles/   # list + detail pages
    stats/               # statistics dashboards
    timeline/ relationships/ search/
    auth/signin/
    admin/               # role-gated workspace (overview, ai, drafts,
                         #   prompts, articles, audit, import-export)
    api/                 # route handlers (ai, conversations, drafts,
                         #   prompts, articles, search, import, export, auth)
  components/            # ui/, charts/, home/, stats/, admin/, classification
  lib/                   # prisma, auth, claude, evidence, queries, graph,
                         #   search, schemas, materialize, audit, rate-limit
  middleware.ts          # edge protection for /admin/**
```

---

## The classification system

Two independent axes are attached to every entry — see `src/lib/evidence.ts`.

**Evidence level** (how well-supported):
`1` Court-Proven · `2` Official Investigation Confirmed · `3` Strong Documentary · `4` Investigative Reporting · `5` Whistleblower · `6` Political Allegation · `7` Public/Viral · `8` Debunked

**Claim status** (where it stands now):
`Established Fact` · `Under Investigation` · `Allegation` · `Disputed` · `Acquitted` · `Convicted` · `Debunked` · `Unknown`

Plus a 0–100 **reliability score** and explicit **legal** / **investigation** status.

---

## Quick start

```bash
# from a clean clone
cp .env.example .env          # then edit .env (DATABASE_URL, NEXTAUTH_SECRET, ANTHROPIC_API_KEY)
npm install
npm run db:push               # create tables
npm run db:seed               # load demo data
npm run dev                   # http://localhost:3000
```

---

## 1 · Install dependencies

```bash
npm install
```

Requires **Node 18.18+** (Node 20/22/24 recommended). The repo ships an `.npmrc`
with `legacy-peer-deps=true` so React 19 installs cleanly alongside libraries that
still declare React 18 peer ranges.

## 2 · Configure the database

You need a PostgreSQL connection string. Two options:

### Option A — Neon (recommended, free, zero install)

1. Create a project at **https://neon.tech**.
2. Copy the **pooled** connection string into `DATABASE_URL` and the **direct**
   (non-pooled) string into `DIRECT_URL` in `.env`:

   ```env
   DATABASE_URL="postgresql://USER:PASS@ep-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require"
   DIRECT_URL="postgresql://USER:PASS@ep-xxx.region.aws.neon.tech/neondb?sslmode=require"
   ```

### Option B — Local PostgreSQL

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/political_archive?schema=public"
DIRECT_URL="postgresql://postgres:postgres@localhost:5432/political_archive?schema=public"
```

### Then generate the secret and create the schema

```bash
# generate a NextAuth secret and paste it into NEXTAUTH_SECRET in .env
openssl rand -base64 32

# create tables (quick, no migration history)
npm run db:push
#   …or, for tracked migrations:
npm run db:migrate

# load demo data (users, states, indicators, sample events)
npm run db:seed
```

## 3 · Run locally

```bash
npm run dev          # development → http://localhost:3000

# production build
npm run build
npm run start
```

Useful: `npm run db:studio` opens Prisma Studio to browse/edit data.

## 4 · Push to GitHub

```bash
git init
git add .
git commit -m "Political Intelligence Archive"
git branch -M main
# create an empty repo on GitHub first (no README), then:
git remote add origin https://github.com/<you>/political-intelligence-archive.git
git push -u origin main
```

> `.env` is git-ignored — your secrets are never committed.

## 5 · Deploy to Vercel

1. Push to GitHub (step 4).
2. Go to **https://vercel.com/new** and import the repository.
3. Add **Environment Variables** (Project → Settings → Environment Variables):

   | Key | Value |
   |---|---|
   | `DATABASE_URL` | Neon **pooled** URL |
   | `DIRECT_URL` | Neon **direct** URL |
   | `NEXTAUTH_SECRET` | output of `openssl rand -base64 32` |
   | `NEXTAUTH_URL` | `https://<your-app>.vercel.app` |
   | `ANTHROPIC_API_KEY` | your Claude API key |
   | `ANTHROPIC_MODEL` | `claude-opus-4-8` |

4. **Deploy.** The `build` script runs `prisma generate` automatically.
5. After the first deploy, apply the schema and seed against the production DB
   from your machine (with production `DATABASE_URL`/`DIRECT_URL` in `.env`):

   ```bash
   npm run db:deploy      # prisma migrate deploy   (or: npm run db:push)
   npm run db:seed
   ```

   Then create your own admin and change the seeded passwords.

---

## Demo accounts

After `npm run db:seed` (passwords set in `.env` / `prisma/seed.ts`):

| Role | Email | Password |
|---|---|---|
| ADMIN | `admin@archive.local` | `SEED_ADMIN_PASSWORD` (default `ChangeMe!2026`) |
| EDITOR | `editor@archive.local` | `Editor!2026` |
| VIEWER | `viewer@archive.local` | `Viewer!2026` |

**Change these before deploying anywhere public.**

---

## AI Command Center

The AI features (chat + draft generation) require `ANTHROPIC_API_KEY` and are
restricted to **ADMIN** accounts. Without a key the rest of the site works
normally; AI routes return a clear "not configured" error.

- **Chat** — neutral, source-driven research assistant (system prompt in `src/lib/claude.ts`).
- **Knowledge entry → draft** — converts natural language into a structured,
  zod-validated draft of the chosen type (Article, Event, Person, Organization,
  Timeline, Relationship map). Review and approve under **`/admin/drafts`**;
  approval materializes the record (`src/lib/materialize.ts`).

---

## Security

- **Route protection** — `src/middleware.ts` guards `/admin/**` at the edge; pages add role checks (AI/prompt library require ADMIN).
- **RBAC** — `ADMIN > EDITOR > VIEWER` (`hasRole` in `src/lib/auth.ts`).
- **Input validation** — all mutating API routes validate with **Zod**.
- **Rate limiting** — AI, import, and search routes (`src/lib/rate-limit.ts`; swap for Redis/Upstash for multi-instance).
- **Passwords** — hashed with bcrypt; secrets via environment variables only.
- **CSRF** — NextAuth uses SameSite cookies; admin APIs require a valid session.
- **Audit trail** — every consequential action is recorded (`src/lib/audit.ts`).
- **Draft gate** — AI/imported content cannot reach the public site without explicit approval.

---

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | `prisma generate` + production build |
| `npm run start` | Run the production server |
| `npm run lint` | ESLint |
| `npm run db:push` | Sync schema to the database (no migration history) |
| `npm run db:migrate` | Create & apply a dev migration |
| `npm run db:deploy` | Apply migrations in production |
| `npm run db:seed` | Seed demo data |
| `npm run db:studio` | Open Prisma Studio |
| `npm run db:reset` | Drop, re-create, and re-seed |

---

Built with Next.js 15, Prisma, NextAuth, Recharts, and Claude. Neutral · Evidence-focused · Source-driven.
