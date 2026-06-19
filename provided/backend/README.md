# Provided Backend — Screening Appointments API

A small **NestJS + TypeScript** service that exposes a Screening Appointments
API for the case study. It uses an **in-memory store seeded on boot** (no
database) so you can get going in seconds. **You do not need to modify this
service** — build your frontend against it.

- Base URL: **`http://localhost:4000`**
- CORS: enabled for any `http://localhost:<port>` origin.
- Data: ~25 **synthetic** appointments (no real PII), reseeded on every restart.

---

## Run it

### Option A — Docker (recommended)

```bash
cd provided/backend
docker compose up        # add -d to run detached
# API is now on http://localhost:4000
docker compose down      # stop & remove
```

### Option B — Node, without Docker

Requires Node.js 20+ (developed on Node 24).

```bash
cd provided/backend
npm install
npm run start:dev        # watch mode on http://localhost:4000
# or: npm run build && npm run start:prod
```

Quick check:

```bash
curl http://localhost:4000/health        # -> {"status":"ok"}
curl http://localhost:4000/appointments  # -> JSON array of appointments
```

---

## Configuration

Copy `.env.example` to `.env` to override defaults (the app also reads plain
process env vars; with Docker, pass them via the shell or `docker-compose.yml`).

| Variable                | Default | Description                                                                 |
| ----------------------- | ------- | --------------------------------------------------------------------------- |
| `PORT`                  | `4000`  | Port the API listens on.                                                    |
| `MUTATION_FAILURE_RATE` | `0`     | Probability (0–1) that any `PATCH` (mutation) fails with `503`. See below.  |

> `.env` is git-ignored. Only `.env.example` is committed.

---

## Data model

```ts
interface Appointment {
  id: string;            // UUID v4
  patientName: string;   // synthetic
  location: string;      // "Berlin-Mitte" | "Berlin-Kreuzberg" | "Hamburg" | "Munich"
  appointmentTime: string; // ISO 8601
  status: 'scheduled' | 'checked_in' | 'completed' | 'no_show';
  practitioner: string;
}
```

The seed (see [`src/appointments/seed.ts`](./src/appointments/seed.ts)) contains
25 appointments across the 4 locations, all 4 statuses, 5 practitioners, and a
realistic mix of past and upcoming times. Times are anchored to the moment the
server boots, so "past vs. upcoming" stays meaningful and the reschedule
validation (no past times) is always testable.

---

## API contract

### `GET /health`
Returns `{ "status": "ok" }`.

### `GET /appointments`
Returns a JSON **array** of appointments. Optional query params:

| Param      | Values                                              | Notes                                  |
| ---------- | --------------------------------------------------- | -------------------------------------- |
| `location` | any location string                                 | exact match                            |
| `status`   | `scheduled` \| `checked_in` \| `completed` \| `no_show` | invalid value → `400`              |
| `sort`     | `appointmentTime`                                   | only this key is supported             |
| `order`    | `asc` \| `desc`                                     | defaults to `asc` when `sort` is given |

Examples:

```bash
curl "http://localhost:4000/appointments?location=Hamburg"
curl "http://localhost:4000/appointments?status=scheduled"
curl "http://localhost:4000/appointments?sort=appointmentTime&order=desc"
```

### `GET /appointments/:id`
Returns a single appointment, or `404` if the id is unknown.

### `PATCH /appointments/:id/status`
Body: `{ "status": "<one of the four>" }`. Returns the updated appointment.
Invalid status → `400`. Unknown id → `404`.

```bash
curl -X PATCH http://localhost:4000/appointments/<id>/status \
  -H "Content-Type: application/json" \
  -d '{"status":"checked_in"}'
```

### `PATCH /appointments/:id` — reschedule / reassign
Body may contain `{ "appointmentTime"?: string, "practitioner"?: string }`
(at least one is required). Returns the updated appointment.

Validation (any failure → `400`):
- `appointmentTime` must be a valid **ISO 8601** string.
- `appointmentTime` must **not be in the past**.
- `practitioner`, if present, must be a non-empty string.
- The body must contain at least one of the two fields.

```bash
curl -X PATCH http://localhost:4000/appointments/<id> \
  -H "Content-Type: application/json" \
  -d '{"appointmentTime":"2099-01-01T09:00:00.000Z","practitioner":"Dr. Lena Fischer"}'
```

---

## Failure simulation (the "failure switch")

You will want this to demonstrate **optimistic-update rollback** and error
states. It applies to **mutations only** (`PATCH /appointments/:id/status` and
`PATCH /appointments/:id`). Two independent mechanisms:

### 1. Deterministic switch (recommended for tests)
Any `PATCH` carrying **any** of the following returns `503` **without mutating**:

- HTTP header `x-simulate-failure: true`
- query param `?simulateFailure=true`
- body field `{ "simulateFailure": true, ... }`

```bash
# Header form — returns 503, appointment is NOT changed
curl -i -X PATCH http://localhost:4000/appointments/<id>/status \
  -H "Content-Type: application/json" \
  -H "x-simulate-failure: true" \
  -d '{"status":"completed"}'
```

This is checked *before* the handler runs, so state is never mutated on a
simulated failure — ideal for asserting that an optimistic update rolls back.

### 2. Random failure rate
Set `MUTATION_FAILURE_RATE` (0–1). Each `PATCH` then fails with `503` with that
probability — handy for exercising flaky-network resilience.

```bash
# ~50% of PATCH requests fail with 503
MUTATION_FAILURE_RATE=0.5 npm run start:dev
# or with Docker:
MUTATION_FAILURE_RATE=0.5 docker compose up
```

---

## Tests

Light smoke tests (Jest) cover filtering, sorting, status updates, reschedule
validation, and the failure switch:

```bash
npm test
```

---

## Project structure

```
provided/backend/
├── Dockerfile
├── docker-compose.yml
├── package.json
├── tsconfig.json
├── .env.example
└── src/
    ├── main.ts                       # bootstrap, CORS, global validation
    ├── app.module.ts
    ├── health/                       # GET /health
    └── appointments/
        ├── appointment.entity.ts     # Appointment type + status enum
        ├── seed.ts                   # the 25 synthetic appointments
        ├── dto/                      # class-validator DTOs
        ├── mutation-failure.guard.ts # the failure switch
        ├── appointments.service.ts   # in-memory store + business rules
        ├── appointments.controller.ts
        └── appointments.module.ts
```
