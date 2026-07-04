# Gruve AI Vibe Platform

An enterprise AI prototyping platform built around the Gruve AI Vibe Coding Engineer role. Transforms enterprises into AI powerhouses with tools for rapid AI prototyping, RAG-powered chat, agentic workflows, and knowledge base management.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/gruve-platform run dev` — run the React frontend (dynamic port)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `OPENAI_API_KEY` — OpenAI API key (used for chat + workflow execution)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite + Tailwind CSS + shadcn/ui + Recharts + Framer Motion + Wouter
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- AI: OpenAI gpt-4o-mini (chat responses, agentic workflow step execution)
- Validation: Zod (zod/v4), drizzle-zod
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — single source of truth for all API contracts
- `lib/db/src/schema/` — Drizzle ORM table definitions (projects, chat_sessions, messages, documents, workflows, workflow_runs)
- `artifacts/api-server/src/routes/` — Express route handlers (dashboard, projects, chat, documents, workflows)
- `artifacts/gruve-platform/src/pages/` — React page components

## Architecture decisions

- OpenAPI-first: spec gates codegen which gates the frontend type-safe hooks
- All LLM calls (chat + workflow execution) use `gpt-4o-mini` with error handling — failures return 502 with typed error, never 500
- Document search is keyword-based (ILIKE) with relevance scoring; no vector DB required for this version
- Workflow steps execute sequentially with accumulated context passed to each step
- XSS prevention: document excerpts rendered as plain text, never as HTML

## Product

- **Dashboard** — real-time metrics (active projects, doc count, vibe score avg), domain distribution bar chart, live activity feed
- **Project Studio** — create/filter/manage AI prototype projects by domain (cybersecurity, CX, cloud, advanced tech) and AI tool (Cursor, Copilot, Windsurf, Bolt, v0, etc.)
- **AI Chat** — multi-session LLM chat powered by OpenAI with full conversation history and Gruve system context
- **Knowledge Base** — document ingestion, keyword search, chunk count display
- **Workflow Builder** — create multi-step agentic pipelines (llm_prompt, rag_search, code_gen, review, summarize), run with OpenAI, view run history

## User preferences

_Populated as needed_

## Gotchas

- After changing `lib/db/src/schema/index.ts`, run `pnpm run typecheck:libs` before artifact typechecks or imports will fail
- The API server builds to CJS via esbuild before starting — `pnpm run dev` does build + start
- Workflow runs are synchronous (blocking) — long multi-step workflows with slow OpenAI responses will hold the HTTP connection

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
