# Screening Operations Console - Specification

## 1. Overview

A single-page web application for operations staff to manage screening appointments across multiple locations. The app provides real-time filtering, inline status updates with optimistic UI, and appointment rescheduling capabilities.

**Key characteristic**: Built with AI-assisted development using coding agents. The spec emphasizes measurable, well-scoped features over breadth.

## 2. Scope

### In Scope (MVP)

- ✅ Appointment list/table display
- ✅ Filter by location and status
- ✅ Inline status updates with optimistic UI
- ✅ Automatic rollback on API failure
- ✅ Reschedule modal with form validation
- ✅ Summary view (counts by status)
- ✅ Error, loading, and empty states
- ✅ Unit tests for validation logic
- ✅ E2E tests for core flows (status update, reschedule, rollback)

### Out of Scope

- ❌ User authentication / authorization
- ❌ Pagination (data set is ~25 records)
- ❌ Sorting by clicking column headers (filtering only)
- ❌ Appointment creation / deletion
- ❌ Bulk operations
- ❌ Real-time WebSocket updates
- ❌ Offline support
- ❌ Advanced reporting

## 3. Requirements

### 3.1 Appointment List

**Display**: A table showing all appointments with the following fields:

- Appointment ID (first 8 chars)
- Patient Name
- Location
- Appointment Time (formatted, human-readable)
- Practitioner Name
- Current Status (with inline editing)
- Reschedule action button

**States**:

- **Loading**: Spinner or skeleton while fetching
- **Empty**: Message when no appointments match filters
- **Error**: Display error message with retry button

### 3.2 Filtering

**Features**:

- **By Location**: Dropdown populated with unique locations from data
- **By Status**: Dropdown with options: scheduled, checked_in, completed, no_show
- **Combined**: Both filters can be applied simultaneously
- **Clear**: Button to reset all filters
- **Live**: Table updates immediately when filters change (server-side filtering)

### 3.3 Status Updates (Core Feature)

**Behavior**:

- Click status badge in table → dropdown appears
- Select new status
- **Optimistic UI**: Status updates immediately in table before API response
- **Server sync**: API call sent; on success, data refetched
- **Rollback**: On API error (503, network error), status reverts to previous value
- **Feedback**: Loading indicator while request pending; error message on failure

**Tested scenarios**:

- Successful status update
- Rollback on 503 failure
- Multiple sequential updates
- Error message visibility

### 3.4 Reschedule Flow (Secondary Feature)

**Trigger**: Click "Reschedule" button on an appointment row

**Modal**:

- Show appointment summary (patient name, ID)
- Two input fields:
  - **Appointment Time**: `<input type="datetime-local">` (required)
  - **Practitioner**: Text input (required)
- Submit / Cancel buttons

**Validation** (client-side):

- Appointment time must be in the future (current time or later is rejected)
- Both fields required
- Display inline error messages (red text below field)

**On Success**:

- Close modal
- Refresh appointment list
- No error message shown

**On Failure**:

- Display error message in modal
- Keep modal open
- Allow retry

### 3.5 Summary View

**Display**: Four cards showing counts of appointments by status

- Scheduled (blue)
- Checked In (yellow)
- Completed (green)
- No Show (red)

**Behavior**:

- Updates reactively when appointments or filters change
- Shows counts for current filter (if filters applied) or all (if no filters)

### 3.6 Error Handling

**Network errors**: Display user-friendly message with retry option
**API errors**: Show status code or error message from backend
**Validation errors**: Show inline error messages next to form fields
**Optimistic update rollback**: Show error message and revert UI

## 4. Data Model

### Appointment

```typescript
interface Appointment {
  id: string; // UUID
  patientName: string; // Patient full name
  location: string; // City/location name
  appointmentTime: string; // ISO 8601 datetime
  status: "scheduled" | "checked_in" | "completed" | "no_show";
  practitioner: string; // Practitioner name
}
```

### API Contracts

