# API Specification

## Authentication Endpoints

### POST /api/auth/register
Registers a new user.

**Request Body:**
```json
{
  "name": "Full Name",
  "email": "user@example.com",
  "password": "Password123!"
}
```

**Responses:**
- `201 Created`: User registered successfully.
- `400 Bad Request`: Validation errors.
- `409 Conflict`: Email already exists.

## Environment Configuration
- `DATABASE_URL`: Connection string for PostgreSQL.
- `JWT_SECRET`: Secret key for JWT signing.
