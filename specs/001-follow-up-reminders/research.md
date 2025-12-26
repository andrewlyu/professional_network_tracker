# Research: Follow-Up Reminders

**Feature Branch**: `001-follow-up-reminders`
**Date**: 2025-12-20

## Technology Decisions

### 1. ORM: Prisma

**Decision**: Use Prisma as the ORM for database access.

**Rationale**:
- Type-safe database queries with auto-generated TypeScript types
- Simple schema definition with migrations support
- Excellent SQLite support (our chosen database)
- Active ecosystem and documentation

**Alternatives Considered**:
- **TypeORM**: More complex configuration, heavier abstraction
- **Knex.js**: Query builder only, no type generation
- **Drizzle**: Newer, less mature ecosystem

### 2. Email Service: Nodemailer

**Decision**: Use Nodemailer for sending email notifications.

**Rationale**:
- Most widely used Node.js email library
- Supports SMTP (works with any email provider)
- No vendor lock-in, aligns with Simplicity principle
- Built-in connection pooling and retry logic

**Alternatives Considered**:
- **SendGrid SDK**: Vendor lock-in, requires account setup
- **AWS SES SDK**: Requires AWS infrastructure
- **Resend**: Newer service, less established

### 3. Job Scheduler: node-cron

**Decision**: Use node-cron for scheduling the notification check job.

**Rationale**:
- Simple cron-like scheduling in Node.js
- No external dependencies (Redis, database queue)
- Sufficient for single-server deployment
- Aligns with Simplicity principle

**Alternatives Considered**:
- **Bull/BullMQ**: Requires Redis, over-engineered for MVP
- **Agenda**: Requires MongoDB
- **pg-boss**: Requires PostgreSQL

### 4. Frontend Framework: React with Vite

**Decision**: Use React 18 with Vite for the frontend.

**Rationale**:
- Fast development with Vite's HMR
- React is well-established with strong TypeScript support
- Component-based architecture fits reminder list/form UI
- Large ecosystem for UI components

**Alternatives Considered**:
- **Next.js**: SSR not needed for this app, adds complexity
- **Vue.js**: Team familiarity assumption favors React
- **Svelte**: Smaller ecosystem, learning curve

### 5. API Design: REST

**Decision**: Use RESTful API design for the backend.

**Rationale**:
- Simple, well-understood patterns
- Good fit for CRUD operations on reminders
- No real-time requirements (GraphQL subscriptions not needed)
- Easier to test and document

**Alternatives Considered**:
- **GraphQL**: Over-engineering for simple CRUD
- **tRPC**: Ties frontend/backend too tightly for MVP

## Best Practices

### Timezone Handling

**Approach**: Store all dates in UTC, convert on display.

**Implementation**:
- Store `dueAt` as UTC timestamp in database
- Store user's `timezone` in user preferences (e.g., "America/New_York")
- Backend sends UTC; frontend converts to local time
- Use `date-fns-tz` for timezone conversions

**Why**: Avoids DST edge cases, simplifies scheduling logic, industry standard.

### Notification Retry Strategy

**Approach**: Exponential backoff with maximum 3 retries.

**Implementation**:
- Track `notificationStatus`: pending | sent | failed
- Track `notificationAttempts` count
- Retry intervals: 1 min, 5 min, 15 min
- After 3 failures, mark as `failed` and log for manual review

**Why**: Balances reliability with resource usage, standard pattern for email delivery.

### Reminder Status State Machine

**States**:
```
pending → completed (user marks complete)
pending → deleted (user deletes)
pending [overdue] (due date passes, still pending)
completed (terminal state)
deleted (terminal state)
```

**Implementation**:
- `status` enum: pending | completed | deleted
- `isOverdue` computed property: status=pending AND dueAt < now
- Soft delete: set status to deleted rather than removing row

**Why**: Maintains history for analytics (SC-003), enables undo functionality.

### API Authentication

**Approach**: JWT tokens with HTTP-only cookies.

**Implementation**:
- JWT stored in HTTP-only, Secure, SameSite cookie
- Short expiry (15 min) with refresh token rotation
- Middleware validates token on protected routes

**Why**: Secure against XSS (HTTP-only), aligns with Data Privacy principle.

## Dependencies Summary

### Backend

| Package | Version | Purpose |
|---------|---------|---------|
| express | ^4.18 | Web framework |
| prisma | ^5.x | ORM and migrations |
| @prisma/client | ^5.x | Database client |
| nodemailer | ^6.x | Email sending |
| node-cron | ^3.x | Job scheduling |
| zod | ^3.x | Input validation |
| date-fns | ^3.x | Date manipulation |
| date-fns-tz | ^3.x | Timezone handling |

### Frontend

| Package | Version | Purpose |
|---------|---------|---------|
| react | ^18.x | UI framework |
| react-router-dom | ^6.x | Client routing |
| @tanstack/react-query | ^5.x | Server state management |
| date-fns | ^3.x | Date formatting |

### Dev Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| vitest | ^1.x | Testing |
| @testing-library/react | ^14.x | React testing |
| supertest | ^6.x | API testing |
| typescript | ^5.x | Type checking |
| eslint | ^8.x | Linting |
| prettier | ^3.x | Formatting |

## Open Questions Resolved

All technical decisions have been made. No NEEDS CLARIFICATION items remain.
