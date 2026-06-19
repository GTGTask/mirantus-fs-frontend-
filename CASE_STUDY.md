# Take-Home Case Study A — Frontend-Leaning Fullstack Engineer

**Role focus:** Frontend with strong E2E testing, in an AI-driven development workflow
**Expected effort:** ~4 hours for the core. Please do **not** over-invest — we care more about *how* you work than about how much you ship.
**Tooling:** You are expected to solve this using coding agents (e.g. **Claude Code, Codex, Antigravity**). This is not a test of whether you can hand-type React — it is a test of how you direct AI to build software well.

---

## 1. Why we run this case study

At Mirantus, we're committed to AI-driven development — it's a core part of how we want to build, and we're early in the adoption phase, actively figuring out what good looks like. That's exactly why this case study matters to us: we want to understand how you think when a coding agent is doing a lot of the typing — how you frame a problem, how you keep an agent on the rails, and how you review what comes back. We're as interested in learning from your approach as we are in evaluating it.

So the artefacts you produce *around* the code matter as much as the code itself. A polished feature with no visible thinking tells us less than a slightly smaller feature with a clear spec, a sensible task breakdown, and an honest review of where the agent went wrong.

## 2. Our high-level approach (a recommendation, not a requirement)

This is how *we* tend to work, shared as a helpful starting point — not a checklist you have to follow. If you have a process that works better for you, use it; we're genuinely interested in seeing it. Either way, please leave enough of a trail (notes, spec, task list) that we can follow your thinking.

For reference, our usual flow is:

1. **Understand the requirements and prepare a specification.** Turn the brief below into a short written spec (`SPEC.md`): scope, assumptions, data model, key UI states, and explicit out-of-scope decisions.
2. **Review the specification for engineering best practices.** Before writing code, sanity-check your own spec (ideally with an agent as a critic): edge cases, accessibility, error/loading/empty states, testability. Note what you changed and why.
3. **Decompose the specification into manageable tasks.** Produce a `TASKS.md` with small, independently verifiable tasks.
4. **Execute the tasks.** Implement with your coding agent(s), task by task.
5. **Review the implementation.** Review the agent's output as you would a teammate's PR. Capture what you accepted, what you rejected, and what you'd improve with more time.

Treat the steps as a guide, not a script. If you skip, reorder, or replace any of them, just tell us where and why — a better approach, well-reasoned, is a strong signal.

## 3. The challenge — "Screening Operations Console"

Mirantus runs a large network of screening locations. Operations staff need a small internal console to manage the day's **screening appointments** across locations.

Build a single-page application with the following core features:

**a) Appointment list**
- Display a list/table of appointments fetched from the provided backend API (see §5).
- Each appointment has: `id`, `patientName`, `location`, `appointmentTime` (ISO), `status` (`scheduled` | `checked_in` | `completed` | `no_show`), and `practitioner`.
- Support **filtering** by location and by status, and **sorting** by appointment time.
- Handle loading, empty, and error states explicitly.

**b) Status update**
- Allow an operations user to change an appointment's `status` inline.
- Use an **optimistic update** with proper rollback if the request fails.

**c) Reschedule flow**
- Provide a form (modal or route) to change an appointment's `appointmentTime` and `practitioner`.
- Validate input (no past times; required fields) and reflect the change in the list on success.

**d) A small derived view**
- Show a lightweight summary somewhere in the UI, e.g. counts per status for the current filter, that updates as data changes.

### Required frameworks and tools

Please use this stack so your submission is comparable to others and representative of ours:

- **React + TypeScript** (strict mode).
- **TanStack Query** for server-state/data fetching, and **TanStack Table** for the appointment grid. (TanStack Router is welcome if you use the standalone TanStack setup.)
- **App framework:** **Next.js** *or* **Remix** — your choice. Tell us why you picked it in `SPEC.md`.
- **E2E tests:** **Playwright**, covering at least the status-update and reschedule flows (including one failure/rollback path).
- **Unit tests:** **Vitest** (or Jest) for at least one piece of non-trivial logic (e.g. the filtering/derived-summary logic or the reschedule validation).
- Styling is your choice (Tailwind is fine); we are not grading visual design — clarity and correct states matter more than polish.

You are free to add small libraries where reasonable, but keep dependencies justified.

## 4. What to hand in

A Git repository (link or zip) containing — all under `candidate/`:

- The working application and tests.
- `SPEC.md` — your specification (step 1) and your self-review notes (step 2).
- `TASKS.md` — your task decomposition (step 3).
- `AI_USAGE.md` — a short, honest account (½–1 page) of how you used coding agents: which agent(s), how you prompted/steered them, **where the agent got it wrong and how you caught and corrected it**, and what you would do differently. Including representative prompts or a transcript excerpt is welcome but not required.
- A `README.md` with setup/run/test instructions.

## 5. Provided backend

You do **not** need to build a backend or a mock API. **This repository ships with a working NestJS appointments API** under [`provided/backend/`](./provided/backend/). Start it and build your UI against it:

```bash
cd provided/backend
docker compose up          # or, without Docker: npm install && npm run start:dev
```

- **Base URL:** `http://localhost:4000`
- **Health check:** `GET /health` → `{ "status": "ok" }`
- **Full contract** (endpoints, query params, validation rules): see [`provided/backend/README.md`](./provided/backend/README.md). In short:
  - `GET /appointments` — returns a JSON array; supports `?location=`, `?status=`, and `?sort=appointmentTime&order=asc|desc`.
  - `GET /appointments/:id` — single appointment, or `404`.
  - `PATCH /appointments/:id/status` — body `{ "status": "<one of the four>" }`.
  - `PATCH /appointments/:id` — body `{ "appointmentTime"?: string, "practitioner"?: string }`; rejects invalid or past times with `400`.

The API is seeded with ~25 **synthetic** appointments across 4 locations (Berlin-Mitte, Berlin-Kreuzberg, Hamburg, Munich) and all four statuses, with a realistic mix of past and upcoming times, so filtering and sorting are meaningful. Data is in-memory and reseeded on every restart.

**Failure switch (use this for your optimistic-update rollback and error states).** The backend can simulate **mutation** failures on demand, two ways:

- **Deterministic:** any `PATCH` carrying the header `x-simulate-failure: true` (or `?simulateFailure=true`, or `{ "simulateFailure": true }` in the body) returns `503` **without mutating**. Use this in your Playwright failure/rollback test.
- **Random rate:** set the `MUTATION_FAILURE_RATE` env var (0–1) so a proportion of `PATCH` requests fail with `503`.

See [`provided/backend/README.md`](./provided/backend/README.md) for exact usage.

**You do not need to modify the backend** — but if you want to extend it to show something, say so in your notes.

## 6. Constraints and notes

- **Time-box it.** A focused ~4-hour core is the target. If you run out of time, leave a clear "what I'd do next" note rather than rushing — we read those.
- **Scope down on purpose.** Cutting scope with a documented reason is a positive signal, not a negative one.
- **No real patient data.** Everything is synthetic; treat it as if it were sensitive (we're health-tech) and mention any privacy/PII considerations you'd carry into production.
- Use of AI is **expected and encouraged** — this is exactly what we want to see. We are not looking for hand-written heroics; we're looking for good engineering judgement applied to AI-assisted delivery.

## 7. The follow-up conversation

In the next interview step we'll ask you to walk us through your `AI_USAGE.md` and your repo: why you scoped it the way you did, a moment where the agent produced something you rejected, and how you'd evolve this into something production-ready. Come ready to discuss trade-offs, not to defend perfection.

Good luck — and have fun with it.
