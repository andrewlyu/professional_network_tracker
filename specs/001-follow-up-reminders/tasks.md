# Tasks: Follow-Up Reminders

**Input**: Design documents from `/specs/001-follow-up-reminders/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: TDD is required per constitution. All test tasks must be completed (tests fail) before implementation.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `backend/src/`, `frontend/src/`
- **Backend tests**: `backend/tests/`
- **Frontend tests**: `frontend/tests/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create backend project structure with directories: src/models, src/services, src/api, src/jobs, src/lib in backend/
- [x] T002 Initialize backend TypeScript project with Express, Prisma, Nodemailer, node-cron dependencies in backend/package.json
- [x] T003 [P] Create frontend project structure with Vite + React + TypeScript in frontend/
- [x] T004 [P] Configure ESLint and Prettier for backend in backend/.eslintrc.js and backend/.prettierrc
- [x] T005 [P] Configure ESLint and Prettier for frontend in frontend/.eslintrc.js and frontend/.prettierrc
- [x] T006 Configure Vitest for backend testing in backend/vitest.config.ts
- [x] T007 [P] Configure Vitest for frontend testing in frontend/vitest.config.ts
- [x] T008 Create environment configuration with .env.example files in backend/ and frontend/

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Tests for Foundational Phase

- [x] T009 [P] Unit test for Prisma schema validation in backend/tests/unit/models/schema.test.ts
- [x] T010 [P] Unit test for date utility functions (UTC conversion, timezone handling) in backend/tests/unit/lib/date.test.ts
- [x] T011 [P] Contract test for auth middleware in backend/tests/contract/middleware/auth.test.ts

### Implementation for Foundational Phase

- [x] T012 Create Prisma schema with User, Reminder, Notification models in backend/prisma/schema.prisma
- [x] T013 Run initial Prisma migration to create database in backend/prisma/migrations/
- [x] T014 [P] Implement date utility functions (addDays, toUTC, fromUTC) in backend/src/lib/date.ts
- [x] T015 [P] Implement email client wrapper with Nodemailer in backend/src/lib/email.ts
- [x] T016 Implement authentication middleware (JWT cookie validation) in backend/src/api/middleware/auth.ts
- [x] T017 Setup Express app with JSON parsing, CORS, error handling in backend/src/api/app.ts
- [x] T018 [P] Configure API router with /api/v1 prefix in backend/src/api/routes/index.ts
- [x] T019 [P] Create API client service for frontend in frontend/src/services/api.ts
- [x] T020 [P] Create shared types for Reminder, Notification in frontend/src/types/index.ts

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Create Follow-Up Reminder (Priority: P1) 🎯 MVP

**Goal**: Allow users to create follow-up reminders for contacts with date and optional note

**Independent Test**: Create a reminder via API, verify it appears in database and can be retrieved

### Tests for User Story 1

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T021 [P] [US1] Contract test for POST /reminders endpoint in backend/tests/contract/api/reminders.create.test.ts
- [x] T022 [P] [US1] Contract test for GET /reminders/:id endpoint in backend/tests/contract/api/reminders.get.test.ts
- [x] T023 [P] [US1] Unit test for ReminderService.create() in backend/tests/unit/services/reminder.create.test.ts
- [x] T024 [P] [US1] Unit test for reminder validation (future date, note length) in backend/tests/unit/services/reminder.validation.test.ts
- [x] T025 [P] [US1] Component test for CreateReminderForm in frontend/tests/unit/components/CreateReminderForm.test.tsx

### Implementation for User Story 1

- [x] T026 [US1] Implement ReminderService.create() with validation in backend/src/services/reminder.ts
- [x] T027 [US1] Implement ReminderService.getById() in backend/src/services/reminder.ts
- [x] T028 [US1] Implement POST /reminders route handler in backend/src/api/routes/reminders.ts
- [x] T029 [US1] Implement GET /reminders/:id route handler in backend/src/api/routes/reminders.ts
- [x] T030 [US1] Add Zod validation schemas for CreateReminderInput in backend/src/api/validators/reminder.ts
- [x] T031 [P] [US1] Create CreateReminderForm component in frontend/src/components/CreateReminderForm.tsx
- [x] T032 [P] [US1] Create useCreateReminder hook with React Query mutation in frontend/src/hooks/useCreateReminder.ts
- [x] T033 [US1] Create CreateReminderPage that uses form and hook in frontend/src/pages/CreateReminderPage.tsx
- [x] T034 [US1] Add route for /reminders/new in frontend/src/App.tsx

