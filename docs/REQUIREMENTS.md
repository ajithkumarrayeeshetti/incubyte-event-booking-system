# Requirement Traceability Matrix

| ID | Requirement | Status | Phase |
|---|---|---|---|
| **AUTH** | **Authentication** | | |
| AUTH-1 | User Registration (`POST /api/auth/register`) | Pending | 2 |
| AUTH-2 | User Login (`POST /api/auth/login`) | Pending | 2 |
| AUTH-3 | Admin Access Control | Pending | 2 |
| **EVENTS** | **Event Management** | | |
| EVT-1 | Create Event (ADMIN) (`POST /api/events`) | Pending | 3 |
| EVT-2 | List Events (`GET /api/events`) | Pending | 4 |
| EVT-3 | Search/Filter Events (`GET /api/events/search`) | Pending | 4 |
| EVT-4 | Update Event (ADMIN) (`PUT /api/events/:id`) | Pending | 3 |
| EVT-5 | Delete Event (ADMIN) (`DELETE /api/events/:id`) | Pending | 3 |
| EVT-6 | Unique Event Codes | Pending | 3 |
| **BOOK** | **Booking Management** | | |
| BOOK-1 | Book Tickets (`POST /api/events/:id/book`) | Pending | 5 |
| BOOK-2 | Add Seats (ADMIN) (`POST /api/events/:id/add-seats`) | Pending | 6 |
| BOOK-3 | List My Bookings (`GET /api/bookings/me`) | Pending | 5 |
| BOOK-4 | Cancel Booking (`POST /api/bookings/:id/cancel`) | Pending | 5 |
| **BIZ** | **Business Rules** | | |
| BIZ-1 | Positive whole-number ticket quantities | Pending | 5 |
| BIZ-2 | Prevent overbooking (concurrency handled) | Pending | 5 |
| BIZ-3 | Atomic booking (no seat mod on failure) | Pending | 5 |
| BIZ-4 | Prevent booking started events | Pending | 5 |
| BIZ-5 | Audit: Store user, event, quantity, price, time, status | Pending | 5 |
| BIZ-6 | Ownership: Only owners can cancel | Pending | 5 |
| BIZ-7 | Timing: Cancellation only before event start | Pending | 5 |
| BIZ-8 | Restoral: Seats restored exactly once on cancel | Pending | 5 |
| BIZ-9 | No double cancellation | Pending | 5 |
| **UI** | **Frontend Requirements** | | |
| UI-1 | Modern Responsive React SPA | Pending | 1-7 |
| UI-2 | Auth Dashboard (Login/Reg) | Pending | 2 |
| UI-3 | Upcoming Events Dashboard | Pending | 4 |
| UI-4 | Search & Filters (Name, Venue, Category, Date, Price) | Pending | 4 |
| UI-5 | Booking Confirmation UI | Pending | 5 |
| UI-6 | Disabled states for unavailable events | Pending | 5 |
| UI-7 | My Bookings page with cancellation controls | Pending | 5 |
| UI-8 | Admin Event/Seat Management | Pending | 3/6 |
| UI-9 | Professional UX/UI (Loading, Error, Success) | Pending | 1-7 |
