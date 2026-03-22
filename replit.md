# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **AI**: OpenAI via Replit AI Integrations (no API key needed)

## Application: Fake News Detector (Veritas AI)

A full-stack AI-powered fake news detection web application.

### Features
- **AI Analyzer**: Analyzes text, WhatsApp forwards, tweets, URLs, and screenshots for fake news
- **Fact Checker**: Fact-checks specific claims with AI
- **Source Credibility Checker**: Rates news domains for trust and bias
- **Trending Fake News**: Dashboard of viral misinformation
- **Education Page**: How to identify fake news
- **Report System**: Users can report suspicious content
- **Community Voting**: Vote if news is real or fake on analysis results
- **Admin Dashboard**: Stats, charts, moderation queue

### Technology
- Frontend: React + Vite + Tailwind CSS (dark mode, AI tech aesthetic)
- Backend: Express 5 with OpenAI gpt-5.2 for analysis
- Database: PostgreSQL (analyses, reports, votes, comments, trending tables)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── fake-news-detector/ # React frontend (deployed at /)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   ├── db/                 # Drizzle ORM schema + DB connection
│   └── integrations-openai-ai-server/ # OpenAI client
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Database Schema

Tables:
- `analyses` — stores all AI analysis results (fake/real probability, verdict, reasons, etc.)
- `reports` — user-submitted fake news reports (pending/reviewed/dismissed)
- `votes` — community votes on analyses (fake/real)
- `comments` — community comments on analyses with optional source URLs
- `trending` — trending fake news stories (seeded with 8 examples)

## API Routes

All routes under `/api`:

- `GET /healthz`
- `POST /analyze/text` — analyze text (article/whatsapp/tweet)
- `POST /analyze/url` — analyze a URL
- `POST /analyze/screenshot` — analyze screenshot (base64)
- `POST /analyze/fact-check` — fact-check a claim
- `POST /sources/credibility` — check domain credibility
- `GET /trending` — get trending fake news
- `GET/POST /reports` — report management
- `PATCH /reports/:id` — update report status
- `GET/POST /community/votes` — community voting
- `GET/POST /community/comments` — community comments
- `GET /admin/stats` — admin statistics
- `GET /admin/analyses` — paginated analyses list

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server with OpenAI integration for fake news analysis.

### `artifacts/fake-news-detector` (`@workspace/fake-news-detector`)

React + Vite frontend with dark-mode AI tech aesthetic. Uses generated React Query hooks.

Pages: Home, Analyzer (/analyzer), Fact Check (/fact-check), Source Checker (/source-checker), Trending (/trending), Education (/education), Report (/report), Admin (/admin)

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL.

- `pnpm --filter @workspace/db run push` — sync schema to DB

### `lib/api-spec` (`@workspace/api-spec`)

OpenAPI spec + Orval codegen. Run: `pnpm --filter @workspace/api-spec run codegen`

### `lib/integrations-openai-ai-server` (`@workspace/integrations-openai-ai-server`)

Pre-configured OpenAI client using Replit AI Integrations (no user API key needed).
