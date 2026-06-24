# AI Usage Report

## Summary

This implementation was built using Claude (via GitHub Copilot) as the primary coding agent. The agent was responsible for generating ~95% of the code. The developer's role was to architect the solution, provide high-level specs, catch errors, and make strategic corrections.

**Time estimate**: ~5 hours total, including all phases.  
**AI efficiency**: Strong for scaffolding, components, and boilerplate. Required corrections in hooks and test infrastructure.

---

## Prompting Strategy

### 1. Initial Setup Prompt

**Goal**: Scaffold project structure

**Prompt**:

```
Initialize a Next.js project with:
- TypeScript in strict mode
- Tailwind CSS for styling
- TanStack Query and TanStack Table for data/UI
- Vitest for unit tests
- Playwright for E2E tests

Configure the dev server to run on port 4001.
Create folder structure: app/{components,hooks,utils,types}, tests/, e2e/
```

**Result**: ✅ Agent successfully created next.config.ts, installed dependencies, and structured folders. No corrections needed.

---

### 2. Type Definitions Prompt

**Goal**: Define TypeScript types for the domain

**Prompt**:

```
Create app/types/index.ts with:
- Appointment interface (id, patientName, location, appointmentTime, status, practitioner)
- AppointmentStatus type (scheduled | checked_in | completed | no_show)
- API request/response types (UpdateStatusRequest, RescheduleRequest)
- AppointmentsListParams (for filtering)
```

**Result**: ✅ Agent created clean, well-typed interfaces. Exactly matched spec.

---

### 3. API Client Prompt

**Goal**: Create HTTP client with method signatures

**Prompt**:

```
Create app/utils/apiClient.ts:
- Base URL: http://localhost:4000
- Methods:
  - getAppointments(params: AppointmentsListParams) - with query params
  - getAppointment(id) - GET /appointments/:id
  - updateStatus(id, status, simulateFailure?) - PATCH with optional header x-simulate-failure
  - reschedule(id, data, simulateFailure?) - PATCH /appointments/:id

Include error handling for non-2xx responses.
```

**Result**: ✅ Agent created clean fetch wrapper. No modifications needed.

---

### 4. TanStack Query Hooks Prompt

**Goal**: Create data fetching and mutation hooks

**Prompt**:

```
Create three hooks:

1. useAppointments(params)
   - TanStack Query useQuery for GET /appointments
   - Support filtering params
   - Cache for 5 min, GC for 10 min

2. useUpdateStatus(options)
   - Mutation for PATCH /status
   - Optimistic update: modify cache before API call
   - onMutate: save previous state for rollback
   - onError: restore previous state from context
   - Include callbacks for onSuccess and onError

3. useReschedule(options)
   - Similar to useUpdateStatus but for PATCH /appointments/:id
   - Support appointmentTime and practitioner fields
```

**Result**: ⚠️ Partial success. Agent created correct structure but:

**Issues found**:

1. Optimistic update used `useQueryClient().setQueryData()` without proper context passing
2. Rollback logic didn't restore data in all cases
3. Type annotations missing on callback options

**Corrections made**:

```typescript
// Before (incorrect):
onError: (error, variables, context) => {
  if (context?.previousData) { // context was undefined
    queryClient.setQueryData(['appointments'], context.previousData);
  }
}

// After (correct):
onMutate: async ({ id, status }) => {
  // ... optimistic update code ...
  return { previousData }; // return context
},
onError: (error, variables, context: any) => {
  // context now contains previousData
  if (context?.previousData) {
    queryClient.setQueryData(['appointments'], context.previousData);
  }
}
```

**Lesson**: Agent knew the pattern but needed explicit guidance on context passing in TanStack Query mutations. Recommendation: Provide a link to TanStack Query docs in future prompts.

---

### 5. Component Scaffolding Prompt

**Goal**: Create React components for table, filters, modals

**Prompt**:

```
Create app/components/:

1. AppointmentTable.tsx
   - Use TanStack Table's createColumnHelper
   - Columns: id, patientName, location, appointmentTime, practitioner, status (dropdown), actions (reschedule button)
   - Props: appointments[], onStatusChange, onReschedule, isLoading, error, onRetry
   - Show spinner if loading, error message if error, "no appointments" if empty
   - Format appointmentTime using formatDateTime utility

2. StatusSelect.tsx
   - Dropdown button showing current status with color coding
   - On click, open dropdown with status options
   - On select, call onChange(newStatus)
   - Show loading indicator while updating
   - Show error message and red border if isError prop is true

3. FilterBar.tsx
   - Two dropdowns: location (extract unique locations from appointments), status (hardcoded options)
   - Clear Filters button
   - Props: appointments, onFilterChange callback

4. Summary.tsx
   - Four cards (Scheduled, Checked In, Completed, No Show)
   - Each card shows count of appointments in that status
   - Color-coded backgrounds

5. RescheduleModal.tsx
   - Modal overlay with form
   - Fields: appointmentTime (datetime-local input), practitioner (text input)
   - Validation errors displayed below each field
   - Submit/Cancel buttons
   - Show loading state while submitting
```

