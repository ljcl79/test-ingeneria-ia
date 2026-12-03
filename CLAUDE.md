# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Layout

pnpm workspace with two apps: `apps/frontend` (React 19 + Vite 8) and `apps/backend` (NestJS 12). The whole workspace is a single git repository at the root; do not run `git init` inside the apps (scaffold with `--skip-git`).

## Commands

Run from the root with pnpm (never npm: there is one `pnpm-lock.yaml`).

```bash
pnpm install
pnpm dev                 # both apps: frontend :5173, backend :3000 (PORT overrides)
pnpm build
pnpm lint                # oxlint in both apps (no ESLint)
pnpm test                # unit tests in both apps

pnpm frontend:dev        # also :build, :lint, :preview, :test, :test:watch
pnpm backend:dev         # also :build, :lint, :format, :start:prod, :test:watch, :test:cov, :test:e2e

# single test
pnpm backend:test src/app.controller.spec.ts -t "Hello World"
pnpm backend:test:e2e test/app.e2e-spec.ts

# add a dependency to one app
pnpm --filter backend add <pkg>
```

`pnpm build` is the only type check for the frontend (`tsc -b && vite build`).

New app scripts that should be reachable from the root need a `frontend:*` / `backend:*` shortcut in the root `package.json`. `pnpm dev` relies on each app having a script named `dev`.

## Architecture

The two apps are independent and not yet connected: the backend has no CORS setup or global route prefix, and Vite has no dev proxy. They share no code or packages.

Both are still close to their generator templates (`AppController` / `AppService` and the Vite demo `App.tsx` are samples).

### Frontend

Tailwind v4 runs through `@tailwindcss/vite`; design tokens (colors `night`, `surface`, `field`, `accent`…, font Prompt) live in the `@theme` block of `src/index.css`. Vitest + React Testing Library (jsdom, setup in `src/test/setup.ts`, no globals: import `describe/it/expect` from `vitest`) run with `pnpm frontend:test`.

**Atomic design.** Components live in `src/components/`, one folder per component:

- `atoms/`: indivisible UI elements (Button, Input, Label)
- `molecules/`: small groups of atoms with one purpose (SearchField)
- `organisms/`: complete interface sections (Header, ProductList)
- `templates/`: page layouts without real data
- `pages/`: templates filled with data

A component imports only from lower levels. Data fetching belongs in `pages/`.

**Styling.** Use Tailwind utility classes; do not add per-component CSS files.

**Tests.** Every component has a test next to it (`Button/Button.tsx`, `Button/Button.test.tsx`) covering its main functionality: what the user sees and can do, not implementation details or class names. A component is not done until its test passes.

### Backend

Read `apps/backend/AGENTS.md` before backend work. NestJS 12 is likely newer than your training data, and that file links the current docs and lists the first-party packages to check before adding a library.

- ESM only: relative imports end in `.js`, and `__dirname` is unavailable (use `import.meta.dirname`).
- Tests run on Vitest, not Jest (`vi.fn()`), with globals enabled. Unit tests are `*.spec.ts` beside the code; e2e tests are `test/*.e2e-spec.ts` with their own config.
- `src/main.ts` bootstraps; `src/app.module.ts` is the root module that imports feature modules.
- Lint is type-aware and treats floating promises as errors.

**REST.** Every endpoint follows REST principles:

- URLs name resources with plural nouns, never verbs: `/users/:id/orders`, not `/getUserOrders`.
- HTTP methods carry the action: `GET` reads (safe), `POST` creates, `PUT` replaces, `PATCH` updates partially, `DELETE` removes. `GET`, `PUT` and `DELETE` are idempotent.
- Status codes match the outcome: `200`, `201` with a `Location` header on creation, `204` with no body, `400`, `401`, `403`, `404`, `409`, `422`, `500`. Never return `200` for an error.
- Requests are stateless: each one carries everything needed to process it, including credentials.
- Representations are JSON, with one error shape across the API. Never expose stack traces or internal details.
- Responses declare cacheability where it applies.
- Collections support pagination, with filtering and sorting through query parameters.
- Responses include links to related resources and available actions (HATEOAS).
- Breaking changes require a new API version.
- Validate all input at the boundary.

## Git

Both apps use [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): description`.

- Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- Scope: `frontend` or `backend`; omit it for root-level changes. Do not mix both apps in one commit unless the change cannot be split.
- Breaking changes: `!` after the scope, or a `BREAKING CHANGE:` footer.

## Environment

Nest 12 tooling declares Node `^22.22.3 || ^24.15.0 || >=26`.
