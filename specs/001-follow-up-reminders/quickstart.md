# Quickstart: Follow-Up Reminders

**Feature Branch**: `001-follow-up-reminders`

This guide walks through setting up and testing the follow-up reminders feature.

## Prerequisites

- Node.js 20 LTS or later
- npm or pnpm
- Git

## Setup

### 1. Clone and checkout feature branch

```bash
git clone <repository-url>
cd professional_network_tracker
git checkout 001-follow-up-reminders
```

### 2. Install dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 3. Configure environment

```bash
# Backend - create .env file
cd backend
cp .env.example .env
```

Edit `.env` with your settings:

```env
# Database
DATABASE_URL="file:./dev.db"

# Email (for notifications)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your-email@example.com
SMTP_PASS=your-password
SMTP_FROM=noreply@yourapp.com

# Server
PORT=3000
NODE_ENV=development

# JWT Secret (generate a secure random string)
JWT_SECRET=your-secret-key-here
```

### 4. Initialize database

```bash
cd backend
npx prisma migrate dev --name init
npx prisma generate
```

### 5. Start the application

```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev
```

Backend runs at: http://localhost:3000
Frontend runs at: http://localhost:5173

## Testing the Feature

### Manual Testing Checklist

#### User Story 1: Create Follow-Up Reminder

1. Log in to the application
2. Navigate to a contact's profile
3. Click "Add Reminder"
4. Verify:
   - [ ] Default date is 3 days from now
   - [ ] Can change date to any future date
   - [ ] Cannot select a past date
   - [ ] Can add optional note (max 500 chars)
   - [ ] Reminder appears in reminder list after creation

#### User Story 2: Receive Notifications

1. Create a reminder with due time in 2 minutes
2. Wait for the due time
3. Verify:
   - [ ] Email notification received
   - [ ] Email contains contact name and reminder note
   - [ ] Notification status shows "sent" in app

#### User Story 3: Manage Reminders

1. View reminder list
2. Verify:
   - [ ] Reminders sorted by due date (soonest first)
   - [ ] Overdue reminders highlighted at top
   - [ ] Can edit reminder date
   - [ ] Can edit reminder note
   - [ ] Can mark reminder as complete
   - [ ] Completed reminders appear in history
   - [ ] Can delete reminder

### Running Automated Tests

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test

# All tests with coverage
npm run test:coverage
```

### API Testing with cURL

```bash
# Set base URL
API_URL="http://localhost:3000/api/v1"

# Create a reminder (requires auth cookie)
curl -X POST "$API_URL/reminders" \
  -H "Content-Type: application/json" \
  -b "session=<your-session-cookie>" \
  -d '{
    "contactId": "contact-uuid-here",
    "dueAt": "2025-12-25T10:00:00Z",
    "note": "Follow up about coffee chat"
  }'

# List pending reminders
curl "$API_URL/reminders?status=pending" \
  -b "session=<your-session-cookie>"

# Mark reminder complete
curl -X POST "$API_URL/reminders/<reminder-id>/complete" \
  -b "session=<your-session-cookie>"

# Export all reminders (data ownership)
curl "$API_URL/reminders/export" \
  -b "session=<your-session-cookie>"
```

## Development Workflow

### TDD Cycle (per Constitution)

1. **Write test first**
   ```bash
   # Example: Add test for new reminder validation
   # backend/tests/unit/services/reminder.test.ts
   ```

2. **Run test - verify it fails**
   ```bash
   npm test -- --filter="reminder validation"
   ```

3. **Implement minimally**
   ```bash
   # backend/src/services/reminder.ts
   ```

4. **Run test - verify it passes**
   ```bash
   npm test -- --filter="reminder validation"
   ```

5. **Refactor if needed**

### Database Migrations

```bash
# Create a new migration
npx prisma migrate dev --name <migration-name>

# Reset database (development only)
npx prisma migrate reset

# View database in Prisma Studio
npx prisma studio
```

### Linting and Formatting

```bash
# Check for issues
npm run lint

# Fix auto-fixable issues
npm run lint:fix

# Format code
npm run format
```

## Troubleshooting

### Email not sending

1. Check SMTP credentials in `.env`
2. Check email service logs: `npm run logs:email`
3. Verify notification job is running: check console for "Notification job started"

### Database issues

1. Reset database: `npx prisma migrate reset`
2. Check for migration conflicts: `npx prisma migrate status`
3. Regenerate client: `npx prisma generate`

### Tests failing

1. Ensure test database is clean: `npm run test:setup`
2. Check for timezone issues (tests use UTC)
3. Run single test file: `npm test -- <filename>`

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (React)                      │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │  Reminders  │  │   Create    │  │   Notification      │  │
│  │    List     │  │    Form     │  │      Toast          │  │
│  └──────┬──────┘  └──────┬──────┘  └─────────────────────┘  │
└─────────┼────────────────┼──────────────────────────────────┘
          │                │
          ▼                ▼
┌─────────────────────────────────────────────────────────────┐
│                     Backend (Express)                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   Routes    │──│  Services   │──│   Prisma Client     │  │
│  │  /api/v1/*  │  │  Reminder   │  │     (SQLite)        │  │
│  └─────────────┘  │  Notification│  └─────────────────────┘  │
│                   └──────┬──────┘                            │
│                          │                                   │
│  ┌─────────────┐  ┌──────▼──────┐                           │
│  │  node-cron  │──│  Nodemailer │                           │
│  │  (Scheduler)│  │   (Email)   │                           │
│  └─────────────┘  └─────────────┘                           │
└─────────────────────────────────────────────────────────────┘
```

## Next Steps

After completing this quickstart:

1. Review the [spec.md](./spec.md) for full requirements
2. Check [data-model.md](./data-model.md) for entity details
3. Review [contracts/openapi.yaml](./contracts/openapi.yaml) for API reference
4. Run `/speckit.tasks` to generate implementation tasks