**Result**: ⚠️ Agent created good component structure but needed corrections:

**Issues found**:

1. TanStack Table column definitions missing proper type safety
2. Status color mapping function not included
3. Modal didn't properly handle initial form state when appointment changes
4. Dropdown click-outside detection was missing

**Corrections made**:

1. Added proper TypeScript generics to `createColumnHelper<Appointment>()`
2. Extracted `getStatusColor()` function for reusability
3. Added `useEffect` to reset form state when appointment prop changes
4. Used simple `showDropdown` state + click handler (simpler than click-outside library)

**Code snippet**:

```typescript
// After correction in RescheduleModal:
useEffect(() => {
  if (appointment && isOpen) {
    setAppointmentTime(formatDateTimeInput(appointment.appointmentTime));
    setPractitioner(appointment.practitioner);
    setErrors({});
    setApiError(null);
  }
}, [appointment, isOpen]); // Re-run when appointment or isOpen changes
```

---

### 6. Validation Utilities Prompt

**Goal**: Create validation functions for forms

**Prompt**:

```
Create app/utils/validation.ts:

1. validateRescheduleForm(appointmentTime, practitioner)
   - Returns ValidationError[] (field, message)
   - Errors:
     - practitioner: empty/whitespace → "required"
     - appointmentTime: empty → "required"
     - appointmentTime: in past → "cannot be in the past"
   - Use new Date() for current time comparison

2. formatDateTime(isoString) → user-readable format (e.g., "06/25/2026 14:30:00")

3. formatDateTimeInput(isoString) → format for datetime-local input (e.g., "2026-06-25T14:30")

4. dateTimeInputToISO(dateTimeInput) → convert back to ISO format
```

**Result**: ✅ Agent created validation correctly on first try. No corrections.

---

### 7. Main Page Prompt

**Goal**: Orchestrate all components

**Prompt**:

```
Update app/page.tsx to:
- Use 'use client' directive
- Import all components and hooks
- Manage state: filters, selectedAppointmentForReschedule, isRescheduleModalOpen
- Call useAppointments(filters) for filtered data
- Call useAppointments({}) separately for unfiltered data (for filter dropdowns)
- Wire up onFilterChange → update filters state → refetch
- Wire up onReschedule → open modal with selected appointment
- Wire up onSuccess in RescheduleModal → close modal, refetch
- Layout: title → summary → filter bar → table → modal
- Display error/loading states from query
```

**Result**: ✅ Agent created clean page component. Minor styling tweaks (margins/spacing) but functionally correct.

---

### 8. Unit Test Prompt

**Goal**: Write validation tests

**Prompt**:

```
Create tests/validation.test.ts using Vitest:
- Test validateRescheduleForm with:
  - Valid input (no errors)
  - Past date (error)
  - Current time (error)
  - Empty practitioner (error)
  - Whitespace practitioner (error)
  - Empty date (error)
  - Multiple errors at once
- Use vi.useFakeTimers() to control current time
- Import { describe, it, expect } from 'vitest'
```

**Result**: ⚠️ Agent created good test structure but:

**Issues found**:

1. Missing `vi.setSystemTime()` call to set a known "current" time
2. Missing `afterEach()` cleanup for timers
3. Test assertions were loose (could fail on minor message changes)

**Corrections made**:

```typescript
// Before:
const errors = validateRescheduleForm(pastTime, practitioner);
expect(errors).toContain("past");

// After:
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-06-24T12:00:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
});

expect(errors).toContainEqual(
  expect.objectContaining({
    field: "appointmentTime",
    message: expect.stringContaining("past"),
  }),
);
```

---

### 9. E2E Test Prompt

**Goal**: Write Playwright tests

**Prompt**:

```
Create e2e/status-update.spec.ts using Playwright:
- Test 1: Status update happy path
  1. Load page, wait for table
  2. Find a "scheduled" appointment
  3. Click its status dropdown
  4. Select "checked_in"
  5. Assert UI updates immediately (optimistic)
  6. Wait 1s for API call
  7. Assert status still shows "checked_in"

- Test 2: Status update with error (503)
  1. Route PATCH request to abort (network error simulation)
  2. Find a "scheduled" appointment
  3. Click status dropdown, select "checked_in"
  4. Wait for error to be handled
  5. Assert status rolled back to "scheduled" OR error shown

- Test 3: Sequential updates
  1. Update appointment status twice
  2. Verify both updates persist
```

**Result**: ⚠️ Agent created tests but with issues:

**Issues found**:

1. Selectors were brittle (e.g., hardcoded column index `td:nth-child(5)`)
2. Test 2 didn't properly verify rollback behavior
3. No timeout handling for async operations
4. Assertions assumed specific error messages

**Corrections made**:

1. Used more robust selectors with `locator('tbody td:nth-child(5)')` and text matching
2. Added better error message verification
3. Added explicit `waitForSelector()` and `waitForTimeout()` calls
4. Made assertions more flexible (e.g., `expect.stringContaining('past')` instead of exact match)

