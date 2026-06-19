# Mirantus Case Study — Frontend (Screening Operations Console)

Welcome, and thanks for taking the time. This repository is your starting point
for the **frontend-leaning fullstack** take-home. You build a small internal
**Screening Operations Console** UI; we provide a working backend so you don't
waste time stubbing an API.

> **Read the full brief in [`CASE_STUDY.md`](./CASE_STUDY.md).** It describes the
> challenge, the required stack, the artefacts to hand in, and how we evaluate.

## Quick start

The backend is a NestJS appointments API that runs locally on **`http://localhost:4000`**.

```bash
# 1. Start the provided backend
cd provided/backend
docker compose up          # or, without Docker: npm install && npm run start:dev

# 2. In another terminal, confirm it is up
curl http://localhost:4000/appointments
curl http://localhost:4000/health      # -> {"status":"ok"}
```

Then build your frontend in **`candidate/frontend/`** and point it at
`http://localhost:4000`.

## Where things live

| Path                                       | What it is                                                        |
| ------------------------------------------ | ----------------------------------------------------------------- |
| [`CASE_STUDY.md`](./CASE_STUDY.md)         | The full case-study brief — start here.                           |
| [`provided/backend/`](./provided/backend/) | **Provided** NestJS API. You don't need to change it.             |
| [`provided/backend/README.md`](./provided/backend/README.md) | API contract + the **failure switch** (for rollback/error demos). |
| [`candidate/frontend/`](./candidate/frontend/) | **Your workspace.** Scaffold your Next.js or Remix app here.  |

## The provided backend

- Base URL: **`http://localhost:4000`** (configurable via `PORT`).
- Seeded with ~25 **synthetic** appointments (no real PII) across 4 locations and
  all 4 statuses, so filtering and sorting are meaningful.
- Can **simulate mutation failures** so you can demonstrate optimistic-update
  rollback and error states — via the `x-simulate-failure: true` header (or
  `?simulateFailure=true`), or the `MUTATION_FAILURE_RATE` env var. See
  [`provided/backend/README.md`](./provided/backend/README.md) for full details.
- **The backend is provided and does not need changing.** If you choose to
  extend it to demonstrate something, just say so in your notes.

## What you hand in

Everything you produce — your app, tests, `SPEC.md`, `TASKS.md`, and
`AI_USAGE.md` — lives under **`candidate/`**. See [`CASE_STUDY.md`](./CASE_STUDY.md)
§4 for the full list.