```
GET /appointments
  ?location=<string>
  ?status=<string>
  → Appointment[]

GET /appointments/:id
  → Appointment | 404

PATCH /appointments/:id/status
  body: { status: <string> }
  headers: { 'x-simulate-failure': 'true' } (optional, for testing)
  → Appointment | 503

PATCH /appointments/:id
  body: { appointmentTime?: string, practitioner?: string }
  → Appointment | 400 | 503
```

## 5. Technical Stack

| Aspect               | Choice                       | Rationale                                           |
| -------------------- | ---------------------------- | --------------------------------------------------- |
| **Framework**        | Next.js (App Router)         | Simpler setup, faster time-to-market for MVP        |
| **Data Fetching**    | TanStack Query               | Elegant optimistic updates, caching, error handling |
| **Table**            | TanStack Table               | Headless, flexible, no styling overhead             |
| **Styling**          | Tailwind CSS                 | Rapid iteration without custom CSS                  |
| **HTTP Client**      | Axios                        | Simple, reliable                                    |
| **Unit Tests**       | Vitest                       | Fast, modern, integrates well with Vite ecosystem   |
| **E2E Tests**        | Playwright                   | Cross-browser, reliable, good API                   |
| **State Management** | TanStack Query + React hooks | No Redux/Zustand needed for this scope              |

## 6. Architecture Decisions

### Client-Side Filtering vs. Server-Side

**Decision**: Server-side filtering

- Backend already supports `?location=` and `?status=` params
- Simpler to implement; no need for client-side cache invalidation
- Scales better for large datasets (not applicable here, but good practice)

### Optimistic Updates

**Implementation**:

1. User clicks status dropdown → select new status
2. UI updates immediately (optimistic)
3. Mutation sent to server
4. On success: Refetch appointments (ensures consistency)
5. On error: Rollback UI to previous state using cached data
6. TanStack Query's `onMutate` hook provides context for rollback

### Modal vs. Inline Reschedule

**Decision**: Modal

- Cleaner UX; doesn't clutter the table
- More space for form fields and validation messages
- Prevents accidental edits while scrolling

### Validation Strategy

**Client-side validation**:

- Future date check (faster feedback, no round-trip to server)
- Required fields check
- Display errors inline

**No server-side validation duplication** (backend handles it):

- If client validation is bypassed, server rejects and we show error

## 7. Out-of-Scope Reasoning

### Pagination

Data set is ~25 appointments. Fits on one screen without scrolling (vertical). Not justified for MVP.

### User Authentication

Spec says "all data is synthetic." No security requirements mentioned. Would add 2–4 hours to scope.

### Real-time Updates

No requirement for collaborative editing or live data. Polling (via TanStack Query refetch) is sufficient.

### Sorting by Column Headers

Backend doesn't provide sort params. Could add, but filtering is sufficient for MVP.

## 8. Accessibility & UX

**Considerations**:

- Semantic HTML (`<table>`, `<button>`, `<label>`)
- ARIA labels where needed (modals, dropdowns)
- Color not sole indicator of status (text + color)
- Keyboard navigation support (built into HTML form elements)
- Loading indicators so users know something is happening
- Error messages next to their fields

**Not Implemented** (time-box):

- Screen reader announcements for optimistic updates
- Focus trap in modal (implicit in Next.js focus management)
- Dark mode

## 9. Testing Strategy

### Unit Tests (Vitest)

- **Validation logic**: Past dates, required fields, whitespace handling
- **Coverage**: Aim for 80%+ on utility functions

### E2E Tests (Playwright)

- **Status Update**: Happy path (update succeeds)
- **Status Update Rollback**: Error path (503, rollback occurs)
- **Reschedule**: Valid form submission
- **Reschedule Validation**: Past date rejection, required fields
- **Filtering**: Location + status filters work

**Not Tested** (scope):

- Network latency / slow requests
- Concurrent mutations
- Mobile responsiveness (visual, not functional)

## 10. Key UI States

