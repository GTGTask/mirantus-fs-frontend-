# Candidate workspace — your frontend goes here

This folder is **yours**. Scaffold your application directly in
`candidate/frontend/` and build the **Screening Operations Console** described
in [`../../CASE_STUDY.md`](../../CASE_STUDY.md).

## Get started

1. Scaffold a **Next.js** *or* **Remix** app here (your choice — explain why in
   your `SPEC.md`). For example:
   ```bash
   # from candidate/frontend/
   npx create-next-app@latest .
   # or
   npx create-remix@latest .
   ```
2. Point it at the provided backend at **`http://localhost:4000`**.
3. Start the backend first (see the repo root [`README.md`](../../README.md)):
   ```bash
   cd ../../provided/backend && docker compose up
   ```

## Before you start

- Read the API contract and the **failure switch** in
  [`../../provided/backend/README.md`](../../provided/backend/README.md). The
  failure switch (`x-simulate-failure: true` header, `?simulateFailure=true`, or
  `MUTATION_FAILURE_RATE`) is what you use to demonstrate optimistic-update
  rollback and error states.
- The backend is **provided** — you don't need to modify it.

## What to hand in (all under `candidate/`)

Per [`../../CASE_STUDY.md`](../../CASE_STUDY.md) §4:

- The working **application and tests** (Playwright E2E + Vitest/Jest unit).
- `SPEC.md` — your specification and self-review notes.
- `TASKS.md` — your task decomposition.
- `AI_USAGE.md` — a short, honest account of how you used coding agents.
- A `README.md` with setup / run / test instructions for **your** app.

Required stack (see the brief for the full list): React + TypeScript (strict),
TanStack Query + TanStack Table, Next.js or Remix, Playwright, and Vitest/Jest.