**Checkpoint**: User Story 1 complete - users can create reminders via web UI

---

## Phase 4: User Story 2 - Receive Reminder Notifications (Priority: P2)

**Goal**: Send email notifications when reminders are due

**Independent Test**: Create a reminder due in 1 minute, verify email is sent and notification status updated

### Tests for User Story 2

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T035 [P] [US2] Unit test for NotificationService.createForDueReminders() in backend/tests/unit/services/notification.create.test.ts
- [x] T036 [P] [US2] Unit test for NotificationService.sendPending() with retry logic in backend/tests/unit/services/notification.send.test.ts
- [x] T037 [P] [US2] Integration test for notification job (end-to-end email flow) in backend/tests/integration/jobs/notificationJob.test.ts
- [x] T038 [P] [US2] Contract test for GET /reminders/:id/notifications endpoint in backend/tests/contract/api/reminders.notifications.test.ts

### Implementation for User Story 2

- [x] T039 [US2] Implement NotificationService.createForDueReminders() in backend/src/services/notification.ts
- [x] T040 [US2] Implement NotificationService.sendPending() with retry logic in backend/src/services/notification.ts
- [x] T041 [US2] Implement notification job scheduler with node-cron in backend/src/jobs/notificationJob.ts
- [x] T042 [US2] Create email template for reminder notification in backend/src/lib/emailTemplates.ts
- [x] T043 [US2] Implement GET /reminders/:id/notifications route in backend/src/api/routes/reminders.ts
- [x] T044 [US2] Register notification job in app startup in backend/src/index.ts
- [x] T045 [P] [US2] Create NotificationStatus component to display delivery status in frontend/src/components/NotificationStatus.tsx

**Checkpoint**: User Story 2 complete - users receive email notifications when reminders are due

---

## Phase 5: User Story 3 - View and Manage Reminders (Priority: P3)

**Goal**: List, edit, complete, and delete reminders

**Independent Test**: Create multiple reminders, list them, edit one, complete one, delete one

### Tests for User Story 3

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T046 [P] [US3] Contract test for GET /reminders (list) endpoint in backend/tests/contract/api/reminders.list.test.ts
- [x] T047 [P] [US3] Contract test for PATCH /reminders/:id endpoint in backend/tests/contract/api/reminders.update.test.ts
- [x] T048 [P] [US3] Contract test for POST /reminders/:id/complete endpoint in backend/tests/contract/api/reminders.complete.test.ts
- [x] T049 [P] [US3] Contract test for DELETE /reminders/:id endpoint in backend/tests/contract/api/reminders.delete.test.ts
- [x] T050 [P] [US3] Contract test for GET /reminders/export endpoint in backend/tests/contract/api/reminders.export.test.ts
- [x] T051 [P] [US3] Unit test for ReminderService.list() with filtering in backend/tests/unit/services/reminder.list.test.ts
- [x] T052 [P] [US3] Unit test for ReminderService.update() in backend/tests/unit/services/reminder.update.test.ts
- [x] T053 [P] [US3] Unit test for ReminderService.complete() in backend/tests/unit/services/reminder.complete.test.ts
- [x] T054 [P] [US3] Unit test for ReminderService.delete() (soft delete) in backend/tests/unit/services/reminder.delete.test.ts
- [x] T055 [P] [US3] Component test for ReminderList in frontend/tests/unit/components/ReminderList.test.tsx
- [x] T056 [P] [US3] Component test for ReminderItem with actions in frontend/tests/unit/components/ReminderItem.test.tsx

### Implementation for User Story 3

