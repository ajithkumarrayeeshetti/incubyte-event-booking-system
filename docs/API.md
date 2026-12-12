# Incubyte Event Booking System API Documentation

This document provides comprehensive API documentation for the Incubyte Event Booking System.

## Authentication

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

**Response:**
- `201 Created`: User registered successfully.
- `400 Bad Request`: Validation errors.
- `409 Conflict`: Email already registered.

### POST /api/auth/login
Authenticates a user and returns a JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "Password123!"
}
```

**Response:**
- `200 OK`: Login successful.
- `400 Bad Request`: Invalid request.
- `401 Unauthorized`: Invalid credentials.

## Events

### POST /api/events
Create a new event. Requires ADMIN role.

**Request Body:**
```json
{
  "eventCode": "EVENT123",
  "name": "Event Name",
  "venue": "Venue",
  "category": "Category",
  "eventDate": "2026-12-20T18:30:00+05:30",
  "ticketPrice": 100.00,
  "availableSeats": 500
}
```

**Response:**
- `201 Created`: Event created successfully.
- `400 Bad Request`: Invalid input.
- `401 Unauthorized`: Authentication required.
- `403 Forbidden`: Admin privileges required.
- `409 Conflict`: Event code already exists.

### GET /api/events
List upcoming events. Accessible to both USER and ADMIN roles.

**Query Parameters:**
- `page`: Page number (default: .Vehicle
- `limit`: Items per page (default: 10)

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "eventCode": "EVENT123",
      "name": "Event Name",
      "venue": "Venue",
     <[...] more fields>:
    }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "limit": 10
  }
}
```

### GET /api/events/search
Search events with multiple filter options. Accessible to both USER and ADMIN roles.

**Query Parameters:**
- `name`: Partial name matching (case-insensitive)
- `venue`: Partial venue matching (case-insensitive)
- `category`: Exact category matching
- `startDate`: Start date for filtering (ISO date format)
- `endDate`: End date for filtering (ISO date format)
- `minPrice`: Minimum price filter
- `maxPrice`: Maximum price filter
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)

**Example Request:**
`GET /api/events/search?venue=Hyderabad&category=Concert&minPrice=500&maxPrice=1500`

**Response:** Similar structure to `/api/events` with filtered results.

### PUT /api/events/:id
Update an existing event. Requires ADMIN role.

**Path Parameters:**
- `id`: Event UUID

**Request Body:** Same as POST /api/events.

**Response:** Similar to POST with appropriate status codes.

### DELETE /api/events/:id
Delete an event. Requires ADMIN role.

**Path Parameters:**
- `id`: Event UUID

**Response:**
- `204 No Content`: Event deleted successfully.
- `401 Unauthorized`: Authentication required.
- `403 Forbidden`: Admin privileges required.
- `404 Not Found`: Event not found.

## Error Response Format
All error responses follow this structure:
```json
{
  "error": "Error message or array of validation errors"
}
```

## Notes
- All times are stored and returned in ISO 8601 format with timezone information.
- Event codes must be unique across all events.
- Authentication tokens are JWT-based and included in the `Authorization` header as `Bearer <token>`.
- Rate limiting is applied to all endpoints.
- Input validation is performed for all request bodies and query parameters.
- CORS policies are configured to allow cross-origin requests from authorized domains.

## Testing
Comprehensive integration tests are available in the test suite covering:
- User authentication and authorization
- Event CRUD operations
- Search functionality
- Access control
- Error handling

To run tests:
```bash
npm test
```

## Version
1.0.0

Generated with Claude Code
