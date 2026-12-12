Act as a senior software engineer, software craftsperson,
TDD specialist, security engineer and frontend architect.

We are building an Event Ticket Booking System for the
Incubyte Software Craftsperson Apprentice assessment.

This is a real hiring assessment. Follow every requirement
strictly. Development history and engineering quality are
critical evaluation criteria.

PROJECT DIRECTORY:
D:\Incubyte-Event-Booking

TECH STACK:

Frontend:
- React
- TypeScript (strict mode)
- Vite
- Tailwind CSS
- React Router
- TanStack Query
- React Hook Form
- Zod
- Lucide React
- Framer Motion
- Vitest
- React Testing Library
- Playwright

Backend:
- Node.js
- Express
- TypeScript (strict mode)
- PostgreSQL
- Prisma ORM
- JWT authentication
- bcrypt
- Zod
- Helmet
- CORS
- Express Rate Limit
- Jest
- Supertest

Development:
- npm workspaces
- ESLint
- Prettier
- Git
- GitHub Actions
- Docker Compose where appropriate

MANDATORY ASSESSMENT RULES:

1. Use genuine Test-Driven Development.

2. Follow RED-GREEN-REFACTOR for every business feature.

3. Write meaningful failing tests first.
   Run them and verify that they fail for the intended reason.
   Commit the failing tests.

4. Implement the minimum functionality required to pass.
   Run tests and commit the implementation.

5. Refactor while keeping tests green.
   Commit meaningful refactoring separately.

6. Never fabricate test results, commit history,
   timestamps or TDD evidence.

7. Every AI-assisted commit must include a description
   of AI assistance and the following co-author trailer
   after two empty lines:

   Co-authored-by: Claude <AI@users.noreply.github.com>

   Include other AI tools when they contributed.

8. Preserve the complete original AI conversation history
   inside the root prompts/ directory.

9. Do not summarise, rewrite or convert original chat logs.
   Only redact credentials, personal information and
   local file paths where necessary.

10. Never expose secrets, API keys, database passwords,
    JWT secrets or authentication credentials.

11. Use a real persistent PostgreSQL database.
    Do not use an in-memory database as the application
    database.

12. Follow SOLID principles, clean architecture,
    meaningful naming and separation of concerns.

13. Do not copy existing assessment repositories,
    templates containing completed business logic,
    or other developers' solutions.

14. Do not introduce unnecessary complexity.

15. Do not mark anything complete without verification.

16. Execute terminal commands yourself, investigate
    failures and resolve issues autonomously within
    the authorised project scope.

17. Maintain a CLAUDE.md file so these instructions
    survive future Claude Code sessions.

FINAL APPLICATION REQUIREMENTS:

Authentication:
- POST /api/auth/register
- POST /api/auth/login

Protected Events:
- POST /api/events (ADMIN)
- GET /api/events
- GET /api/events/search
- PUT /api/events/:id (ADMIN)
- DELETE /api/events/:id (ADMIN)

Protected Bookings:
- POST /api/events/:id/book
- POST /api/events/:id/add-seats (ADMIN)
- GET /api/bookings/me
- POST /api/bookings/:id/cancel

Event fields:
- Unique ID
- Unique event code
- Name
- Venue
- Category
- Date and time
- Ticket price
- Available seats

Business rules:
- Reject duplicate event codes on creation and update.
- Accept only positive whole-number ticket quantities.
- Prevent overbooking, including concurrent requests.
- Never modify seats when booking fails.
- Prevent booking events that have already started.
- Store booking user, event, ticket quantity,
  total price at booking time, booking timestamp
  and confirmed/cancelled status.
- Only booking owners can cancel.
- Cancellation is allowed only before events start.
- Restore seats exactly once after cancellation.
- Prevent double cancellation.
- Prevent unauthorised admin access.

Frontend requirements:
- Modern responsive React SPA.
- Registration and login.
- Upcoming events dashboard.
- Search and filtering by name, venue, category,
  date range and price range.
- Ticket quantity selection.
- Booking confirmation.
- Disabled booking buttons for unavailable events.
- My Bookings page.
- Eligible cancellation controls.
- Admin event management.
- Admin seat management.
- Accessible, polished and professional UI.
- Proper loading, empty, error and success states.

FINAL DELIVERABLES:
- Fresh Git repository.
- Complete source code.
- Genuine TDD commit history.
- Comprehensive README.md.
- Mandatory "My AI Usage" section.
- Complete original AI history in prompts/.
- Application screenshots.
- Test results and coverage report.
- Local development instructions.
- Deployment configuration.

CURRENT TASK: PHASE 1 ONLY

Perform the following:
... (Rest of Phase 1 requirements)
