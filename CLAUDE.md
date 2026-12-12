# Incubyte Event Booking System - Claude Instructions

## Project Context
This is a hiring assessment for the Incubyte Software Craftsperson Apprentice role. High engineering quality and genuine TDD history are critical.

## Technical Stack
- **Frontend**: React, TypeScript (strict), Vite, Tailwind CSS, TanStack Query, React Hook Form, Zod, Vitest, Playwright.
- **Backend**: Node.js, Express, TypeScript (strict), PostgreSQL, Prisma ORM, JWT, bcrypt, Zod, Jest, Supertest.
- **Architecture**: Clean Architecture, SOLID principles, Hexagonal-inspired separation.

## Mandatory TDD Rules (RED-GREEN-REFACTOR)
1. **RED**: Write a failing test that captures a requirement. Commit the failing test.
2. **GREEN**: Implement the minimum code to pass the test. Commit the implementation.
3. **REFACTOR**: Improve the code without changing behavior. Commit refactoring separately.
4. **NO FABRICATION**: Never fake test results or commit history.

## AI Usage & Attribution
- Every AI-assisted commit must include:
  - A description of the AI assistance.
  - The following trailer (after two empty lines):
    `Co-authored-by: Claude <AI@users.noreply.github.com>`
- Original conversation history must be preserved in `prompts/`.
- Do not summarize or rewrite chat logs (redact only sensitive info).

## Security & Database
- Use real PostgreSQL (Prisma). No in-memory databases for the app.
- Secure authentication (JWT, bcrypt).
- Input validation (Zod).
- Security headers (Helmet) and Rate limiting.
- Never expose secrets.

## Build/Test Commands
### Backend
- Test: `npm test`
- Build: `npm run build`
- Lint: `npm run lint`

### Frontend
- Test: `npm test`
- Build: `npm run build`
- Lint: `npm run lint`

## Development Phases
- **Phase 1**: Initial setup, documentation, and environment readiness (Current).
- **Phase 2**: Authentication & User Management.
- **Phase 3**: Event Management (Admin).
- **Phase 4**: Event Discovery & Search.
- **Phase 5**: Booking Management.
- **Phase 6**: Admin Dashboard & Seat Management.
- **Phase 7**: Polishing, UX, and Final Documentation.
