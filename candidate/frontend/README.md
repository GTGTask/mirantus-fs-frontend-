# Screening Operations Console - Frontend

A Next.js + React + TypeScript application for managing screening appointments across multiple locations. Features real-time filtering, inline status updates with optimistic UI, and rescheduling capabilities.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript (strict mode)
- **Data Fetching**: TanStack Query (React Query) v5
- **Table**: TanStack Table v8
- **Styling**: Tailwind CSS v4
- **Unit Tests**: Vitest v4
- **E2E Tests**: Playwright v1
- **HTTP Client**: Axios

## Prerequisites

- Node.js 20+ (tested on Node 24)
- npm 10+
- Docker (optional, for backend)
- The provided backend running on `http://localhost:4000`

## Quick Start

### 1. Start the Backend

```bash
cd ../../../provided/backend
docker compose up
# or without Docker:
# npm install && npm run start:dev
```

The backend will be available at `http://localhost:4000`.

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Start the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:4001`.

## Available Scripts

### Development

```bash
npm run dev          # Start development server on port 4001
npm run build        # Build for production
npm start            # Start production server
npm run lint         # Run ESLint
```

### Testing

```bash
npm run test         # Run unit tests (Vitest)
npm run test:ui      # Run unit tests with UI
npm test -- --watch  # Run tests in watch mode

npm run test:e2e           # Run E2E tests (Playwright)
npm run test:e2e:debug     # Run E2E tests in debug mode
npm run test:e2e:ui        # Run E2E tests with UI
```

## Project Structure

```
app/
├── components/          # React components
│   ├── AppointmentTable.tsx      # Main table with TanStack Table
│   ├── StatusSelect.tsx          # Inline status update dropdown
│   ├── RescheduleModal.tsx       # Reschedule form modal
│   ├── FilterBar.tsx            # Location & status filters
│   └── Summary.tsx              # Status counts summary
├── hooks/              # Custom React hooks
│   ├── useAppointments.ts       # Fetch appointments
│   ├── useUpdateStatus.ts       # Update status with optimistic UI
│   └── useReschedule.ts         # Reschedule mutation
├── utils/              # Utility functions
│   ├── apiClient.ts             # HTTP client wrapper
│   └── validation.ts            # Form validation & formatting
├── types/              # TypeScript type definitions
│   └── index.ts
├── page.tsx            # Main page component
├── layout.tsx          # Root layout with providers
└── providers.tsx       # QueryClientProvider setup

tests/
├── setup.ts           # Test environment setup
└── validation.test.ts # Unit tests for validation

e2e/
├── status-update.spec.ts   # E2E tests for status updates
├── reschedule.spec.ts      # E2E tests for rescheduling
└── filtering.spec.ts       # E2E tests for filtering
```

## Features

### 1. **Appointment List**

- Displays appointments fetched from the backend
- Shows: ID, patient name, location, appointment time, practitioner, status
- Sortable columns (via TanStack Table)
- Load, empty, and error states

### 2. **Filtering**

- Filter by location (dropdown with unique locations)
- Filter by status (scheduled, checked_in, completed, no_show)
- Combined filters support
- Clear filters button

### 3. **Status Updates**

- Inline status change via dropdown
- Optimistic UI update (immediate visual feedback)
- Automatic rollback on API failure
- Loading indicator during mutation
- Error message display on failure

### 4. **Rescheduling**

- Modal form to reschedule appointments
- Fields: appointment time (datetime), practitioner (text)
- Validation:
  - Appointment time must be in the future
  - Both fields required
  - Error messages displayed inline
- Auto-close modal on success
- Automatic table refresh

### 5. **Summary View**

- Shows count of appointments by status
- Updates reactively when appointments or filters change
- Color-coded cards (scheduled, checked_in, completed, no_show)

## API Integration

The app integrates with the backend API at `http://localhost:4000`:

- `GET /appointments` — Fetch appointments (supports filtering)
- `GET /appointments/:id` — Get single appointment
- `PATCH /appointments/:id/status` — Update appointment status
- `PATCH /appointments/:id` — Reschedule appointment (time/practitioner)

### Failure Testing

The backend supports failure simulation for testing error handling:

- **Header**: `x-simulate-failure: true` — Simulate 503 error
- **Query param**: `?simulateFailure=true` — Alternative method
- **Env var**: `MUTATION_FAILURE_RATE=0.2` — 20% random failures

## Testing

### Unit Tests (Vitest)

Tests are located in `tests/` and cover:

- Validation logic (past dates, required fields)
- Formatting utilities

Run with:

```bash
npm run test
```

### E2E Tests (Playwright)

Tests are located in `e2e/` and cover:

- Status update flow
- Status update rollback on failure
- Reschedule flow with validation
- Filtering by location and status

Requires:

- Backend running on port 4000
- Frontend running on port 4001

Run with:

```bash
npm run test:e2e
```

## Design Decisions

### Framework: Next.js with App Router

- Faster setup and deployment compared to Remix
- Built-in API route support (useful for proxying if needed)
- Simpler developer experience for this use case

### Data Fetching: TanStack Query

- Elegant handling of optimistic updates
- Automatic caching and refetching
- Built-in error handling and retry logic
- Perfect for the status update + rollback pattern

### State Management: TanStack Query + React Context

- No Redux/Zustand needed for this scope
- TanStack Query handles server state elegantly
- React hooks for UI state

### Styling: Tailwind CSS

- Rapid iteration without custom CSS
- Consistent design system
- Good accessibility defaults

## Known Limitations & Future Improvements

### Current Scope

- **No pagination**: ~25 appointments fit on one screen
- **No user authentication**: All data is public (synthetic)
- **No persistent filters**: Filters reset on page reload
- **No sorting by clicking headers**: Filtering only; would require backend sort params

### Improvements for Production

1. Add user authentication & authorization
2. Implement pagination for large datasets
3. Add clickable column headers for sorting
4. Persist filters in URL query params
5. Add appointment details view
6. Implement real-time updates (WebSocket)
7. Add bulk operations (bulk status update)
8. Better error messages from backend
9. Loading skeletons for better UX
10. Dark mode support

## Troubleshooting

### Backend Connection Issues

If you see connection errors:

1. Verify backend is running: `curl http://localhost:4000/health`
2. Check backend logs for errors
3. Ensure both frontend and backend are on correct ports

### Tests Failing

1. Ensure backend is running on port 4000
2. Frontend should be on port 4001 for E2E tests
3. Clear Playwright cache: `rm -rf test-results/`

### Development Server Issues

1. Kill process on port 4001: `lsof -ti:4001 | xargs kill -9`
2. Clear Next.js cache: `rm -rf .next/`
3. Reinstall dependencies: `rm -rf node_modules && npm install`

## PII & Privacy Considerations

All data is synthetic and for testing purposes only. In production:

- Implement proper encryption for patient data
- Add audit logging for all mutations
- Implement role-based access control (RBAC)
- Add data retention policies
- Ensure HIPAA compliance

## License

Internal use only.