| State                      | Appearance                                 | Interaction             |
| -------------------------- | ------------------------------------------ | ----------------------- |
| **Table Loading**          | Spinner + "Loading..." text                | Disabled (no clicks)    |
| **Table Empty**            | "No appointments found."                   | Show message            |
| **Table Error**            | Red box with error + retry button          | Click retry             |
| **Status Updating**        | Spinner inside status badge                | Disabled                |
| **Status Error**           | Red border around badge, error text below  | Show error, allow undo  |
| **Modal Open**             | Full-screen overlay, modal centered        | Form inputs enabled     |
| **Modal Validation Error** | Red border on field, error text below      | Show error, allow retry |
| **Modal Submitting**       | Submit button disabled, "Updating..." text | Disabled                |

## 11. Performance Considerations

- **Caching**: TanStack Query caches appointments for 5 minutes
- **Stale time**: 5 minutes (data considered fresh for 5 min)
- **GC time**: 10 minutes (cache kept for 10 min before deletion)
- **No pagination**: ~25 records; table render is O(n) but acceptable
- **No virtual scroll**: Small dataset doesn't justify complexity

## 12. Future Enhancements (Post-MVP)

1. **URL-based state**: Persist filters in query params (e.g., `?location=Berlin-Mitte&status=scheduled`)
2. **Bulk operations**: Select multiple appointments, bulk status update
3. **Appointment details**: Click row to open side panel with full details
4. **Sorting**: Click column headers to sort (requires backend params)
5. **Pagination**: If data grows beyond ~50 records
6. **Real-time updates**: WebSocket to push updates to clients
7. **Audit log**: Show history of status changes per appointment
8. **Conflict handling**: Warn if another user updated the same appointment
9. **Role-based UI**: Hide/show actions based on user role (auth required first)
10. **Export**: CSV export of filtered appointments

## 13. Assumption & Constraints

**Assumptions**:

- Backend is always running on `http://localhost:4000`
- Data is synthetic; no real patient data
- No authentication required (all endpoints public)
- Appointments are in-memory and reset on backend restart

**Constraints**:

- Development time: ~4 hours
- No modifications to backend allowed (only use provided API)
- Must use specified tech stack (Next.js, TanStack Query/Table, Playwright, Vitest, Tailwind)

## 14. Self-Review: What's Validated?

✅ **Good decisions**:

1. Optimistic updates with rollback tested (E2E)
2. Validation logic covered (unit tests)
3. Error states explicit (loading, empty, error)
4. Filtering matches API contract
5. TanStack Query integrates cleanly for optimistic updates
6. TypeScript strict mode catches type errors
7. Modal isolates rescheduling UX from main table

⚠️ **Trade-offs accepted**:

1. No column sorting (filters sufficient for MVP)
2. No pagination (data set small)
3. No real-time updates (polling + refetch is acceptable)
4. No URL-based filters (can add later)
5. No accessibility testing (unit/E2E cover functional flows)

❌ **What's missing** (acceptable for scope):

- Screen reader testing
- Mobile responsiveness testing
- Load testing (single user, not relevant)
- Concurrent mutation race condition tests (rare; out of scope)

## 15. Acceptance Criteria

The implementation is complete when:

- [ ] App runs on `http://localhost:4001` without errors
- [ ] List displays ~25 appointments from backend
- [ ] Filter by location works; table updates
- [ ] Filter by status works; table updates
- [ ] Combined filters work
- [ ] Status update optimistic UI works
- [ ] Status update rollback on 503 error works
- [ ] Reschedule modal opens with form
- [ ] Reschedule form validates (future date, required fields)
- [ ] Reschedule submit succeeds; modal closes; table updates
- [ ] Summary counts update when appointments change
- [ ] All unit tests pass (`npm run test`)
- [ ] All E2E tests pass (`npm run test:e2e`)
- [ ] README.md explains setup and features
- [ ] SPEC.md (this doc) justifies decisions
- [ ] AI_USAGE.md explains agent usage and corrections

---

**Specification Version**: 1.0  
**Date**: 2026-06-24  
**Status**: Approved for Implementation
