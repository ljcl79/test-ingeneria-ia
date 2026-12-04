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
pnpm frontend:test:a11y  # Playwright + axe in a real browser (once: pnpm --filter frontend exec playwright install chromium)
pnpm backend:seed        # development posts and users (password codeconnect123)
pnpm backend:dev         # also :build, :lint, :format, :start:prod, :test:watch, :test:cov, :test:e2e

# single test
pnpm backend:test src/users/users.service.spec.ts -t "stores a hash"
pnpm backend:test:e2e test/auth.e2e-spec.ts

# add a dependency to one app
pnpm --filter backend add <pkg>
```

`pnpm build` is the only type check for the frontend (`tsc -b && vite build`).

New app scripts that should be reachable from the root need a `frontend:*` / `backend:*` shortcut in the root `package.json`. `pnpm dev` relies on each app having a script named `dev`.

## Architecture

The frontend calls the backend through the Vite proxy: `/api/*` goes to `http://localhost:3000/*` (prefix stripped; `BACKEND_URL` changes the target), so the backend needs no CORS setup or global route prefix. Requests live in `apps/frontend/src/api/` and are made from pages. The apps share no code or packages.

The backend has user registration (`POST /users`), sign-in (`POST /auth/tokens`, JWT) and the signed-in user (`GET /users/me`), in the `users/` and `auth/` modules. Users have a unique `username` derived from their email, and sign-in takes `email` or `username`. The `posts/` module has the feed (`GET /posts`, `GET /tags`), likes, comments and shares; routes that only personalise for a signed-in visitor use `@Authenticate({ optional: true })`, which still answers 401 to a bad token. Swagger UI is at `/docs` (JSON at `/docs-json`), outside production only.

Users are stored in SQLite through TypeORM (`better-sqlite3`). The file is `DATABASE_PATH` (default `data/app.sqlite`, relative to the working directory, gitignored); e2e tests use `:memory:`. `synchronize` is off: a schema change needs a migration in `src/database/migrations/`, listed in `src/database/database.options.ts`, and is applied on startup. Unit tests get a real repository from `src/database/testing.ts`.

`@nestjs/authentication` registers a global guard: every route needs a bearer token unless marked `@Public()`. `JWT_SECRET` (32 bytes or more) signs tokens; it is required in production and has a development fallback. App-wide setup (validation pipe, Swagger) goes in `src/setup.ts`, which the e2e tests share. Request bodies are validated with Zod through `@Body({ schema })`.

The frontend has the feed (`/`), login (`/login`) and sign-up (`/registro`) pages; `App.tsx` picks one by `window.location.pathname` (no router yet). On a 401 the feed drops the session and carries on anonymously; the access token is kept in `sessionStorage`, or `localStorage` with "Recordarme".

### Frontend

Tailwind v4 runs through `@tailwindcss/vite`; design tokens live in the `@theme` block of `src/index.css`. Vitest + React Testing Library (jsdom, setup in `src/test/setup.ts`, no globals: import `describe/it/expect` from `vitest`) run with `pnpm frontend:test`.

**Atomic design.** Components live in `src/components/`, one folder per component:

- `atoms/`: indivisible UI elements (Button, Input, Label)
- `molecules/`: small groups of atoms with one purpose (SearchField)
- `organisms/`: complete interface sections (Header, ProductList)
- `templates/`: page layouts without real data
- `pages/`: templates filled with data

A component imports only from lower levels. Data fetching belongs in `pages/`.

**Styling.** Use Tailwind utility classes; do not add per-component CSS files.

- The visual language is defined in the theme: colors, fonts (`font-sans` Instrument Sans, `font-display` Mulish, `font-mono` Source Code Pro), type scale (`text-display`, `text-body`, `text-label`, `text-caption`, `text-action`…) and radius by role (`rounded-field`, `rounded-control`, `rounded-panel`, `rounded-card`).
- No arbitrary values (`text-[13px]`, `p-[33px]`, `bg-[#222]`). Use a theme token or the Tailwind scale; if the design needs a new value, add a token to `@theme`.

**Figma.** Get design details through the Figma MCP server. Reuse and extend existing components before creating new ones, and fix differences you find between the code and the design. Figma paddings include the 1px border (`17px` is `px-4` plus the border). Download assets into `public/`; never reference temporary Figma URLs.

**Accessibility.** The bar is WCAG 2.1 level AA.

- Text contrast at least 4.5:1 (3:1 for large text), placeholders included; control borders and focus indicators at least 3:1 (`control-border` token). Accessibility wins over the Figma value.
- Every input has a label; required fields set `required`; errors are text (never color alone) with `role="alert"`, and submitting focuses the first invalid field.
- Everything works by keyboard, in a logical order, with visible focus. Content reflows at 320px and survives forced text spacing.
- Every page sets its own title (`AuthTemplate` does it from `title`).
- Each page has a jsdom axe test (`*.a11y.test.tsx`, helper `src/test/axe.ts`) and is listed in `e2e/a11y.spec.ts`. axe alone misses most of these problems (non-text contrast, announcements, titles), so keep the explicit checks.
- 44×44px targets and 16px body text are recommendations beyond AA, not adopted yet.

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
