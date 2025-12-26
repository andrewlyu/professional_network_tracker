<!--
SYNC IMPACT REPORT
==================
Version change: 0.0.0 → 1.0.0 (MAJOR - initial constitution ratification)

Modified principles: N/A (initial version)

Added sections:
- I. Test-Driven Development (TDD)
- II. Data Privacy
- III. Simplicity
- Technology Standards
- Development Workflow
- Governance

Removed sections: N/A (initial version)

Templates requiring updates:
- .specify/templates/plan-template.md ✅ (compatible - uses generic Constitution Check)
- .specify/templates/spec-template.md ✅ (compatible - technology-agnostic)
- .specify/templates/tasks-template.md ✅ (compatible - follows TDD principle)

Follow-up TODOs: None
-->

# Professional Network Tracker Constitution

## Core Principles

### I. Test-Driven Development (TDD)

TDD is NON-NEGOTIABLE for this project. All feature implementation MUST follow the Red-Green-Refactor cycle:

1. **Write tests first** - Tests MUST be written before implementation code
2. **Verify tests fail** - Tests MUST fail before implementation begins (Red phase)
3. **Implement minimally** - Write only enough code to make tests pass (Green phase)
4. **Refactor safely** - Improve code quality while tests remain green (Refactor phase)

**Rationale**: Test-first development catches defects early, produces better-designed APIs, serves as living documentation, and ensures high test coverage. For a networking tool handling professional contacts and events, reliability is paramount.

### II. Data Privacy

All professional contact and event data MUST be handled with strict privacy controls:

1. **Explicit consent** - Users MUST explicitly consent before any data collection
2. **Minimal collection** - Collect only data strictly necessary for feature functionality
3. **User ownership** - Users MUST be able to export, view, and delete all their data
4. **No third-party sharing** - User data MUST NOT be shared with third parties without explicit consent
5. **Secure storage** - All sensitive data MUST be encrypted at rest and in transit

**Rationale**: Professional networking data is sensitive - contact information, relationship notes, and meeting histories require trust. Privacy violations would undermine the core value proposition.

### III. Simplicity

Start simple and resist over-engineering:

1. **YAGNI** - Do NOT build features until they are explicitly needed
2. **Minimal abstractions** - Avoid premature abstractions; three similar lines is better than a speculative utility
3. **Direct solutions** - Prefer straightforward implementations over clever ones
4. **Incremental complexity** - Add complexity only when current implementation proves insufficient
5. **Delete unused code** - Remove dead code immediately; do not comment it out

**Rationale**: Networking event management has a clear scope. Over-engineering wastes time, introduces bugs, and makes the codebase harder to maintain. Simple code is easier to test, debug, and extend.

## Technology Standards

**Language/Runtime**: TypeScript with Node.js
**Package Manager**: npm or pnpm
**Testing Framework**: Jest or Vitest (must support TDD workflow)
**Code Quality**: ESLint + Prettier (enforced via pre-commit hooks)
**Type Safety**: Strict TypeScript configuration (`strict: true`)

All dependencies MUST be justified. Prefer built-in Node.js APIs over third-party packages when functionality is equivalent.

## Development Workflow

1. **Feature branches** - All work occurs on feature branches; direct commits to main are prohibited
2. **Atomic commits** - Each commit represents a single logical change
3. **Passing tests required** - All tests MUST pass before merging
4. **Code review** - All changes require review before merge (when team size > 1)
5. **Documentation updates** - User-facing changes MUST include documentation updates

## Governance

This constitution is the authoritative source for project standards. All development decisions, code reviews, and architectural choices MUST comply with these principles.

**Amendment Process**:
1. Propose amendment with rationale
2. Document impact on existing code and templates
3. Update constitution with new version number
4. Propagate changes to dependent templates
5. Commit with clear amendment description

**Versioning Policy**:
- MAJOR: Principle removals or incompatible redefinitions
- MINOR: New principles or materially expanded guidance
- PATCH: Clarifications, wording improvements, typo fixes

**Compliance**: All pull requests and code reviews MUST verify adherence to these principles. Violations require explicit justification documented in the Complexity Tracking section of the implementation plan.

**Version**: 1.0.0 | **Ratified**: 2025-12-20 | **Last Amended**: 2025-12-20
