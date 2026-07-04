# Gruve AI Vibe Platform — Complete Codebase Guide

> **Who this guide is for:** Anyone who wants to understand, run, or modify this codebase — even if you have never written a line of code or heard of AI before. Every technical term is explained the first time it appears.

---

## Table of Contents

1. [What Is This App?](#1-what-is-this-app)
2. [Plain-English Glossary](#2-plain-english-glossary)
3. [Technology Stack](#3-technology-stack)
4. [Repository Layout — The Big Picture](#4-repository-layout--the-big-picture)
5. [Setup & Running Locally (Step-by-Step)](#5-setup--running-locally-step-by-step)
6. [Every Command You Need](#6-every-command-you-need)
7. [File-by-File Reference](#7-file-by-file-reference)
   - 7.1 [Root-Level Files](#71-root-level-files)
   - 7.2 [lib/db — The Database Layer](#72-libdb--the-database-layer)
   - 7.3 [lib/api-spec — The API Contract](#73-libapi-spec--the-api-contract)
   - 7.4 [lib/api-client-react — The Generated Frontend Hooks](#74-libapi-client-react--the-generated-frontend-hooks)
   - 7.5 [lib/api-zod — The Generated Validators](#75-libapi-zod--the-generated-validators)
   - 7.6 [artifacts/api-server — The Backend](#76-artifactsapi-server--the-backend)
   - 7.7 [artifacts/gruve-platform — The Frontend](#77-artifactsgruve-platform--the-frontend)
8. [Page-by-Page User Guide](#8-page-by-page-user-guide)
   - 8.1 [Dashboard (System Status)](#81-dashboard-system-status)
   - 8.2 [Project Studio](#82-project-studio)
   - 8.3 [Project Detail](#83-project-detail)
   - 8.4 [AI Chat](#84-ai-chat)
   - 8.5 [Knowledge Base](#85-knowledge-base)
   - 8.6 [Agentic Workflows](#86-agentic-workflows)
   - 8.7 [System Configuration (Settings)](#87-system-configuration-settings)
9. [How Data Flows End-to-End](#9-how-data-flows-end-to-end)
10. [Database Schema Reference](#10-database-schema-reference)
11. [API Endpoint Reference](#11-api-endpoint-reference)
12. [Architecture Decisions & Gotchas](#12-architecture-decisions--gotchas)

---

## 1. What Is This App?

**Gruve AI Vibe Platform** is an enterprise prototyping tool for teams that want to build AI-powered products quickly. Think of it as a mission control centre for AI experiments:

- You create **Projects** to track each AI prototype your team is building.
- You chat with a **real AI assistant** (powered by OpenAI's GPT-4o-mini model) to get help designing, planning, or debugging your prototypes.
- You store research and reference material in a **Knowledge Base** so the team can search and retrieve it later.
- You define **Workflows** — sequences of AI tasks that run automatically, one step after another, like an assembly line for AI work.
- A **Dashboard** gives you a live overview of everything: active projects, documents stored, workflow runs completed, and an activity feed.

The "vibe" in the name refers to *vibe coding* — a modern style of software development where engineers use AI tools (like Cursor or GitHub Copilot) to build software much faster than traditional methods.

---

## 2. Plain-English Glossary

| Term | What it means in plain English |
|---|---|
| **Repository / Repo** | The folder that contains all the code for this project |
| **Monorepo** | One single repo that holds multiple sub-projects (a backend, a frontend, shared libraries) instead of having them spread across different repos |
| **pnpm** | A tool that installs and manages the code libraries (called *packages*) that this project depends on. Think of it like an app store for code |
| **Package** | A bundle of reusable code written by someone else that you add to your project |
| **TypeScript** | A version of JavaScript that adds type-checking — it catches errors before you run the code |
| **Node.js** | A runtime that lets you run JavaScript code on a server (not just in a browser) |
| **React** | A JavaScript library for building interactive user interfaces |
| **Vite** | A tool that compiles and serves the React frontend during development |
| **Express** | A lightweight framework for building web server APIs in Node.js |
| **API** | Application Programming Interface — a defined set of rules for how the frontend (website) and backend (server) talk to each other |
| **REST API** | A common style of API where each URL corresponds to a resource (e.g. `/api/projects`) and HTTP verbs (GET, POST, PATCH, DELETE) describe the action |
| **PostgreSQL** | A powerful, open-source relational database — stores your data in organised tables (like spreadsheets) |
| **Drizzle ORM** | A library that lets you write database queries in TypeScript instead of raw SQL |
| **Schema** | The blueprint/definition of a database table — what columns it has and what type of data each stores |
| **OpenAPI / Swagger** | A standard format for describing an API in a single YAML file, so tools can automatically generate code from it |
| **Codegen** | Code generation — automatically producing code files from a source definition (in this project, generating the frontend hooks from the OpenAPI spec) |
| **Zod** | A library for validating data — checks that a value matches an expected shape before using it |
| **TanStack Query** | A library that manages fetching, caching, and refreshing data from the API in the React frontend |
| **Tailwind CSS** | A CSS framework where you style elements by adding short class names directly in HTML/JSX |
| **shadcn/ui** | A collection of pre-built, accessible React components (buttons, dialogs, inputs, etc.) |
| **Recharts** | A charting library for React — used for the bar chart on the Dashboard |
| **Framer Motion** | A library for smooth animations in React |
| **Wouter** | A lightweight router for React — maps URLs like `/chat` to specific page components |
| **LLM** | Large Language Model — the underlying technology behind AI chatbots like ChatGPT. It's a model trained on enormous amounts of text that can understand and generate human-like responses |
| **GPT-4o-mini** | OpenAI's smaller, faster, cheaper AI model used in this app for chat and workflow execution |
| **RAG** | Retrieval-Augmented Generation — a technique where you first search a knowledge base for relevant documents, then feed those documents to the AI along with the user's question so the AI can give a more accurate, grounded answer |
| **Vibe Score** | A 0–100 metric assigned to each project representing its overall momentum and health |
| **Workflow** | An automated multi-step process. Each step sends a prompt to the AI and the output of one step becomes context for the next |
| **Chunk** | When a document is added to the knowledge base, the system breaks it into smaller pieces (chunks) for more efficient searching |
| **esbuild** | A very fast JavaScript/TypeScript bundler — compiles the backend server code into a single runnable file |
| **Environment Variable** | A configuration value (like an API key) stored outside the code, typically in a `.env` file or in the system's environment |

---

## 3. Technology Stack

```
┌─────────────────────────────────────────────────┐
│               User's Web Browser                │
│         React 19  +  Vite 7  +  Tailwind 4      │
└─────────────────────┬───────────────────────────┘
                      │  HTTP / REST API calls
┌─────────────────────▼───────────────────────────┐
│              API Server (Backend)               │
│              Express 5  +  Node.js 24           │
└──────────────┬──────────────────┬───────────────┘
               │                  │
┌──────────────▼──────┐  ┌────────▼───────────────┐
│     PostgreSQL DB   │  │   OpenAI API (cloud)   │
│   (Drizzle ORM)     │  │    gpt-4o-mini model   │
└─────────────────────┘  └────────────────────────┘
```

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| Language | TypeScript | 5.9 | Type-safe code everywhere |
| Runtime | Node.js | 24 | Executes JavaScript server-side |
| Package Manager | pnpm | 10+ | Fast, disk-efficient package management |
| Frontend Framework | React | 19.1 | User interface |
| Frontend Build Tool | Vite | 7 | Dev server + production bundler |
| Styling | Tailwind CSS | 4 | Utility-first CSS framework |
| UI Components | shadcn/ui + Radix UI | — | Pre-built accessible components |
| Charts | Recharts | 2 | Bar chart on Dashboard |
| Animations | Framer Motion | 12 | Fade/slide transitions |
| Routing (Frontend) | Wouter | 3 | URL-to-page mapping |
| Data Fetching | TanStack Query | 5 | Caching & synchronisation |
| API Framework | Express | 5 | HTTP server and routing |
| Database | PostgreSQL | 15+ | Relational data store |
| ORM | Drizzle ORM | 0.45 | Type-safe database queries |
| DB Migrations | Drizzle Kit | 0.31 | Schema push/migrate |
| Validation | Zod | 3.25 | Request/response validation |
| API Contract | OpenAPI 3.1 YAML | — | Single source of truth |
| API Codegen | Orval | 8 | Generates hooks and validators from OpenAPI |
| Backend Bundler | esbuild | 0.27 | Compiles backend to a single file |
| AI Provider | OpenAI | gpt-4o-mini | Chat completions + workflow execution |
| Logging | Pino | 9 | Structured JSON logging |

---

## 4. Repository Layout — The Big Picture

```
workspace/                          ← Root of the monorepo
├── package.json                    ← Root scripts & workspace-wide dev dependencies
├── pnpm-workspace.yaml             ← pnpm workspace config + shared dependency versions
├── tsconfig.json                   ← Root TypeScript project references
├── tsconfig.base.json              ← Shared TypeScript compiler settings
├── replit.md                       ← Project README (run commands, stack, decisions)
├── CODEBASE_GUIDE.md               ← THIS FILE
│
├── lib/                            ← Shared libraries (no UI, no server — pure logic)
│   ├── db/                         ← Database connection + schema definitions
│   ├── api-spec/                   ← OpenAPI YAML + Orval codegen config
│   ├── api-client-react/           ← Auto-generated TanStack Query hooks (DO NOT EDIT)
│   └── api-zod/                    ← Auto-generated Zod validators (DO NOT EDIT)
│
├── artifacts/                      ← Runnable applications
│   ├── api-server/                 ← Express REST API (the backend)
│   └── gruve-platform/             ← React SPA (the frontend)
│
└── scripts/                        ← Post-merge maintenance scripts
```

**Key rule:** The `lib/` packages are consumed by both `artifacts/`. The code flows in one direction only:

```
lib/api-spec (source of truth)
    ↓ codegen (orval)
lib/api-client-react  +  lib/api-zod
    ↓                          ↓
artifacts/gruve-platform   artifacts/api-server
    (frontend uses hooks)   (backend uses validators)
```

---

## 5. Setup & Running Locally (Step-by-Step)

### Prerequisites

Before you start, you need these installed on your computer:

1. **Node.js 20 or later** — Download from https://nodejs.org (choose the LTS version)
2. **pnpm** — After installing Node.js, open a terminal and run:
   ```bash
   npm install -g pnpm
   ```
3. **PostgreSQL** — A running PostgreSQL database server. You can:
   - Install it locally: https://www.postgresql.org/download/
   - Use a free cloud database: https://neon.tech or https://supabase.com
4. **An OpenAI API key** — Sign up at https://platform.openai.com and create an API key under "API Keys"

### Step 1 — Clone / Download the Code

If you downloaded a zip file, unzip it. If you cloned from git:

```bash
git clone <your-repo-url>
cd workspace
```

### Step 2 — Install Dependencies

```bash
pnpm install
```

This reads the `pnpm-workspace.yaml` and `package.json` files and downloads all required packages for every sub-project at once. It may take 1–3 minutes the first time.

### Step 3 — Create Your Environment Variables

Environment variables are configuration values that live outside the code — they contain secrets like API keys.

Create a file named `.env` in the **root** of the workspace:

```bash
# .env  (create this file manually — never commit it to git)

# Your PostgreSQL connection string
# Format: postgresql://USERNAME:PASSWORD@HOST:PORT/DATABASE_NAME
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/gruve_platform

# Your OpenAI API key (starts with sk-)
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

> **Note for Replit users:** These are set as Replit Secrets, not a `.env` file. The app reads them automatically.

### Step 4 — Push the Database Schema

This creates all the tables in your PostgreSQL database (projects, chat sessions, documents, etc.):

```bash
pnpm --filter @workspace/db run push
```

You should see output confirming each table was created. This is safe to run multiple times — it only creates tables that don't already exist.

### Step 5 — Start the Backend (API Server)

Open a terminal window and run:

```bash
pnpm --filter @workspace/api-server run dev
```

The API server will:
1. Compile the TypeScript source code to JavaScript (takes ~5 seconds)
2. Start listening on port **8080** (or whatever `PORT` is set to)

You'll see: `Server listening { port: 8080 }`

### Step 6 — Start the Frontend (React App)

Open a **second** terminal window and run:

```bash
pnpm --filter @workspace/gruve-platform run dev
```

Vite will start and print a URL like `http://localhost:5173`. Open that URL in your browser.

### Step 7 — Use the App

Navigate to the URL Vite printed. You should see the Gruve dashboard. Both terminal windows must stay open while you use the app.

---

## 6. Every Command You Need

All commands should be run from the **root** of the workspace (the `workspace/` folder).

### Development

| Command | What it does |
|---|---|
| `pnpm install` | Install all packages for all sub-projects |
| `pnpm --filter @workspace/api-server run dev` | Build and start the API server (backend) in development mode |
| `pnpm --filter @workspace/gruve-platform run dev` | Start the React frontend with hot-reload |

### Type Checking

| Command | What it does |
|---|---|
| `pnpm run typecheck` | Check all TypeScript types across the entire monorepo |
| `pnpm run typecheck:libs` | Check types for just the shared libraries (`lib/`) — run this after changing any schema file |

### Database

| Command | What it does |
|---|---|
| `pnpm --filter @workspace/db run push` | Push the current schema to your PostgreSQL database (creates or updates tables) |
| `pnpm --filter @workspace/db run push-force` | Force push — will drop and recreate tables if needed (⚠️ deletes data) |

### Code Generation

| Command | What it does |
|---|---|
| `pnpm --filter @workspace/api-spec run codegen` | Re-generate all API hooks and Zod validators from the OpenAPI YAML. Run this after changing `lib/api-spec/openapi.yaml` |

### Building for Production

| Command | What it does |
|---|---|
| `pnpm run build` | Full typecheck + build everything (backend bundle + frontend static files) |
| `pnpm --filter @workspace/api-server run build` | Build only the API server (outputs to `artifacts/api-server/dist/`) |
| `pnpm --filter @workspace/gruve-platform run build` | Build only the frontend (outputs to `artifacts/gruve-platform/dist/public/`) |

### Running in Production

| Command | What it does |
|---|---|
| `pnpm --filter @workspace/api-server run start` | Start the pre-built API server (must run `build` first) |
| `pnpm --filter @workspace/gruve-platform run serve` | Serve the pre-built frontend (must run `build` first) |

---

## 7. File-by-File Reference

### 7.1 Root-Level Files

---

#### `package.json`
**What it is:** The root configuration file for the entire monorepo.

**Key contents:**
- `"preinstall"` script — enforces that only `pnpm` (not `npm` or `yarn`) is used
- `"build"` script — runs a full typecheck then builds all sub-projects
- `"typecheck:libs"` — compiles only the shared `lib/` packages
- `"typecheck"` — runs `typecheck:libs` then typechecks all `artifacts/` and `scripts/`
- `devDependencies` — lists `prettier` (code formatter) and `typescript` as tools available to all sub-projects

---

#### `pnpm-workspace.yaml`
**What it is:** Tells pnpm which directories contain sub-projects and sets shared configuration.

**Key sections:**
- `minimumReleaseAge: 1440` — Security measure: pnpm will not install any package that was published less than 1 day (1440 minutes) ago. This protects against supply-chain attacks where malicious code is published and then quickly taken down.
- `packages:` — Lists the three folders that contain sub-projects: `artifacts/*`, `lib/*`, and `scripts/`
- `catalog:` — A central list of pinned dependency versions shared across all sub-projects. Instead of each `package.json` repeating `"react": "19.1.0"`, they reference `"react": "catalog:"` and the version is managed in one place
- `overrides:` — Forces all packages in the dependency tree to use a specific version of a transitive dependency (e.g., ensures the correct `esbuild` version is used everywhere)

---

#### `tsconfig.json` (root)
**What it is:** The root TypeScript configuration that declares all the sub-projects as references.

TypeScript project references allow incremental compilation — only changed packages are recompiled, making the typecheck step much faster.

---

#### `tsconfig.base.json`
**What it is:** Shared TypeScript compiler settings inherited by every sub-project's `tsconfig.json`.

**Key settings:**
- `"strict": true` (via individual strict flags) — Catches common bugs like using a value that might be `null` without checking first
- `"moduleResolution": "bundler"` — Tells TypeScript to resolve imports the same way modern bundlers (Vite, esbuild) do
- `"target": "es2022"` — Compiles to modern JavaScript that Node.js 20+ understands natively
- `"noImplicitAny": true` — Every variable must have a known type; TypeScript won't silently assume `any`

---

#### `replit.md`
**What it is:** A human-readable README tailored for the Replit environment. Contains run commands, stack description, architecture decisions, and known gotchas. This is maintained alongside the code and should be kept up to date.

---

### 7.2 `lib/db` — The Database Layer

This library owns everything related to the database: the connection, the table definitions (schema), and the migration tool configuration.

```
lib/db/
├── package.json          ← Package config; exposes drizzle `db` and all table definitions
├── drizzle.config.ts     ← Tells Drizzle Kit how to connect to the DB and where schemas live
└── src/
    ├── index.ts          ← Creates the DB connection pool and re-exports everything
    └── schema/
        ├── index.ts           ← Barrel: exports all six table definitions
        ├── projects.ts        ← The "projects" table
        ├── chat_sessions.ts   ← The "chat_sessions" table
        ├── messages.ts        ← The "messages" table (individual chat messages)
        ├── documents.ts       ← The "documents" table (knowledge base entries)
        ├── workflows.ts       ← The "workflows" table
        └── workflow_runs.ts   ← The "workflow_runs" table (execution history)
```

---

#### `lib/db/src/index.ts`
**What it does:** Creates and exports the database connection.

```typescript
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
export const db = drizzle(pool, { schema });
```

- Reads `DATABASE_URL` from environment variables. If it's missing, throws an error immediately (explicit failure, not a silent crash).
- Creates a PostgreSQL connection pool (a pool maintains multiple ready-to-use connections for better performance).
- Wraps the pool with Drizzle ORM (`db`), which is the object used everywhere else in the backend to query the database.
- Re-exports all table definitions from `./schema` so backend routes can do `import { db, projectsTable } from "@workspace/db"` in a single import.

---

#### `lib/db/drizzle.config.ts`
**What it does:** Configuration file for Drizzle Kit (the migration/schema-push tool).

Tells Drizzle Kit:
- Where to find the schema files (`./src/schema/index.ts`)
- What database dialect to use (`postgresql`)
- How to connect to the database (`DATABASE_URL` environment variable)

Running `pnpm --filter @workspace/db run push` uses this config to compare the current schema definitions against what's actually in the database, then generates and runs the necessary SQL to bring the database in sync.

---

#### `lib/db/src/schema/projects.ts`
**What it does:** Defines the `projects` table.

| Column | Type | Description |
|---|---|---|
| `id` | auto-incrementing integer | Unique identifier |
| `name` | text, required | Project name (e.g. "Sentinel Zero") |
| `description` | text | Free-form description of what the project does |
| `status` | text | One of: `draft`, `in_progress`, `completed`, `archived` |
| `domain` | text | One of: `cybersecurity`, `customer_experience`, `cloud_infrastructure`, `advanced_tech`, `general` |
| `aiTool` | text | The AI coding tool used: `cursor`, `copilot`, `windsurf`, `bolt`, `v0`, `replit`, `claude`, `custom` |
| `vibeScore` | integer (0–100) | Momentum/health score; assigned randomly at creation, can be updated |
| `stackTags` | text array | Technology tags (e.g. `["React", "Python", "LangChain"]`) |
| `createdAt` | timestamp | When the project was created |
| `updatedAt` | timestamp | Automatically updated whenever the row changes |

Also exports `insertProjectSchema` (a Zod schema for validating new project data) and TypeScript types.

---

#### `lib/db/src/schema/chat_sessions.ts`
**What it does:** Defines the `chat_sessions` table — a container for a conversation.

| Column | Type | Description |
|---|---|---|
| `id` | auto-incrementing integer | Unique identifier |
| `title` | text | Session display name (e.g. "Session 42") |
| `projectId` | integer, nullable | Optional link to a project |
| `createdAt` | timestamp | When the session was created |

Each session can have many messages (stored in the `messages` table).

---

#### `lib/db/src/schema/messages.ts`
**What it does:** Defines the `messages` table — each individual message in a chat session.

| Column | Type | Description |
|---|---|---|
| `id` | auto-incrementing integer | Unique identifier |
| `sessionId` | integer | Which chat session this message belongs to |
| `role` | text | Either `"user"` (what the human typed) or `"assistant"` (what the AI replied) |
| `content` | text | The actual text of the message |
| `createdAt` | timestamp | When the message was sent |

---

#### `lib/db/src/schema/documents.ts`
**What it does:** Defines the `documents` table — knowledge base entries.

| Column | Type | Description |
|---|---|---|
| `id` | auto-incrementing integer | Unique identifier |
| `title` | text | Document title (e.g. "Q3 Security Posture") |
| `content` | text | The full text content of the document |
| `status` | text | Always `"processed"` after successful ingestion |
| `chunkCount` | integer | Number of 500-character chunks the content was split into |
| `tags` | text array | Searchable tags (e.g. `["security", "compliance"]`) |
| `createdAt` | timestamp | When the document was added |

**How chunk count is calculated:** `Math.max(1, Math.ceil(content.length / 500))`. So a 1,200-character document has 3 chunks. This is a display metric — the actual search uses simple keyword matching, not vector embeddings.

---

#### `lib/db/src/schema/workflows.ts`
**What it does:** Defines the `workflows` table — a named, multi-step AI automation pipeline.

| Column | Type | Description |
|---|---|---|
| `id` | auto-incrementing integer | Unique identifier |
| `name` | text | Workflow name (e.g. "Threat Intel Digest") |
| `description` | text | What this workflow does |
| `status` | text | `idle`, `running`, `completed`, or `failed` |
| `steps` | JSON array | Ordered list of step objects (see below) |
| `runCount` | integer | Total number of times this workflow has been executed |
| `lastRunAt` | timestamp, nullable | When the workflow was last run |
| `createdAt` | timestamp | When the workflow was created |

**Step object shape:**
```json
{
  "id": "step-1",
  "name": "Research Phase",
  "type": "llm_prompt",
  "prompt": "Summarise the latest threats to cloud infrastructure..."
}
```

Step types: `llm_prompt`, `rag_search`, `code_gen`, `review`, `summarize`

---

#### `lib/db/src/schema/workflow_runs.ts`
**What it does:** Defines the `workflow_runs` table — a log of every time a workflow was executed.

| Column | Type | Description |
|---|---|---|
| `id` | auto-incrementing integer | Unique identifier |
| `workflowId` | integer | Which workflow was run |
| `status` | text | `running`, `completed`, or `failed` |
| `output` | text | The final output from the last step |
| `stepOutputs` | JSON array | Each step's AI output: `[{ stepId, stepName, output }]` |
| `startedAt` | timestamp | When execution began |
| `completedAt` | timestamp, nullable | When execution finished (null if still running) |

---

#### `lib/db/src/schema/index.ts`
**What it does:** A barrel file that re-exports all six table definitions in one place.

```typescript
export * from "./projects";
export * from "./chat_sessions";
export * from "./messages";
export * from "./documents";
export * from "./workflows";
export * from "./workflow_runs";
```

**⚠️ Important gotcha:** After editing this file (adding or removing a table export), you must run `pnpm run typecheck:libs` before running any artifact-level typecheck. TypeScript's incremental compiler caches the compiled output; without rebuilding the libs, other packages will get a stale cache and report "no exported member" errors.

---

### 7.3 `lib/api-spec` — The API Contract

```
lib/api-spec/
├── package.json       ← Exposes the "codegen" script; depends on Orval
├── orval.config.ts    ← Tells Orval how to generate code from the YAML
└── openapi.yaml       ← THE single source of truth for every API endpoint
```

---

#### `lib/api-spec/openapi.yaml`
**What it is:** The central API specification in OpenAPI 3.1 format. This file is the contract between the frontend and backend.

**What it defines:**
- Every API URL path and HTTP method (GET, POST, PATCH, DELETE)
- What data each endpoint accepts (request body shapes)
- What data each endpoint returns (response shapes)
- All data models (Project, ChatSession, Message, Document, Workflow, WorkflowRun, etc.)

**Why this approach matters:** Instead of writing the same type definitions three times (in the backend, in the frontend, and in the validator), you write them once here. Running `codegen` automatically updates the frontend hooks and the backend validators to match.

**Tags (groups of endpoints):**
- `health` — Server health check
- `dashboard` — Metrics and activity feed
- `projects` — CRUD for AI projects
- `chat` — Chat sessions and messages
- `documents` — Knowledge base management
- `workflows` — Workflow creation and execution

---

#### `lib/api-spec/orval.config.ts`
**What it is:** Configuration for Orval — the tool that reads `openapi.yaml` and generates TypeScript code.

**Two outputs are generated:**

1. **`api-client-react`** — TanStack Query hooks for every endpoint (e.g. `useListProjects()`, `useCreateProject()`, `useSendMessage()`). Generated into `lib/api-client-react/src/generated/`.

2. **`api-zod`** — Zod validation schemas for every request/response body (e.g. `CreateProjectBody`, `SendMessageBody`). Generated into `lib/api-zod/src/generated/`.

The codegen uses `lib/api-client-react/src/custom-fetch.ts` as the underlying HTTP transport — all generated hooks call this function to make the actual network request.

---

### 7.4 `lib/api-client-react` — The Generated Frontend Hooks

```
lib/api-client-react/
├── package.json
└── src/
    ├── index.ts           ← Re-exports everything for consumers
    ├── custom-fetch.ts    ← The HTTP fetch wrapper (hand-written, not generated)
    └── generated/         ← AUTO-GENERATED — do not edit these files manually
        ├── api.ts
        ├── dashboard/
        ├── projects/
        ├── chat/
        ├── documents/
        └── workflows/
```

---

#### `lib/api-client-react/src/custom-fetch.ts`
**What it does:** A robust wrapper around the browser's built-in `fetch` function. All generated hooks call this instead of calling `fetch` directly.

**Key features:**
- **Base URL support:** Can prepend a base URL to all requests (useful when running on different domains)
- **Auth token support:** Can attach a Bearer token to every request (for future authentication features)
- **Smart response parsing:** Automatically detects whether to parse the response as JSON, text, or binary
- **Typed errors:** HTTP errors (4xx, 5xx) are thrown as `ApiError` objects with `.status`, `.statusText`, and `.data` properties, making error handling in the UI clean and consistent
- **BOM stripping:** Removes the UTF-8 byte order mark that some servers add to responses, which would otherwise break JSON parsing

---

### 7.5 `lib/api-zod` — The Generated Validators

```
lib/api-zod/
└── src/
    ├── index.ts        ← Re-exports all validators
    └── generated/      ← AUTO-GENERATED — do not edit
```

Contains Zod schemas for every request body and query parameter defined in `openapi.yaml`. The API server imports these to validate incoming requests before processing them.

**Example usage in a route:**
```typescript
const parsed = CreateProjectBody.safeParse(req.body);
if (!parsed.success) {
  res.status(400).json({ error: parsed.error.message });
  return;
}
// parsed.data is now guaranteed to match the expected shape
```

---

### 7.6 `artifacts/api-server` — The Backend

```
artifacts/api-server/
├── package.json         ← Dependencies (Express, OpenAI, Pino, etc.)
├── build.mjs            ← esbuild configuration for bundling
└── src/
    ├── index.ts         ← Entry point: reads PORT, starts the HTTP server
    ├── app.ts           ← Creates the Express app, registers middleware and routes
    └── routes/
        ├── index.ts     ← Mounts all route handlers under /api
        ├── health.ts    ← GET /api/healthz
        ├── dashboard.ts ← GET /api/dashboard/metrics, GET /api/dashboard/activity
        ├── projects.ts  ← Full CRUD for /api/projects
        ├── chat.ts      ← Chat sessions + OpenAI integration
        ├── documents.ts ← Knowledge base CRUD + search
        └── workflows.ts ← Workflow CRUD + OpenAI execution
```

---

#### `artifacts/api-server/src/index.ts`
**What it does:** The entry point for the server process.

1. Reads the `PORT` environment variable. If it's missing or not a valid number, throws immediately — the server will not start in a broken state.
2. Calls `app.listen(port, callback)` to start the HTTP server.
3. Logs the port number on successful startup.

---

#### `artifacts/api-server/src/app.ts`
**What it does:** Configures the Express application and registers global middleware.

**Middleware registered (in order):**
1. **Pino HTTP logger** — Logs every HTTP request and response to the console as structured JSON. URL query strings are stripped from logs for cleaner output.
2. **CORS** — Allows the frontend (on a different port/domain during development) to call the API.
3. **`express.json()`** — Automatically parses incoming request bodies as JSON.
4. **`express.urlencoded()`** — Parses form-encoded request bodies.
5. **Router** — Mounts all route handlers under the `/api` prefix, so every API URL starts with `/api/...`.

---

#### `artifacts/api-server/build.mjs`
**What it does:** The build script that uses esbuild to compile the TypeScript source code into a single bundled JavaScript file.

**Key settings:**
- `entryPoints: ["src/index.ts"]` — Starts from the main entry point and follows all imports
- `bundle: true` — Includes all imported packages in the output file (no separate `node_modules` needed at runtime)
- `format: "esm"` — Output is modern ES module format
- `outdir: "dist"` — Output goes to the `dist/` folder
- `external: [...]` — A long list of packages that should NOT be bundled (because they use native code or dynamic loading that esbuild can't handle)
- `sourcemap: "linked"` — Generates source maps so error stack traces point to the original TypeScript files, not the compiled output
- The banner adds `require`/`__filename`/`__dirname` compatibility for CommonJS packages that are wrapped inside the ESM bundle

---

#### `artifacts/api-server/src/routes/index.ts`
**What it does:** Imports all route handlers and registers them on a single Express router. The root `app.ts` mounts this router at `/api`, so all routes automatically get the `/api` prefix.

---

#### `artifacts/api-server/src/routes/health.ts`
**What it does:** Implements `GET /api/healthz`.

Returns `{ "status": "ok" }` — used by monitoring tools and load balancers to check if the server is alive.

---

#### `artifacts/api-server/src/routes/dashboard.ts`
**What it does:** Implements two endpoints that power the Dashboard page.

**`GET /api/dashboard/metrics`**
Runs parallel database queries to aggregate:
- Total projects and active projects (status = `in_progress`)
- Total documents, workflows, completed workflow runs, chat sessions
- Average vibe score across all projects
- Project count grouped by domain (for the bar chart)

All counts are returned as a single JSON object.

**`GET /api/dashboard/activity`**
Fetches the 5 most recent projects, 5 most recent messages, 3 most recent documents, and 3 most recent workflow runs. Combines them into a unified activity feed, sorted by timestamp (newest first), and returns the 15 most recent items.

---

#### `artifacts/api-server/src/routes/projects.ts`
**What it does:** Full CRUD (Create, Read, Update, Delete) for projects.

| Endpoint | What it does |
|---|---|
| `GET /api/projects` | List all projects; optionally filter by `?status=` or `?domain=` |
| `POST /api/projects` | Create a new project; validates body with `CreateProjectBody` Zod schema |
| `GET /api/projects/:id` | Get a single project by ID; returns 404 if not found |
| `PATCH /api/projects/:id` | Partially update a project (only fields present in the body are updated) |
| `DELETE /api/projects/:id` | Delete a project; returns 204 (No Content) on success |
| `GET /api/projects/stats/by-domain` | Return project counts grouped by domain (used by the dashboard chart) |

**`toProject()` helper:** A private function that converts a raw database row into the clean JSON shape returned to the client (converts dates to ISO strings, ensures `stackTags` is always an array not null).

---

#### `artifacts/api-server/src/routes/chat.ts`
**What it does:** Manages chat sessions and handles the real AI conversation.

| Endpoint | What it does |
|---|---|
| `GET /api/chat/sessions` | List all sessions; optionally filter by `?projectId=` |
| `POST /api/chat/sessions` | Create a new empty session |
| `GET /api/chat/sessions/:id` | Get a session with all its messages |
| `DELETE /api/chat/sessions/:id` | Delete a session and all its messages |
| `POST /api/chat/sessions/:id/messages` | **The core AI endpoint** — send a message and get an AI response |

**How `POST /api/chat/sessions/:id/messages` works (step by step):**

1. Validates the request body using the `SendMessageBody` Zod schema.
2. Saves the user's message to the `messages` table with `role: "user"`.
3. Fetches the **entire conversation history** so far from the database (all previous messages in this session, ordered by time).
4. Formats the history as a list of `{ role, content }` objects that OpenAI understands.
5. Prepends a **system message** that gives the AI its personality and context: it knows it's an expert AI engineering assistant for Gruve, specialising in cybersecurity, customer experience, cloud infrastructure, and advanced AI. It understands vibe coding tools.
6. Calls OpenAI's `gpt-4o-mini` model with the full conversation history.
7. If OpenAI fails (network error, rate limit, etc.), returns a `502` error — never a silent failure.
8. Saves the AI's response to the `messages` table with `role: "assistant"`.
9. Returns the AI message as JSON.

**Why full history is sent every time:** AI models have no memory between requests. To maintain a coherent conversation, the entire history must be sent with every new message. This is standard practice for chat applications.

---

#### `artifacts/api-server/src/routes/documents.ts`
**What it does:** Manages the knowledge base.

| Endpoint | What it does |
|---|---|
| `GET /api/documents` | List all documents, newest first |
| `POST /api/documents` | Add a document; calculates chunk count automatically |
| `GET /api/documents/:id` | Get a single document (includes full content) |
| `DELETE /api/documents/:id` | Delete a document |
| `GET /api/documents/search?q=` | Search documents by keyword |

**How search works:**
- Converts the query to lowercase.
- Uses PostgreSQL's `ILIKE` operator to do a case-insensitive search across both `title` and `content` columns.
- Returns up to 20 matches.
- For each match, extracts a 160-character excerpt around the first occurrence of the search term (with `...` padding).
- Assigns `relevanceScore: 0.9` if the term was found in the content, `0.5` if it was only matched in metadata.

This is keyword search, not AI-powered semantic search. It's fast and simple but won't find "car" when you search "vehicle".

---

#### `artifacts/api-server/src/routes/workflows.ts`
**What it does:** Manages agentic workflows and executes them.

| Endpoint | What it does |
|---|---|
| `GET /api/workflows` | List all workflows |
| `POST /api/workflows` | Create a new workflow (with steps) |
| `GET /api/workflows/:id` | Get a single workflow |
| `PATCH /api/workflows/:id` | Update a workflow's name, description, or steps |
| `DELETE /api/workflows/:id` | Delete a workflow and all its run history |
| `POST /api/workflows/:id/run` | **Execute the workflow** — runs all steps sequentially |
| `GET /api/workflows/:id/runs` | Get the run history for a workflow |

**How `POST /api/workflows/:id/run` works (step by step):**

1. Loads the workflow and its steps from the database.
2. Updates the workflow's status to `"running"`.
3. Creates a new `workflow_runs` record with status `"running"`.
4. Iterates through each step in order:
   - Builds a prompt that includes the outputs of all previous steps as context.
   - Sends the prompt to GPT-4o-mini.
   - Stores the output.
5. Updates the run record with status `"completed"`, all step outputs, and the final output.
6. Updates the workflow record: increments `runCount`, updates `lastRunAt`.
7. Returns the completed run.
8. If any step fails (OpenAI error), marks the run and workflow as `"failed"`.

**Important limitation:** The entire execution happens synchronously inside one HTTP request. If a workflow has 5 steps each taking 3 seconds, the HTTP call will take 15+ seconds before responding. For prototyping this is acceptable; a production system would use background jobs.

---

### 7.7 `artifacts/gruve-platform` — The Frontend

```
artifacts/gruve-platform/
├── package.json         ← Frontend dependencies
├── vite.config.ts       ← Vite build/dev server configuration
├── index.html           ← HTML entry point
└── src/
    ├── main.tsx         ← Mounts the React app into the HTML
    ├── App.tsx          ← Root component: sets up routing and global providers
    ├── index.css        ← Global CSS (Tailwind directives + CSS custom properties)
    ├── lib/
    │   └── utils.ts     ← `cn()` helper for merging Tailwind class names
    ├── pages/           ← One file per page/route
    │   ├── dashboard.tsx
    │   ├── projects.tsx
    │   ├── project-detail.tsx
    │   ├── chat.tsx
    │   ├── knowledge-base.tsx
    │   ├── workflows.tsx
    │   ├── settings.tsx
    │   └── not-found.tsx
    └── components/
        ├── layout/
        │   ├── layout.tsx   ← Wrapper component: sidebar + main content area
        │   └── sidebar.tsx  ← Left navigation sidebar
        └── ui/              ← shadcn/ui components (Button, Card, Dialog, Input, etc.)
```

---

#### `artifacts/gruve-platform/vite.config.ts`
**What it does:** Configures the Vite development server and production build.

**Key settings:**
- `base: basePath` — Sets the URL path prefix (e.g. `/gruve-platform/`) so all asset URLs are correct when deployed behind a reverse proxy
- `plugins` — React JSX transform, Tailwind CSS, Replit error overlay (dev-only)
- `resolve.alias` — `@` maps to `src/` so you can write `import { cn } from "@/lib/utils"` instead of long relative paths
- `server.allowedHosts: true` — Allows requests from any hostname (required for Replit's proxy to work)
- `build.outDir` — Production build outputs to `dist/public/`

---

#### `artifacts/gruve-platform/src/App.tsx`
**What it does:** The root of the React component tree.

Sets up three global providers that wrap the entire app:
1. **`QueryClientProvider`** — Makes TanStack Query available to all child components (manages data fetching, caching, and background refetching)
2. **`TooltipProvider`** — Required by shadcn/ui tooltip components
3. **`WouterRouter`** — Client-side router that maps URL paths to page components

**Route table:**
| URL | Component |
|---|---|
| `/` | `Dashboard` |
| `/projects` | `Projects` |
| `/projects/:id` | `ProjectDetail` |
| `/chat` | `Chat` |
| `/knowledge-base` | `KnowledgeBase` |
| `/workflows` | `Workflows` |
| `/settings` | `SettingsPage` |
| (anything else) | `NotFound` |

---

#### `artifacts/gruve-platform/src/components/layout/layout.tsx`
**What it does:** A wrapper component that adds the sidebar and page chrome to every page.

Structure:
```
<div class="flex">
  <Sidebar />          ← Always visible on the left
  <main>
    <ambient-glow />   ← Decorative blurred colour blobs
    <children />       ← The actual page content goes here
  </main>
</div>
```

Every page component is wrapped in `<Layout>` so the sidebar navigation is always present.

---

#### `artifacts/gruve-platform/src/lib/utils.ts`
**What it does:** Exports the `cn()` utility function — a combination of `clsx` and `tailwind-merge`.

`cn()` lets you merge Tailwind class names intelligently. For example:
```typescript
cn("p-4 text-red-500", isActive && "text-blue-500")
// → "p-4 text-blue-500"  (blue wins, red is removed because tailwind-merge knows they conflict)
```

This is used throughout every component to conditionally apply styles.

---

#### `artifacts/gruve-platform/src/pages/dashboard.tsx`
See Section 8.1 for the user-facing description.

**Technical implementation:**
- Calls `useGetDashboardMetrics()` and `useGetDashboardActivity()` — both are generated TanStack Query hooks that fetch from `/api/dashboard/metrics` and `/api/dashboard/activity`.
- While loading, shows a spinning loader with "INITIALIZING DASHBOARD..." text.
- The four stat cards (Active Projects, Total Documents, Workflow Runs, Vibe Score Avg) are rendered from an array of config objects, making them easy to add/remove.
- The bar chart uses Recharts `<BarChart>` with a custom tooltip component (`CustomTooltip`) that shows the domain name and count.
- Each bar gets a colour from the CSS custom property system (`hsl(var(--chart-1))` through `--chart-5)`), so the chart respects the theme.
- Framer Motion's `<motion.div>` adds staggered fade-in animations to each stat card.
- The activity feed shows up to 6 items. Each item has a pulsing dot and a vertical connector line linking items together.

---

#### `artifacts/gruve-platform/src/pages/projects.tsx`
See Section 8.2 for the user-facing description.

**Technical implementation:**
- `useListProjects()` — fetches all projects from `GET /api/projects`.
- `useCreateProject()` — posts to `POST /api/projects`.
- Local state manages the search term and dialog open/close.
- `filteredProjects` is derived from the full list by filtering on name and description using `.toLowerCase().includes()`.
- After creating a project, `queryClient.invalidateQueries({ queryKey: ["/api/projects"] })` forces a background refetch so the new project appears immediately.
- Project cards link to `/projects/:id` using Wouter's `<Link>` component.
- The vibe score is randomly assigned between 40 and 80 at creation: `Math.floor(Math.random() * 40) + 40`.

---

#### `artifacts/gruve-platform/src/pages/project-detail.tsx`
See Section 8.3 for the user-facing description.

**Technical implementation:**
- Reads the `:id` parameter from the URL using Wouter's `useParams()`.
- `useGetProject()` and `useListChatSessions({ projectId })` fetch the project data and linked chat sessions.
- Shows a large "Vibe Score" number in the right sidebar.
- The "Related Knowledge" card is a placeholder (always shows "NO DOCUMENTS LINKED") — document-to-project linking is a future feature.

---

#### `artifacts/gruve-platform/src/pages/chat.tsx`
See Section 8.4 for the user-facing description.

**Technical implementation:**
- `activeSessionId` (local React state) tracks which session is currently open. On first load, automatically selects the first session in the list.
- `useGetChatSession(id)` re-fetches whenever the active session changes.
- The message list auto-scrolls to the bottom after every new message using a `useRef` on a trailing `<div>`.
- `sendMessage.isPending` is `true` while waiting for the OpenAI response — during this time, a "GENERATING_RESPONSE..." indicator with a spinning icon appears and the input field is disabled.
- If sending fails (e.g. OpenAI is unavailable), `onError` restores the user's typed message so they don't lose it and can retry.
- User messages are styled with a right-aligned layout and a cyan border; assistant messages are left-aligned with a purple border.

---

#### `artifacts/gruve-platform/src/pages/knowledge-base.tsx`
See Section 8.5 for the user-facing description.

**Technical implementation:**
- `useListDocuments()` — fetches all documents from `GET /api/documents`.
- `useSearchDocuments({ q })` — fetches search results from `GET /api/documents/search?q=`. Only activates when the debounced search query is longer than 2 characters.
- **Debouncing:** A 500ms timer delays the search API call until the user stops typing. This prevents sending a new request on every single keystroke.
- `useGetDocument(id)` — fetches the full document when one is selected (click on a row).
- The layout switches between a full-width list and a 50/50 split (list + detail panel) based on whether `selectedDocId` is set.
- Document deletion uses `e.stopPropagation()` to prevent the delete click from also triggering the row selection.
- Content in the detail panel is rendered inside a `<pre>` tag to preserve whitespace/newlines, as plain text (not HTML). This prevents XSS attacks.

---

#### `artifacts/gruve-platform/src/pages/workflows.tsx`
See Section 8.6 for the user-facing description.

**Technical implementation:**
- `useListWorkflows()` — fetches all workflows from `GET /api/workflows`.
- `useRunWorkflow()` — posts to `POST /api/workflows/:id/run`.
- Each workflow is displayed as a card with a vertical timeline showing its steps. A thin vertical line connects step icons, giving the appearance of a flow diagram.
- Step icons are selected from the `stepIcons` map based on `step.type`.
- `runWorkflow.isPending` disables all EXECUTE buttons while any workflow is running (since only one can run at a time from this UI).
- After a successful run, invalidates the workflows query so `runCount` and `lastRunAt` update.

---

#### `artifacts/gruve-platform/src/pages/settings.tsx`
See Section 8.7 for the user-facing description.

**Technical implementation:**
- Currently a mostly static UI — the API key inputs and toggle switches do not call any API endpoints.
- The OPENAI_API_KEY field shows a masked placeholder value.
- The security toggle switches are styled to look "on" but are `cursor-not-allowed` — they are visual indicators only.
- This page is designed to be wired up to a configuration API in the future.

---

## 8. Page-by-Page User Guide

> This section assumes you know nothing about AI. Every feature is explained as if you're using it for the first time.

### Navigation

On every page, the left sidebar shows the main navigation menu:

```
GRUVE
VIBE PLATFORM
─────────────
MISSION CONTROL
  Dashboard           ← Home — see everything at a glance
  Project Studio      ← Manage your AI projects
  AI Chat             ← Talk to an AI assistant
  Knowledge Base      ← Store and search documents
  Workflows           ← Run automated AI tasks
  System Config       ← Settings
```

Click any item to go to that page. The current page is highlighted with a coloured left border.

---

### 8.1 Dashboard (System Status)

**What is it?** The home page. It gives you a real-time snapshot of everything happening on the platform in one view.

**What you see:**

1. **Four stat cards at the top:**
   - **Active Projects** — How many projects are currently in progress (not draft, not completed)
   - **Total Documents** — How many documents are stored in your knowledge base
   - **Workflow Runs** — How many workflow executions have been completed successfully
   - **Vibe Score Avg** — The average "vibe score" across all your projects (0–100)

2. **Domain Distribution bar chart** — A colour-coded bar chart showing how many projects you have in each category (Cybersecurity, Customer Experience, Cloud Infrastructure, Advanced Tech). This helps you see where your team's AI efforts are focused.

3. **Live Activity Feed** — A scrolling list of recent events across the entire platform: projects that were updated, chat messages that were sent, documents that were added, and workflow runs that were executed. Each item shows what happened, which item it happened to, and the exact time.

**How to use it:**

> *Example:* You just arrived at work. You open the dashboard and see: Active Projects = 3, a new document was added to the knowledge base 2 minutes ago by a colleague, and a workflow run completed at 08:32. You immediately know what's happening without checking email.

The dashboard auto-loads when you open the app. There's nothing to click or configure — just read and observe.

---

### 8.2 Project Studio

**What is it?** Your list of AI prototype projects. Each project represents one AI thing your team is building — a chatbot, an automated tool, a data analyser, etc.

**What you see:**
- A search bar at the top
- A grid of cards, one per project
- Each card shows the project name, description, domain (colour-coded), status, AI tool being used, and vibe score

**How to use it:**

> *Example — Creating a project:*
> 1. Click the **"New Prototype"** button in the top right.
> 2. A dialog box (popup) appears with a form.
> 3. Fill in:
>    - **PROJECT_NAME:** "SecureChat AI" (what you're building)
>    - **DESCRIPTION:** "An AI-powered chat assistant for our security team that can answer compliance questions"
>    - **DOMAIN:** Select "cybersecurity" from the dropdown
>    - **AI_TOOL:** Select "cursor" (the AI coding tool your team is using)
> 4. Click **"DEPLOY PROTOTYPE"**.
> 5. The dialog closes and your new project card appears in the grid.

> *Example — Finding a project:*
> You have 15 projects. Type "security" in the search bar. The grid immediately filters to show only projects whose name or description contains "security".

> *Example — Opening a project:*
> Click on any project card. You'll be taken to the Project Detail page for that project.

**Status indicators:**
- 🔵 Pulsing blue dot = IN_PROGRESS (actively being worked on)
- 🟢 Green dot = COMPLETED
- ⚫ Grey dot = DRAFT (not started yet)

---

### 8.3 Project Detail

**What is it?** A deep-dive view for a single project. Shows all the details about one specific project.

**What you see:**
- **Back arrow** in the top left — click to return to Project Studio
- **Mission Overview card** — Shows the full description, tech stack tags, AI tool, and last-updated timestamp
- **Linked AI Sessions card** — Shows any AI chat conversations that were started in the context of this project
- **Vibe Score** — A large number (0–100) displayed prominently on the right. Higher is better. It represents the project's overall health and momentum.
- **Related Knowledge** — Placeholder for future document-linking feature

**How to use it:**

> *Example:*
> You click on the "SecureChat AI" project card. The detail page loads and you see:
> - Description: your full project description
> - Vibe Score: 67 out of 100
> - Linked AI Sessions: two chat sessions your colleague started while working on this project
>
> You click "NEW SESSION" to start a new AI chat conversation linked to this project.

---

### 8.4 AI Chat

**What is it?** A real AI chatbot powered by OpenAI's GPT-4o-mini model. You can have a genuine back-and-forth conversation with an AI assistant that specialises in AI engineering topics.

**What does the AI know?** The AI is set up as an expert in:
- Building AI-powered applications (chatbots, automation, data tools)
- Cybersecurity AI
- Cloud infrastructure AI
- Customer experience AI
- "Vibe coding" — using AI tools like Cursor, Copilot, Windsurf, Bolt, and v0 to build software faster

**What you see:**
- **Left panel — Sessions list:** Your conversation history. Each session is a separate conversation. Click any session to open it.
- **Right panel — Chat area:** The actual conversation. Your messages appear on the right (cyan border), the AI's replies appear on the left (purple border).
- **Message input** at the bottom of the right panel.

**How to use it:**

> *Example — Starting a new conversation:*
> 1. Click the **"+"** button at the top of the sessions list.
> 2. A new session called "Session 42" (random number) is created and opens automatically.
> 3. The chat area shows "AWAITING_INPUT".
> 4. Type your question in the input field: *"I'm building a RAG chatbot for customer support. What database should I use for storing the embeddings?"*
> 5. Press **Enter** or click the purple send button.
> 6. A spinner appears with "GENERATING_RESPONSE..." while the AI thinks.
> 7. The AI's reply appears in seconds.
> 8. Continue the conversation — the AI remembers everything said in this session.

> *Example — Returning to an old conversation:*
> You had a conversation last week about prompt engineering. Click on that session in the left panel. All the messages from last week are still there — click it and continue where you left off.

**What AI means here (plain English):** When you send a message, your words go to a massive AI system (run by OpenAI, the company behind ChatGPT) that has been trained on an enormous amount of text. It generates a response by predicting what words should come next based on everything you've said in this conversation plus its training. It's not "thinking" the way a human does — it's a very sophisticated pattern matcher — but the results are often genuinely useful for technical questions.

---

### 8.5 Knowledge Base

**What is it?** A document library where you store text-based reference material that the team can search later. Think of it as a shared notebook for your AI projects.

**What you can store:** Any text content — meeting notes, technical specifications, research summaries, API documentation, security policies, etc.

**What you see:**
- A search bar at the top
- A table/list of all stored documents with columns: title, tags, status, and date added
- A detail panel (opens on the right when you click a document)

**How to use it:**

> *Example — Adding a document:*
> 1. Click the green **"INGEST DOCUMENT"** button.
> 2. A dialog appears with three fields:
>    - **TITLE:** "OWASP Top 10 for LLMs 2024" (the name of the document)
>    - **CONTENT_PAYLOAD:** Paste the full text of the document here. Copy and paste from a PDF, Word doc, or website.
>    - **TAGS:** "security, llm, compliance" (comma-separated keywords for easier searching)
> 3. Click **"BEGIN INGESTION"**.
> 4. The dialog closes and the document appears in the list immediately with status "PROCESSED".

> *Example — Searching for something:*
> You need to find a document about "prompt injection" but don't remember its title.
> 1. Type "prompt injection" in the search bar.
> 2. After a 500ms pause, the list updates to show only documents containing "prompt injection" in their title or content.
> 3. You see "OWASP Top 10 for LLMs 2024" appear with an excerpt showing the relevant passage highlighted in context.

> *Example — Reading a document:*
> 1. Click on any document row in the list.
> 2. The page splits into two panels: the list on the left, the document on the right.
> 3. You can see the full content, tags, number of chunks, and the date it was added.
> 4. Click the **×** button (or click the same row again) to close the detail panel.

> *Example — Deleting a document:*
> Hover over a document row. A red trash icon appears on the right side. Click it to delete that document. (No confirmation is asked — be careful!)

**What "chunks" means:** When you add a document, the system calculates how many 500-character sections it would take to cover the full content. A 2,000-character document = 4 chunks. This number is shown as a reference — it indicates roughly how much information the document contains.

---

### 8.6 Agentic Workflows

**What is it?** A way to run multi-step AI tasks automatically, in sequence. Instead of asking the AI one question manually, you define a "pipeline" — a series of steps — and the platform runs them all automatically, passing the output of each step as context to the next.

**What is an "agent"?** In AI terms, an agent is an AI system that can take actions in sequence to accomplish a goal. An agentic workflow is a chain of these AI steps that run without human intervention after you press "Execute".

**What you see:**
- A list of workflow cards, one per workflow
- Each card shows the workflow name, description, step count, run count, and last-run time
- Each step is shown as a node in a vertical timeline
- An **EXECUTE** button on each card

**How to use it:**

> *Example — Understanding a workflow:*
> You see a workflow called "Threat Intel Digest" with 3 steps:
>
> **Step 1 — Market Research** (`llm_prompt`)
> *"Summarise the current threat landscape for cloud infrastructure..."*
>
> **Step 2 — Risk Assessment** (`review`)
> *"Based on the previous summary, identify the top 3 critical risks..."*
>
> **Step 3 — Mitigation Report** (`summarize`)
> *"Create an executive summary of the risks and recommended actions..."*
>
> When you click EXECUTE, the AI:
> 1. Answers Step 1's prompt
> 2. Takes that answer + Step 2's prompt and generates a risk assessment
> 3. Takes both previous outputs + Step 3's prompt and generates a final report

> *Example — Running a workflow:*
> 1. Find the workflow you want to run.
> 2. Click the pink **"EXECUTE"** button on its card.
> 3. The button becomes disabled while the workflow runs (this can take 10–30 seconds depending on how many steps there are and how fast OpenAI responds).
> 4. After it completes, the "Runs" counter on the card increases and "Last run" updates to the current time.

**Step types explained:**
- `llm_prompt` — Send a prompt to the AI and get a text response
- `rag_search` — Search the knowledge base (future: will pass results to AI)
- `code_gen` — Ask the AI to write code
- `review` — Ask the AI to review or critique the previous step's output
- `summarize` — Ask the AI to condense the previous output into a shorter summary

**Note:** Creating new workflows currently requires inserting records directly into the database or using the API. A visual workflow builder UI is a planned future feature.

---

### 8.7 System Configuration (Settings)

**What is it?** A settings page for managing API keys and security policies.

**What you see:**
- **AI Model Providers card:** Shows the OpenAI API key (masked) and a placeholder for an Anthropic API key
- **Security Policies card:** Two policy toggles (Data Residency Enforcement, Strict PII Scrubbing)

**Current state of this page:** Most of this page is a visual prototype — the toggles and "UPDATE" button do not currently save anything. The OpenAI API key is configured via environment variables (not through this UI). This page serves as a design template for future settings functionality.

**PII Scrubbing (plain English):** PII stands for Personally Identifiable Information — names, email addresses, phone numbers, etc. "Scrubbing" means automatically removing or masking this information before it's sent to an AI model, ensuring private data never leaves your organisation.

**Data Residency (plain English):** Ensuring that all data processed by the system stays within a specific geographic region (e.g., US-East-1 = a data centre in Virginia, USA). This is important for regulatory compliance in industries like healthcare and finance.

---

## 9. How Data Flows End-to-End

Here is what happens when a user types a message in the AI Chat and presses send:

```
1. USER types "What is RAG?" and presses Enter
   └─ Chat page (chat.tsx)

2. React calls sendMessage.mutate({ id: sessionId, data: { content: "What is RAG?" } })
   └─ This is a generated TanStack Query mutation hook

3. customFetch() makes an HTTP POST request to /api/chat/sessions/42/messages
   └─ custom-fetch.ts sends { content: "What is RAG?" } as JSON

4. Express receives the request
   └─ api-server/src/app.ts routes it to the /api prefix
   └─ api-server/src/routes/chat.ts handles POST /chat/sessions/:id/messages

5. Zod validates the request body using SendMessageBody
   └─ Ensures "content" is a non-empty string

6. The user's message is saved to the database
   └─ db.insert(messagesTable).values({ sessionId: 42, role: "user", content: "What is RAG?" })

7. The full conversation history is fetched from the database
   └─ All previous messages in session 42, ordered by time

8. OpenAI API is called with:
   - System message: "You are an expert AI engineering assistant for Gruve..."
   - All previous messages (the conversation history)
   - The new user message
   └─ openai.chat.completions.create({ model: "gpt-4o-mini", messages: [...] })

9. OpenAI returns: "RAG stands for Retrieval-Augmented Generation. It's a technique where..."

10. The AI's response is saved to the database
    └─ db.insert(messagesTable).values({ sessionId: 42, role: "assistant", content: "RAG stands for..." })

11. The API server returns the assistant message as JSON
    └─ { id: 99, role: "assistant", content: "RAG stands for...", createdAt: "..." }

12. TanStack Query receives the response and invalidates the session cache
    └─ queryClient.invalidateQueries({ queryKey: getGetChatSessionQueryKey(42) })

13. React refetches the session, now including the new AI message

14. The chat UI re-renders, scrolls to the bottom, and displays the AI's reply
    └─ The user sees the response appear
```

---

## 10. Database Schema Reference

Six tables in the PostgreSQL database:

```
projects
  id           | integer (PK, auto-increment)
  name         | text, not null
  description  | text, not null, default ''
  status       | text: 'draft' | 'in_progress' | 'completed' | 'archived'
  domain       | text: 'cybersecurity' | 'customer_experience' | 'cloud_infrastructure' | 'advanced_tech' | 'general'
  ai_tool      | text: 'cursor' | 'copilot' | 'windsurf' | 'bolt' | 'v0' | 'replit' | 'claude' | 'custom'
  vibe_score   | integer (0-100), default 50
  stack_tags   | text[], default []
  created_at   | timestamptz, default now()
  updated_at   | timestamptz, auto-updated on change

chat_sessions
  id           | integer (PK, auto-increment)
  title        | text, not null
  project_id   | integer, nullable (references projects.id)
  created_at   | timestamptz, default now()

messages
  id           | integer (PK, auto-increment)
  session_id   | integer, not null (references chat_sessions.id)
  role         | text: 'user' | 'assistant'
  content      | text, not null
  created_at   | timestamptz, default now()

documents
  id           | integer (PK, auto-increment)
  title        | text, not null
  content      | text, not null
  status       | text: 'pending' | 'processed' | 'failed', default 'processed'
  chunk_count  | integer, default 1
  tags         | text[], default []
  created_at   | timestamptz, default now()

workflows
  id           | integer (PK, auto-increment)
  name         | text, not null
  description  | text, not null, default ''
  status       | text: 'idle' | 'running' | 'completed' | 'failed'
  steps        | jsonb: [{ id, name, type, prompt }], default []
  run_count    | integer, default 0
  last_run_at  | timestamptz, nullable
  created_at   | timestamptz, default now()

workflow_runs
  id           | integer (PK, auto-increment)
  workflow_id  | integer, not null (references workflows.id)
  status       | text: 'running' | 'completed' | 'failed'
  output       | text (final step's output), default ''
  step_outputs | jsonb: [{ stepId, stepName, output }], default []
  started_at   | timestamptz, default now()
  completed_at | timestamptz, nullable
```

---

## 11. API Endpoint Reference

All endpoints are prefixed with `/api`.

### Health
| Method | Path | Description |
|---|---|---|
| GET | `/healthz` | Returns `{ status: "ok" }` |

### Dashboard
| Method | Path | Description |
|---|---|---|
| GET | `/dashboard/metrics` | Aggregated counts + domain breakdown |
| GET | `/dashboard/activity` | Up to 15 most recent events |

### Projects
| Method | Path | Description |
|---|---|---|
| GET | `/projects` | List all projects (optional `?status=` `?domain=`) |
| POST | `/projects` | Create a project |
| GET | `/projects/:id` | Get one project |
| PATCH | `/projects/:id` | Partially update a project |
| DELETE | `/projects/:id` | Delete a project (204 response) |
| GET | `/projects/stats/by-domain` | Count projects per domain |

### Chat
| Method | Path | Description |
|---|---|---|
| GET | `/chat/sessions` | List all sessions (optional `?projectId=`) |
| POST | `/chat/sessions` | Create a session |
| GET | `/chat/sessions/:id` | Get a session + all its messages |
| DELETE | `/chat/sessions/:id` | Delete session + all messages |
| POST | `/chat/sessions/:id/messages` | Send a message; returns AI reply |

### Documents
| Method | Path | Description |
|---|---|---|
| GET | `/documents` | List all documents |
| POST | `/documents` | Add a document |
| GET | `/documents/:id` | Get one document (full content) |
| DELETE | `/documents/:id` | Delete a document |
| GET | `/documents/search?q=` | Keyword search across title and content |

### Workflows
| Method | Path | Description |
|---|---|---|
| GET | `/workflows` | List all workflows |
| POST | `/workflows` | Create a workflow |
| GET | `/workflows/:id` | Get one workflow |
| PATCH | `/workflows/:id` | Update a workflow |
| DELETE | `/workflows/:id` | Delete workflow + all runs |
| POST | `/workflows/:id/run` | Execute all steps; returns the run result |
| GET | `/workflows/:id/runs` | Run history for a workflow |

---

## 12. Architecture Decisions & Gotchas

### OpenAPI-First Development
The OpenAPI YAML (`lib/api-spec/openapi.yaml`) is the single source of truth. **Never** write API types by hand in the frontend or create Zod validators manually in the backend. Always update the YAML first, then run `pnpm --filter @workspace/api-spec run codegen` to regenerate everything.

### After Changing `lib/db/src/schema/index.ts`
Run `pnpm run typecheck:libs` before running any artifact-level typecheck or starting the server. TypeScript caches compiled library outputs, and a stale cache will produce confusing "no exported member" errors.

### The API Server Builds Before Starting
`pnpm --filter @workspace/api-server run dev` actually runs two steps: `build` (esbuild compilation) then `start`. This takes 5–10 seconds. The production server (`run start`) expects the compiled output in `dist/` to already exist.

### Workflow Runs Are Synchronous and Blocking
When a workflow runs, the HTTP request stays open until all steps finish. For short workflows (2–3 steps), this is fine. For longer ones, the request may time out. A production implementation would use background jobs (a queue like BullMQ) and server-sent events or WebSockets to stream progress back to the UI.

### Document Search Is Keyword-Only
The search in the Knowledge Base uses PostgreSQL `ILIKE` — it finds exact keyword matches (case-insensitive). It will NOT find "vehicle" when you search "car". Adding vector-based semantic search would require an embedding model and a vector store (e.g., pgvector, Pinecone, Weaviate).

### Document Ingestion Is Paste-Only
There is no file upload. Text must be copied and pasted into the Content field. Adding file upload (PDF, DOCX, TXT) is a natural next feature.

### No Authentication
There is no login system. Anyone who can reach the URL can use the app. For a production deployment serving multiple users or teams, an authentication layer (e.g., Clerk, Auth0, Replit Auth) would need to be added.

### XSS Prevention in the Knowledge Base
Document content is rendered inside a `<pre>` tag as plain text. It is explicitly NOT rendered as HTML. This prevents a class of attacks where malicious HTML/JavaScript embedded in a document could execute in a viewer's browser.

### AI Errors Return 502, Not 500
When the OpenAI API call fails in the chat route, the server returns HTTP 502 (Bad Gateway) with `{ error: "AI service unavailable. Please try again." }`. The frontend displays this error and restores the user's typed message so they can retry. This is preferable to a generic 500 error that gives no actionable information.

### Port Configuration
Both the API server and the frontend read their listening port from the `PORT` environment variable. In development on Replit, Replit sets `PORT` automatically. Locally, you can set it manually:

```bash
PORT=8080 pnpm --filter @workspace/api-server run dev
PORT=5173 pnpm --filter @workspace/gruve-platform run dev
```

---

*End of guide. If you find anything unclear or out of date, update this file alongside the code.*
