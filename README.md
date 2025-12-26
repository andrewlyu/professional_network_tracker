# Professional Network Tracker

A tool for managing professional relationships by tracking networking events, contacts, and follow-up reminders.

## Overview

Professional Network Tracker helps you nurture your professional relationships by:

- **Follow-Up Reminders**: Set reminders to follow up with contacts after networking events
- **Email Notifications**: Receive timely email alerts when follow-ups are due
- **Reminder Management**: View, edit, complete, and organize your follow-up commitments

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Language** | TypeScript 5.x |
| **Runtime** | Node.js 20 LTS |
| **Backend** | Express.js |
| **Frontend** | React 18 + Vite |
| **Database** | SQLite (via Prisma ORM) |
| **Email** | Nodemailer (SMTP) |
| **Testing** | Vitest |
| **Code Quality** | ESLint + Prettier |

## Project Structure

```
professional_network_tracker/
├── backend/
│   ├── src/
│   │   ├── api/           # Express routes and middleware
│   │   ├── services/      # Business logic
│   │   ├── jobs/          # Scheduled tasks (notifications)
│   │   └── lib/           # Utilities (email, date handling)
│   ├── prisma/
│   │   └── schema.prisma  # Database schema
│   └── tests/
│       ├── contract/      # API contract tests
│       ├── integration/   # End-to-end tests
│       └── unit/          # Service unit tests
├── frontend/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Route pages
│   │   ├── hooks/         # Custom React hooks
│   │   └── services/      # API client
│   └── tests/
│       └── unit/          # Component tests
└── specs/                 # Feature specifications
```

## Getting Started

### Prerequisites

- Node.js 20 LTS or later
- npm or pnpm
- Git

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd professional_network_tracker

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Configuration

Create environment files:

```bash
# Backend
cp backend/.env.example backend/.env
```

Edit `backend/.env`:

```env
# Database
DATABASE_URL="file:./dev.db"

# Email (SMTP)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your-email@example.com
SMTP_PASS=your-password
SMTP_FROM=noreply@yourapp.com

# Server
PORT=3000
NODE_ENV=development

# Authentication
JWT_SECRET=your-secret-key-here
```

### Database Setup

```bash
cd backend
npx prisma migrate dev --name init
npx prisma generate
```

### Running the Application

```bash
# Terminal 1: Start backend
cd backend
npm run dev

# Terminal 2: Start frontend
cd frontend
npm run dev
```

- Backend API: http://localhost:3000
- Frontend: http://localhost:5173

## Development

### Core Principles

This project follows three core principles defined in our [constitution](.specify/memory/constitution.md):

1. **Test-Driven Development (TDD)** - Tests must be written before implementation
2. **Data Privacy** - User data is handled with strict privacy controls
3. **Simplicity** - Start simple, avoid over-engineering

### TDD Workflow

All development follows the Red-Green-Refactor cycle:

```bash
# 1. Write a failing test
npm test -- --filter="your test name"  # Should FAIL

# 2. Implement the minimum code to pass
# 3. Run tests again
npm test -- --filter="your test name"  # Should PASS

# 4. Refactor if needed (tests must stay green)
```

### Running Tests

```bash
# Backend tests
cd backend
npm test                    # Run all tests
npm run test:coverage       # With coverage report
npm test -- --watch         # Watch mode

# Frontend tests
cd frontend
npm test
```

### Code Quality

```bash
# Lint check
npm run lint

# Fix auto-fixable issues
npm run lint:fix

# Format code
npm run format
```

### Database Commands

```bash
# Create a new migration
npx prisma migrate dev --name <migration-name>

# Reset database (development only)
npx prisma migrate reset

# Open Prisma Studio (database GUI)
npx prisma studio
```

## API Reference

Base URL: `/api/v1`

### Reminders

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/reminders` | List reminders (filterable by status) |
| POST | `/reminders` | Create a new reminder |
| GET | `/reminders/:id` | Get a specific reminder |
| PATCH | `/reminders/:id` | Update a reminder |
| DELETE | `/reminders/:id` | Soft-delete a reminder |
| POST | `/reminders/:id/complete` | Mark reminder as complete |
| GET | `/reminders/export` | Export all reminders (JSON) |
| GET | `/reminders/:id/notifications` | Get notification status |

See [OpenAPI spec](specs/001-follow-up-reminders/contracts/openapi.yaml) for full API documentation.

## Features

### Follow-Up Reminders (v1.0)

- Create reminders for any contact with optional notes
- Default due date: 3 days from creation
- Validation: due date must be in the future
- Note length: up to 500 characters

### Email Notifications

- Automatic email when reminder is due
- Retry logic: up to 3 attempts with exponential backoff
- Notification status tracking (pending/sent/failed)

### Reminder Management

- List all reminders sorted by due date
- Filter by status (pending/completed/deleted)
- Visual highlighting for overdue reminders
- Edit reminder date and notes
- Mark reminders as complete
- Soft-delete reminders
- Export all data (JSON)

## Contributing

### Branch Strategy

- All work on feature branches
- No direct commits to `main`
- Branch naming: `###-feature-name` (e.g., `001-follow-up-reminders`)

### Commit Guidelines

- Atomic commits (one logical change per commit)
- All tests must pass before committing
- Include documentation updates for user-facing changes

### Code Review

- All changes require review before merge
- Verify compliance with constitution principles
- Check for security vulnerabilities

## Project Documentation

| Document | Description |
|----------|-------------|
| [Constitution](.specify/memory/constitution.md) | Core principles and governance |
| [Feature Spec](specs/001-follow-up-reminders/spec.md) | Follow-up reminders specification |
| [Implementation Plan](specs/001-follow-up-reminders/plan.md) | Technical design and architecture |
| [Data Model](specs/001-follow-up-reminders/data-model.md) | Entity definitions and schema |
| [API Contract](specs/001-follow-up-reminders/contracts/openapi.yaml) | OpenAPI specification |
| [Tasks](specs/001-follow-up-reminders/tasks.md) | Implementation task list |

## License

[Add your license here]

## Support

For issues and feature requests, please use the GitHub issue tracker.
