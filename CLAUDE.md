# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Marginalia** — a solo-curated book review & summary website. Next.js 16 frontend + NestJS API backend, PostgreSQL via Prisma, Turborepo monorepo.

## Commands

```bash
npm run dev          # Start both API (port 4000) and web (port 4001) in dev mode
npm run build        # Build all packages and apps
npm run lint         # Lint all apps
npm run format       # Prettier format

# Database (from packages/database/ or via turbo from root)
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to DB (no migration)
npm run db:migrate   # Run Prisma migrations
npm run db:seed      # Seed database
npm run db:studio    # Open Prisma Studio

# API tests (from apps/api/)
npm run test         # Jest unit tests
npm run test:e2e     # E2E tests
npm run test:watch   # Watch mode
npm run test:cov     # With coverage
```

> **Note:** npm cache must be project-local — use `npm install --cache "$PWD/.npm-cache"` when installing (the global `~/.npm` may be outside sandbox).

## Project Structure

```
marginalia/
├── apps/
│   ├── api/                 # NestJS backend (port 4000)
│   │   └── src/
│   │       ├── auth/            # JWT-based auth (login, register)
│   │       ├── books/           # CRUD + public querying
│   │       ├── borrowing/       # Borrow/return flow
│   │       ├── reviews/         # Review CRUD + admin approval
│   │       ├── quotes/          # Book quotes
│   │       ├── payments/        # Payment upload + admin approval
│   │       ├── points/          # Member points system
│   │       ├── book-club/       # Monthly picks
│   │       ├── audio/           # Audio summaries
│   │       ├── upload/          # File upload endpoint (POST /upload)
│   │       ├── book-requests/   # Member book requests
│   │       ├── trade-in/        # Book trade-in program
│   │       ├── recommendations/ # Book recommendations
│   │       ├── notifications/   # Scheduled reminders (Resend)
│   │       └── common/          # Guards, decorators, filters
│   └── web/                 # Next.js 16 App Router (port 4001)
│       ├── app/
│       │   ├── (auth)/          # Login, Register, Profile pages
│       │   ├── admin/           # Admin dashboard (sidebar layout)
│       │   │   ├── books/       # Book management
│       │   │   ├── reviews/     # Review moderation
│       │   │   ├── payments/    # Payment approval
│       │   │   ├── book-requests/
│       │   │   └── trade-in/
│       │   ├── books/           # Browse + detail pages
│       │   ├── quotes/          # Quote browsing
│       │   ├── book-club/       # Monthly picks
│       │   ├── audio/           # Audio summaries
│       │   ├── payments/        # Member payment upload
│       │   └── components/      # Shared UI components
│       └── lib/                 # Auth config, admin API client
├── packages/
│   ├── database/            # Prisma schema + client singleton
│   └── shared/              # Shared TypeScript enums & types
├── package.json             # Root: Turborepo orchestration
├── turbo.json               # Task pipeline config
└── tsconfig.base.json       # Shared TS config
```

## Key Architecture

- **API**: NestJS modules, all routes under `/api/v1/` prefix. CORS allows the frontend origin. Global `AllExceptionsFilter` for error handling.
- **Auth**: Custom JWT (NestJS issues tokens) + NextAuth.js v5 with Credentials provider on the frontend. JWT stored in next-auth session, passed as Bearer token. Protected routes via `JwtAuthGuard` + `RolesGuard`.
- **Database**: Prisma with PostgreSQL. Client instantiated as a singleton in `packages/database/src/index.ts` (prevents multiple instances in dev).
- **Frontend**: Mix of server and client components. Pages that fetch from the API use `useEffect` + `fetch` (client components). Admin pages use `adminApi` wrapper that injects the JWT. Midlware protects `/profile/*` and `/admin/*`.
- **Uploads**: Files uploaded to `apps/api/uploads/` and served via `@nestjs/serve-static` at `/uploads`.
- **Design**: Tailwind CSS v4 with custom theme defined in `globals.css` via CSS variables (`--paper`, `--ink`, `--accent`, `--gold`). Fraunces (display) + Lora (body) fonts. Dark mode via `.dark` class toggle.

## API Modules (all at `/api/v1/...`)

| Module | Key Endpoints |
|---|---|
| Auth | `POST /auth/login`, `POST /auth/register` |
| Books | `GET /books` (public), `GET /books/:id`, `GET /books/admin` (admin) |
| Reviews | `GET /reviews`, `POST /reviews`, admin approval |
| Borrowing | Borrow/return flow with due dates and overdue fines |
| Payments | Upload screenshots, admin approve/reject |
| Quotes | Random quote, paginated listing |
| Points | Member points tracking |
| Book Club | Current/upcoming monthly picks |
| Audio | Audio summary metadata |
| Upload | `POST /upload` (multipart file) |

## Design System

CSS variables drive the vintage aesthetic. Key colors:
- `--paper` / `--paper-raised` / `--paper-sunken` — backgrounds
- `--ink` / `--ink-soft` / `--ink-faint` — text
- `--accent` / `--accent-soft` — terracotta accent
- `--gold` — gold accent
- `--line` — borders and rules

Use the `.rule-ornament` class for centered diamond-divided rules. Paper grain texture is applied globally via `body::after`.

## Next.js Config

- `output: "standalone"` — self-hosted deployment
- ESLint and TypeScript errors are ignored during builds
- Google Fonts: Fraunces (variable `--font-display`) and Lora (variable `--font-body`)
