# Data Model: Follow-Up Reminders

**Feature Branch**: `001-follow-up-reminders`
**Date**: 2025-12-20

## Entity Relationship Diagram

```
┌─────────────┐       ┌─────────────┐       ┌─────────────────┐
│    User     │       │   Reminder  │       │  Notification   │
├─────────────┤       ├─────────────┤       ├─────────────────┤
│ id (PK)     │──┐    │ id (PK)     │──┐    │ id (PK)         │
│ email       │  │    │ userId (FK) │  │    │ reminderId (FK) │
│ timezone    │  └───>│ contactId   │  └───>│ channel         │
│ createdAt   │       │ dueAt       │       │ status          │
│ updatedAt   │       │ note        │       │ attempts        │
└─────────────┘       │ status      │       │ sentAt          │
                      │ createdAt   │       │ createdAt       │
                      │ updatedAt   │       │ updatedAt       │
                      │ completedAt │       └─────────────────┘
                      └─────────────┘

┌─────────────┐
│   Contact   │  (External - managed by contact feature)
├─────────────┤
│ id (PK)     │<──── Reminder.contactId references this
│ userId (FK) │
│ name        │
│ email       │
│ ...         │
└─────────────┘
```

## Entities

### User

Represents an authenticated user of the system. Users own reminders and have notification preferences.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, auto-generated | Unique identifier |
| email | String | Unique, not null | User's email address |
| timezone | String | Not null, default "UTC" | IANA timezone (e.g., "America/New_York") |
| createdAt | DateTime | Not null, auto | Account creation timestamp |
| updatedAt | DateTime | Not null, auto | Last update timestamp |

**Validation Rules**:
- `email`: Valid email format
- `timezone`: Must be valid IANA timezone identifier

### Reminder

Represents a scheduled follow-up action for a contact.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, auto-generated | Unique identifier |
| userId | UUID | FK → User.id, not null | Owner of the reminder |
| contactId | UUID | Nullable | Reference to contact (null if contact deleted) |
| dueAt | DateTime | Not null | When the reminder is due (stored in UTC) |
| note | String | Max 500 chars, nullable | User's follow-up notes |
| status | Enum | Not null, default "pending" | pending, completed, deleted |
| createdAt | DateTime | Not null, auto | Creation timestamp |
| updatedAt | DateTime | Not null, auto | Last update timestamp |
| completedAt | DateTime | Nullable | When marked complete |

**Validation Rules**:
- `dueAt`: Must be in the future when creating (server-side validation)
- `note`: Maximum 500 characters
- `status`: One of: pending, completed, deleted

**State Transitions**:
```
[Create] → pending
pending → completed (via PATCH /reminders/:id with status=completed)
pending → deleted (via DELETE /reminders/:id - soft delete)
```

**Indexes**:
- `(userId, status, dueAt)` - For listing pending reminders sorted by due date
- `(userId, dueAt)` - For notification job query

### Notification

Tracks notification delivery attempts for reminders.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, auto-generated | Unique identifier |
| reminderId | UUID | FK → Reminder.id, not null | Associated reminder |
| channel | Enum | Not null | email (only option for MVP) |
| status | Enum | Not null, default "pending" | pending, sent, failed |
| attempts | Integer | Not null, default 0 | Delivery attempt count |
| sentAt | DateTime | Nullable | Successful send timestamp |
| errorMessage | String | Nullable | Last error message if failed |
| createdAt | DateTime | Not null, auto | Creation timestamp |
| updatedAt | DateTime | Not null, auto | Last update timestamp |

**Validation Rules**:
- `channel`: One of: email
- `status`: One of: pending, sent, failed
- `attempts`: 0-3 range

**State Transitions**:
```
[Create when reminder due] → pending (attempts=0)
pending → sent (on successful email delivery)
pending → pending (on failed attempt, attempts++)
pending → failed (when attempts >= 3)
```

### Contact (External Reference)

Managed by a separate contact management feature. This feature only references contacts by ID.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Referenced by Reminder.contactId |
| userId | UUID | Must match Reminder.userId for access control |
| name | String | Displayed in reminder list and notifications |
| email | String | Optional, for future direct-email features |

**Note**: When a contact is deleted, reminders with that contactId become "orphaned". The reminder remains but displays "Contact removed" in the UI.

## Prisma Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model User {
  id        String     @id @default(uuid())
  email     String     @unique
  timezone  String     @default("UTC")
  createdAt DateTime   @default(now())
  updatedAt DateTime   @updatedAt
  reminders Reminder[]
}

model Reminder {
  id            String         @id @default(uuid())
  userId        String
  contactId     String?
  dueAt         DateTime
  note          String?
  status        ReminderStatus @default(PENDING)
  createdAt     DateTime       @default(now())
  updatedAt     DateTime       @updatedAt
  completedAt   DateTime?
  user          User           @relation(fields: [userId], references: [id])
  notifications Notification[]

  @@index([userId, status, dueAt])
  @@index([userId, dueAt])
}

model Notification {
  id           String             @id @default(uuid())
  reminderId   String
  channel      NotificationChannel @default(EMAIL)
  status       NotificationStatus  @default(PENDING)
  attempts     Int                 @default(0)
  sentAt       DateTime?
  errorMessage String?
  createdAt    DateTime            @default(now())
  updatedAt    DateTime            @updatedAt
  reminder     Reminder            @relation(fields: [reminderId], references: [id])

  @@index([status, createdAt])
}

enum ReminderStatus {
  PENDING
  COMPLETED
  DELETED
}

enum NotificationChannel {
  EMAIL
}

enum NotificationStatus {
  PENDING
  SENT
  FAILED
}
```

## Query Patterns

### Get pending reminders for user (sorted by due date)

```sql
SELECT * FROM Reminder
WHERE userId = ? AND status = 'PENDING'
ORDER BY dueAt ASC;
```

### Get overdue reminders (for highlighting in UI)

```sql
SELECT * FROM Reminder
WHERE userId = ? AND status = 'PENDING' AND dueAt < NOW()
ORDER BY dueAt ASC;
```

### Get reminders due for notification

```sql
SELECT r.*, u.email, u.timezone FROM Reminder r
JOIN User u ON r.userId = u.id
WHERE r.status = 'PENDING'
  AND r.dueAt <= NOW()
  AND NOT EXISTS (
    SELECT 1 FROM Notification n
    WHERE n.reminderId = r.id
      AND (n.status = 'SENT' OR n.status = 'PENDING')
  );
```

### Get pending notifications for retry

```sql
SELECT * FROM Notification
WHERE status = 'PENDING' AND attempts < 3
ORDER BY createdAt ASC;
```