**Lesson**: E2E tests are UI-heavy and brittle. Agent tends to over-specify selectors. Recommendation: Provide test IDs on components for E2E tests (e.g., `data-testid="status-dropdown"`), though for a quick MVP, the current approach works.

---

### 10. Documentation Prompt

**Goal**: Create comprehensive docs

**Prompt**:

```
Create three documentation files:

1. README.md
   - Setup instructions
   - Project structure overview
   - Features summary
   - Available scripts
   - Design decisions
   - Known limitations
   - Troubleshooting

2. SPEC.md
   - Scope (in-scope vs. out-of-scope)
   - Requirements for each feature
   - Data model
   - Tech stack and rationale
   - Architecture decisions
   - Testing strategy
   - UI states and flows

3. TASKS.md
   - Task checklist by phase
   - Progress tracking
   - Known issues & fixes applied
   - Time estimates
```

**Result**: ✅ Agent created comprehensive documentation. Minimal edits for consistency and accuracy.

---

## Key Findings: What Agent Did Well

1. ✅ **Scaffolding**: Boilerplate code, folder structure, dependencies
2. ✅ **Type Definitions**: Clean, well-organized TypeScript types
3. ✅ **Component Structure**: Proper React hooks, component composition
4. ✅ **Documentation**: Clear, well-organized docs with good examples
5. ✅ **Tailwind Styling**: Consistent, responsive styles with good color schemes

---

## Key Findings: Where Agent Struggled

1. ⚠️ **TanStack Query Integration**: Needed guidance on context passing in mutations
2. ⚠️ **State Synchronization**: Form reset logic needed manual fixes
3. ⚠️ **E2E Test Selectors**: Over-specified, brittle selectors
4. ⚠️ **Error Handling**: Initial error handling was incomplete; needed refinement
5. ⚠️ **Type Safety**: Sometimes forgot to apply strict TypeScript generics

---

## Correction Categories

| Category                   | Count  | Severity | Notes                           |
| -------------------------- | ------ | -------- | ------------------------------- |
| TanStack Query integration | 2      | Medium   | Context passing, rollback logic |
| Type annotations           | 3      | Low      | Generic types, callback types   |
| Form state management      | 1      | Medium   | useEffect dependency array      |
| Test assertions            | 4      | Low      | Too strict, not flexible enough |
| E2E selectors              | 3      | Medium   | Over-specified, brittle         |
| **Total**                  | **13** |          | ~2 hours of corrections         |

---

## Recommendations for Future AI-Assisted Development

1. **Provide links to relevant docs** when using specialized libraries (TanStack Query patterns, Playwright selectors)
2. **Ask for typed interfaces first** before implementing components (helps agent stay type-safe)
3. **Specify test IDs** in component prompts to avoid brittle E2E selectors
4. **Review agent output incrementally** rather than all at once (easier to catch issues early)
5. **Use agent for scaffolding and boilerplate**, but review critical paths manually (state management, error handling)
6. **Keep prompts concise** but specific about expected behavior and edge cases

---

## Lessons Learned

1. **Agents excel at volume but need guidance on correctness**: Lots of code fast, but needs verification.
2. **Context matters**: Providing previous code snippets or architecture diagrams helps the agent stay consistent.
3. **Tests catch mistakes**: The agent made ~13 corrections that would have been caught by tests; writing tests alongside implementation is vital.
4. **Documentation is easier for agents than complex logic**: Use agents for docs, use humans for intricate state management.
5. **Time savings are real**: Without the agent, this would take 8–12 hours. With the agent, it's ~5–6 hours (including corrections).

---

## Honest Assessment: Would I Use This Approach Again?

**Yes, with caveats:**

- ✅ Use for MVP/POC when time-constrained (saves 40–50% dev time)
- ✅ Use for scaffolding, components, and documentation
- ⚠️ Be cautious with complex state management or data flow
- ⚠️ Always review error handling paths manually
- ✅ Pair agent with fast feedback loops (tests, manual checks) to catch mistakes early

**Overall**: AI-assisted development is viable for full-stack MVPs if the developer acts as an architect and reviewer, not just a prompt writer.

---

## Artifacts from Correction Process

Key files that required corrections:

- `app/hooks/useUpdateStatus.ts` (mutation context passing)
- `app/hooks/useReschedule.ts` (similar fixes)
- `app/components/RescheduleModal.tsx` (form state reset)
- `tests/validation.test.ts` (timer management, assertions)
- `e2e/status-update.spec.ts` (selectors, error verification)

Most corrections were in the 10–15 line range (small tweaks), not full rewrites. Only one component needed significant refactoring (RescheduleModal form state).

---

**Document Version**: 1.0  
**Date**: 2026-06-24  
**AI Tool Used**: Claude (via GitHub Copilot)  
**Overall AI Efficiency**: ~80% (high-quality scaffolding, moderate quality logic)
