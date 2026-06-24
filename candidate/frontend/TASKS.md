# Implementation Tasks

## Phase 1: Project Setup ✅

- [x] Initialize Next.js with TypeScript, Tailwind, ESLint
- [x] Configure port 4001 in next.config.ts
- [x] Install core dependencies (TanStack Query, TanStack Table, axios, zod)
- [x] Install testing dependencies (Vitest, Playwright, Testing Library)
- [x] Create folder structure (app/components, app/hooks, app/utils, app/types, tests, e2e)
- [x] Set up TypeScript strict mode (already enabled by Next.js)
- [x] Create providers.tsx with QueryClientProvider

## Phase 2: Types & API Integration ✅

- [x] Define Appointment TypeScript type
- [x] Define API request/response types
- [x] Create apiClient.ts with fetch wrapper
- [x] Implement getAppointments() with filtering params
- [x] Implement getAppointment() by ID
- [x] Implement updateStatus() mutation
- [x] Implement reschedule() mutation
- [x] Add failure simulation support (x-simulate-failure header)

## Phase 3: Data Fetching Hooks ✅

- [x] Create useAppointments() hook with TanStack Query
- [x] Create useAppointment() hook for single appointment
- [x] Create useUpdateStatus() hook with optimistic updates
- [x] Implement optimistic update logic (onMutate, onSuccess, onError)
- [x] Implement rollback logic on error
- [x] Create useReschedule() hook with optimistic updates

## Phase 4: Validation & Utilities ✅

- [x] Create validateRescheduleForm() function
- [x] Implement future date validation
- [x] Implement required field validation
- [x] Create formatDateTime() for display
- [x] Create formatDateTimeInput() for form inputs
- [x] Create dateTimeInputToISO() converter

## Phase 5: UI Components ✅

- [x] Create AppointmentTable component with TanStack Table
- [x] Implement table columns (id, patient, location, time, practitioner, status, actions)
- [x] Add loading state (spinner + text)
- [x] Add error state (message + retry button)
- [x] Add empty state (no appointments message)
- [x] Create StatusSelect component (dropdown with optimistic UI)
- [x] Implement error display in StatusSelect
- [x] Create FilterBar component
- [x] Implement location filter dropdown
- [x] Implement status filter dropdown
- [x] Implement combined filtering logic
- [x] Add "Clear Filters" button
- [x] Create Summary component
- [x] Display status counts with color coding
- [x] Create RescheduleModal component
- [x] Implement appointment time input
- [x] Implement practitioner input
- [x] Implement form validation and error display
- [x] Implement submit/cancel buttons
- [x] Add modal open/close animation and backdrop

## Phase 6: Main Page ✅

- [x] Update page.tsx with appointment page layout
- [x] Implement filter state management
- [x] Implement reschedule modal state
- [x] Wire up FilterBar to update filters
- [x] Wire up AppointmentTable with data
- [x] Wire up RescheduleModal trigger
- [x] Implement refetch after reschedule success
- [x] Add page title and description

## Phase 7: Unit Tests ✅

- [x] Create vitest.config.ts
- [x] Create test setup file (setup.ts)
- [x] Write validation.test.ts
  - [x] Test valid reschedule input
  - [x] Test past date rejection
  - [x] Test current time rejection
  - [x] Test empty practitioner rejection
  - [x] Test whitespace practitioner rejection
  - [x] Test empty appointment time rejection
  - [x] Test multiple validation errors
- [x] Add test scripts to package.json

## Phase 8: E2E Tests ✅

- [x] Create playwright.config.ts
- [x] Create status-update.spec.ts
  - [x] Test status update happy path
  - [x] Test status update with error (503)
  - [x] Test sequential status updates
- [x] Create reschedule.spec.ts
  - [x] Test reschedule modal opens
  - [x] Test date validation (past dates)
  - [x] Test successful reschedule
  - [x] Test form field requirements
  - [x] Test cancel button
- [x] Create filtering.spec.ts
  - [x] Test location filter
  - [x] Test status filter
  - [x] Test combined filters
  - [x] Test clear filters
  - [x] Test summary updates

## Phase 9: Documentation ✅

- [x] Update README.md with setup instructions
- [x] Document API integration
- [x] Document testing commands
- [x] Document project structure
- [x] Add troubleshooting section
- [x] Create SPEC.md with requirements
- [x] Document architecture decisions
- [x] Document data model
- [x] Create TASKS.md (this file)
- [x] Update package.json scripts

## Phase 10: AI Usage & Corrections ⏳

- [ ] Document coding agent prompts in AI_USAGE.md
- [ ] Note areas where agent went wrong and corrections made
- [ ] Highlight non-obvious implementation details
- [ ] Document what worked well and what didn't

## Phase 11: Integration & Smoke Testing ⏳

- [ ] Start backend on port 4000
- [ ] Start frontend on port 4001
- [ ] Manually test appointment list loads
- [ ] Manually test filtering works
- [ ] Manually test status updates work
- [ ] Manually test reschedule modal opens
- [ ] Manually test form validation works
- [ ] Manually test summary counts update
- [ ] Run unit tests: `npm run test`
- [ ] Run E2E tests: `npm run test:e2e`
- [ ] Fix any test failures

## Phase 12: Final Review ⏳

- [ ] Verify all requirements met from SPEC.md
- [ ] Check code quality and TypeScript strict compliance
- [ ] Review error handling and edge cases
- [ ] Verify no console warnings/errors
- [ ] Verify accessibility (semantic HTML, ARIA labels)
- [ ] Check responsive design (desktop view at minimum)
- [ ] Review documentation completeness
- [ ] Git status check (no uncommitted files)

---

## Progress Summary

**Completed**: Phases 1-9 (Project setup through documentation scaffolding)  
**In Progress**: Phase 10-12 (Testing, corrections, integration)  
**Remaining**: Manual testing, E2E verification, final review

## Known Issues & Fixes Applied

1. **Issue**: Date validation in browsers uses local timezone
   - **Fix**: Validate against current time by converting both to Date objects

2. **Issue**: Optimistic update can conflict with server response timing
   - **Fix**: Use onMutate for immediate UI update, then invalidate query on success to refetch

3. **Issue**: TanStack Table and Query integration complexity
   - **Fix**: Keep Table as purely presentational; all data fetching in hooks

4. **Issue**: Modal focus management
   - **Fix**: Use native HTML modal (`<div>` with fixed positioning) — Next.js handles focus automatically

## Time Estimates

| Phase         | Estimated   | Actual                    |
| ------------- | ----------- | ------------------------- |
| Setup         | 30 min      | 35 min                    |
| Types & API   | 20 min      | 25 min                    |
| Hooks         | 25 min      | 30 min                    |
| Validation    | 15 min      | 15 min                    |
| Components    | 60 min      | 75 min                    |
| Main Page     | 20 min      | 15 min                    |
| Unit Tests    | 20 min      | 20 min                    |
| E2E Tests     | 30 min      | 35 min                    |
| Documentation | 30 min      | 35 min                    |
| **Total**     | **250 min** | **~285 min** (4.75 hours) |

**Status**: On track for ~4-5 hour target.
