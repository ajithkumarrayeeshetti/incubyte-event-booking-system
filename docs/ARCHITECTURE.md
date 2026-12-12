# Architecture Decision Record

## Design Philosophy
The system follows **Clean Architecture** and **SOLID** principles to ensure maintainability, testability, and scalability.

## Backend Architecture
- **Layered Structure**:
  - **Controller**: Handles HTTP requests/responses and input validation (Zod).
  - **Service**: Contains business logic and orchestrates domain entities.
  - **Repository**: Handles data persistence via Prisma ORM.
  - **Middleware**: Authentication, Authorization, Error handling, Rate limiting.
- **Concurrency Control**: 
  - Uses PostgreSQL transactions with appropriate isolation levels (Repeatable Read or Serializable) to prevent overbooking and race conditions.
  - Row-level locking where necessary.

## Frontend Architecture
- **Component-Based**: Functional components with hooks.
- **State Management**: 
  - Server state: TanStack Query.
  - Local UI state: React Context or simple useState.
  - Forms: React Hook Form + Zod.
- **Routing**: React Router with protected route guards.
- **Styling**: Tailwind CSS for a utility-first, responsive design.

## Data Schema (Proposed)
- **User**: id, email, password_hash, role (USER/ADMIN).
- **Event**: id, code (unique), name, venue, category, date_time, ticket_price, total_seats, available_seats.
- **Booking**: id, user_id, event_id, quantity, total_price, status (CONFIRMED/CANCELLED), created_at.

## Security Decisions
- Passwords hashed with `bcrypt`.
- Authentication via `JWT` stored in HttpOnly cookies (preferred) or Bearer tokens.
- Validation: Strict Zod schemas for all API inputs.
- Security Headers: Helmet.js.
- CORS: Explicit origin allowlist.
- Rate Limiting: Prevent brute-force on auth endpoints.