- [x] T057 [US3] Implement ReminderService.list() with status filter and sorting in backend/src/services/reminder.ts
- [x] T058 [US3] Implement ReminderService.update() in backend/src/services/reminder.ts
- [x] T059 [US3] Implement ReminderService.complete() in backend/src/services/reminder.ts
- [x] T060 [US3] Implement ReminderService.delete() (soft delete) in backend/src/services/reminder.ts
- [x] T061 [US3] Implement ReminderService.export() in backend/src/services/reminder.ts
- [x] T062 [US3] Implement GET /reminders route handler in backend/src/api/routes/reminders.ts
- [x] T063 [US3] Implement PATCH /reminders/:id route handler in backend/src/api/routes/reminders.ts
- [x] T064 [US3] Implement POST /reminders/:id/complete route handler in backend/src/api/routes/reminders.ts
- [x] T065 [US3] Implement DELETE /reminders/:id route handler in backend/src/api/routes/reminders.ts
- [x] T066 [US3] Implement GET /reminders/export route handler in backend/src/api/routes/reminders.ts
- [x] T067 [US3] Add Zod validation schemas for UpdateReminderInput in backend/src/api/validators/reminder.ts
- [x] T068 [P] [US3] Create ReminderList component in frontend/src/components/ReminderList.tsx
- [x] T069 [P] [US3] Create ReminderItem component with edit/complete/delete actions in frontend/src/components/ReminderItem.tsx
- [x] T070 [P] [US3] Create EditReminderModal component in frontend/src/components/EditReminderModal.tsx
- [x] T071 [P] [US3] Create useReminders hook for listing in frontend/src/hooks/useReminders.ts
- [x] T072 [P] [US3] Create useUpdateReminder hook in frontend/src/hooks/useUpdateReminder.ts
- [x] T073 [P] [US3] Create useCompleteReminder hook in frontend/src/hooks/useCompleteReminder.ts
- [x] T074 [P] [US3] Create useDeleteReminder hook in frontend/src/hooks/useDeleteReminder.ts
- [x] T075 [US3] Create RemindersPage with list and filters in frontend/src/pages/RemindersPage.tsx
- [x] T076 [US3] Add route for /reminders in frontend/src/App.tsx
- [x] T077 [US3] Style overdue reminders with visual distinction in frontend/src/components/ReminderItem.tsx

**Checkpoint**: All user stories complete - full CRUD and notification functionality

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T078 [P] Handle orphaned reminders (contact deleted) display in frontend/src/components/ReminderItem.tsx
- [x] T079 [P] Add loading states and error boundaries in frontend/src/components/
- [x] T080 [P] Add timezone display/conversion in reminder dates in frontend/src/components/ReminderItem.tsx
- [x] T081 Run and validate all quickstart.md scenarios manually
- [x] T082 [P] Add API request logging middleware in backend/src/api/middleware/logging.ts
- [x] T083 Security review: verify auth on all routes, validate all inputs
- [x] T084 Performance check: ensure indexes are used, API responses < 200ms

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational phase completion
- **User Story 2 (Phase 4)**: Depends on Foundational phase completion (can run parallel to US1)
- **User Story 3 (Phase 5)**: Depends on Foundational phase completion (can run parallel to US1/US2)
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: No dependencies on other stories - creates reminders
- **User Story 2 (P2)**: Uses reminders created by US1 for notifications, but independently testable
- **User Story 3 (P3)**: Uses reminder CRUD, extends US1 functionality, independently testable

### Within Each User Story (TDD Order)

1. Write contract/unit tests FIRST → verify they FAIL
2. Implement models/services
3. Implement API routes
4. Implement frontend components
5. Verify tests PASS
6. Story complete

### Parallel Opportunities

- **Setup Phase**: T003, T004, T005, T007 can run in parallel
- **Foundational Phase**: T009, T010, T011 (tests) in parallel; T014, T015, T18, T19, T20 in parallel
- **User Story 1**: T021-T025 (tests) in parallel; T031, T032 (frontend) in parallel
- **User Story 2**: T035-T038 (tests) in parallel; T045 (frontend) independent
- **User Story 3**: T046-T056 (tests) in parallel; T068-T074 (frontend components/hooks) in parallel
- **Cross-Story**: US1, US2, US3 can be developed in parallel by different team members after Foundational

---

## Parallel Example: User Story 1 Tests

```bash
# Launch all US1 tests in parallel (they test different files):
Task: T021 "Contract test for POST /reminders"
Task: T022 "Contract test for GET /reminders/:id"
Task: T023 "Unit test for ReminderService.create()"
Task: T024 "Unit test for reminder validation"
Task: T025 "Component test for CreateReminderForm"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1 (Create Reminder)
4. **STOP and VALIDATE**: Users can create reminders via web UI
5. Deploy/demo if ready

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy (MVP: create reminders)
3. Add User Story 2 → Test independently → Deploy (notifications working)
4. Add User Story 3 → Test independently → Deploy (full management UI)
5. Add Polish → Final release

### Parallel Team Strategy

With multiple developers after Foundational phase:
- Developer A: User Story 1 (backend + frontend)
- Developer B: User Story 2 (notification system)
- Developer C: User Story 3 (management UI)

---

## Notes

- [P] tasks = different files, no dependencies on incomplete tasks
- [Story] label maps task to specific user story for traceability
- TDD required: Write tests first, verify they fail, then implement
- Each user story independently testable at its checkpoint
- Commit after each task or logical group
- All dates stored in UTC, converted to user timezone on display
