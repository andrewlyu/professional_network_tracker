# Implementation Plan: Follow-Up Reminders

**Branch**: `001-follow-up-reminders` | **Date**: 2025-12-20 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-follow-up-reminders/spec.md`

## Summary

Implement a follow-up reminder system that allows users to create, manage, and receive email notifications for scheduled follow-ups with their professional contacts. The feature includes reminder CRUD operations, timezone-aware scheduling, and email notification delivery with retry logic.

## Technical Context

**Language/Version**: TypeScript 5.x with Node.js 20 LTS
**Primary Dependencies**: Express.js (API), Prisma (ORM), Nodemailer (email)
**Storage**: SQLite (file-based, zero-config, aligned with Simplicity principle)
**Testing**: Vitest (fast, native TypeScript support, TDD-friendly)
**Target Platform**: Linux/macOS server, web browser (frontend)
**Project Type**: Web application (backend API + frontend)
**Performance Goals**: API responses < 200ms p95, email delivery within 5 minutes of due time
**Constraints**: Single-server deployment initially, no real-time WebSocket requirements
**Scale/Scope**: Up to 1,000 users, 10,000 reminders, MVP scope

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### I. Test-Driven Development (TDD) - PASS

| Requirement | Compliance |
|-------------|------------|
| Tests written before implementation | All API endpoints and services will have tests written first |
| Red-Green-Refactor cycle | Task breakdown will enforce test → fail → implement → refactor order |
| Test coverage | Contract tests for API, unit tests for services, integration tests for notification flow |

### II. Data Privacy - PASS

| Requirement | Compliance |
|-------------|------------|
| Explicit consent | Reminders are user-initiated actions (implicit consent for reminder data) |
| Minimal collection | Only storing: contactId, dueDate, note, status - no extraneous data |
| User ownership | Export/delete endpoints planned for reminder data |
| No third-party sharing | Email sent directly via SMTP, no third-party analytics or tracking |
| Secure storage | SQLite file with appropriate file permissions, HTTPS for API |

### III. Simplicity - PASS

| Requirement | Compliance |
|-------------|------------|
| YAGNI | MVP scope: create, view, edit, delete, complete reminders + email notifications |
| Minimal abstractions | Direct service → repository pattern, no unnecessary layers |
| Direct solutions | Simple cron-based scheduler for notifications, no complex queue system |
| Incremental complexity | SQLite first, can migrate to PostgreSQL if scale demands |

**Gate Status**: All constitution principles satisfied. Proceeding to Phase 0.

## Project Structure

### Documentation (this feature)

```text
specs/001-follow-up-reminders/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (OpenAPI spec)
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── models/          # Prisma schema and generated types
│   ├── services/        # Business logic (ReminderService, NotificationService)
│   ├── api/             # Express routes and controllers
│   ├── jobs/            # Scheduled jobs (notification sender)
│   └── lib/             # Shared utilities (date handling, email client)
├── prisma/
│   └── schema.prisma    # Database schema
└── tests/
    ├── contract/        # API contract tests
    ├── integration/     # End-to-end flows
    └── unit/            # Service unit tests

frontend/
├── src/
│   ├── components/      # React components
│   ├── pages/           # Route pages (Reminders list, Create form)
│   ├── services/        # API client
│   └── hooks/           # Custom React hooks
└── tests/
    └── unit/            # Component tests
```

**Structure Decision**: Web application with separate backend (Express API) and frontend (React). This supports browser access and clean separation of concerns while remaining simple enough for MVP.

## Complexity Tracking

> No constitution violations requiring justification.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| (none)    | -          | -                                   |
