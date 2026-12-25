# GYMFLOW Sprint 3 API Contract (proposal)

This document is the proposed canonical contract for Sprint 3 UC3, UC4, UC7 and UC12. It is intended to drive the Frontend Mock API and a later Backend implementation. It does not describe endpoints as already implemented.

## Decisions and conflicts found

The repository contains two incompatible Sprint 3 shapes:

1. `docs/contrat_d_api_gymflow.md` and GitHub issues [#33](https://github.com/achraf01011/GYMFLOW/issues/33), [#34](https://github.com/achraf01011/GYMFLOW/issues/34) and [#35](https://github.com/achraf01011/GYMFLOW/issues/35) refer to `/api/cours` and `/api/reservations`. The document models a course as one dated occurrence and uses numeric example IDs. Issue #34 cancels with `DELETE /api/reservations/{idCours}`.
2. `frontend/openapi.yaml` has server `/api/v1`, separates `/classes` from `/sessions` and `/bookings`, and declares UUID string IDs. Its schedule query is a `from`/`to` range, its booking create has no request body, and it lacks course CRUD and a personal/global reservations listing.
3. Frontend models already separate `FitnessClass`, `ClassSession` and `Reservation`; their IDs are strings. The schedule fixtures reference classes and coaches by ID.

### Canonical proposal

This proposal adopts the existing OpenAPI namespace and model separation: base URL `http://localhost:8080/api/v1`; `/classes` means the reusable course catalogue; `/sessions` means dated scheduled occurrences; `/bookings` means reservations. IDs are opaque strings (UUID format in examples/schema), not numbers. No aliases or compatibility routes are specified. This is a deliberate recommendation and requires Backend/team agreement because it changes the endpoint names in the issues and legacy contract.

The role names are exactly `ADMIN`, `COACH`, `ADHERENT`. JWT is sent in `Authorization: Bearer <token>`. All endpoints below require authentication except none: Sprint 3 endpoints are private. Responses do not expose member email, phone, birth date, or other profile data.

Dates/times use ISO 8601. `weekOf` is a calendar date (`YYYY-MM-DD`) identifying the Monday of the requested week, in the club's configured time zone. A session is included when its start time is within Monday 00:00 inclusive to the following Monday 00:00 exclusive. Server owns the authoritative time zone and capacity calculation.

## Shared error format

All errors use the OpenAPI `ApiError` shape:

```json
{
  "code": "SESSION_FULL",
  "message": "Cette séance est complète.",
  "details": [],
  "traceId": "req-01JEXAMPLE"
}
```

`details` and `traceId` may be omitted when unavailable. `details` is an array of `{ "field": string, "message": string }`. Do not include secrets or unnecessary personal data.

## Common response models

### Course

```json
{
  "id": "20000000-0000-4000-8000-000000000001",
  "name": "Yoga flow",
  "category": "MIND_BODY",
  "description": "Mobilité et respiration.",
  "durationMinutes": 60,
  "level": "ALL_LEVELS"
}
```

Required: `id`, `name`, `durationMinutes`. `category`, `description`, `level` are optional; when supplied, category is one of `CARDIO`, `STRENGTH`, `MIND_BODY`, `COMBAT`, `AQUATIC`, and level is one of `BEGINNER`, `INTERMEDIATE`, `ADVANCED`, `ALL_LEVELS`. The create/update request has the same mutable fields but no `id`.

### Session summary / detail

```json
{
  "id": "30000000-0000-4000-8000-000000000001",
  "classId": "20000000-0000-4000-8000-000000000001",
  "courseTitle": "Yoga flow",
  "coachId": "40000000-0000-4000-8000-000000000001",
  "coachName": "Karim Coach",
  "locationId": "10000000-0000-4000-8000-000000000001",
  "room": "Studio Zen",
  "startsAt": "2026-12-14T10:00:00+01:00",
  "endsAt": "2026-12-14T11:00:00+01:00",
  "capacity": 12,
  "bookedSeats": 8,
  "availableSeats": 4,
  "status": "SCHEDULED",
  "myReservationStatus": "BOOKED"
}
```

Required: `id`, `classId`, `courseTitle`, `coachId`, `coachName`, `locationId`, `startsAt`, `endsAt`, `capacity`, `bookedSeats`, `availableSeats`, `status`, `myReservationStatus`. `room` is optional. `myReservationStatus` is `BOOKED`, `CHECKED_IN`, `WAITLISTED`, `CANCELLED`, `NO_SHOW`, or `null`; it is personalized for the authenticated user and is always null for ADMIN/COACH unless that user is also an ADHERENT account (roles are single-valued in current frontend). `bookedSeats` counts `BOOKED` and `CHECKED_IN` rows. For `SCHEDULED` sessions, `availableSeats = max(0, capacity - bookedSeats)`; for `CANCELLED` or `COMPLETED` sessions, `availableSeats = 0`. No waitlist promotion is performed.

### Reservation (booking)

```json
{
  "id": "50000000-0000-4000-8000-000000000001",
  "sessionId": "30000000-0000-4000-8000-000000000001",
  "courseTitle": "Yoga flow",
  "startsAt": "2026-12-14T10:00:00+01:00",
  "endsAt": "2026-12-14T11:00:00+01:00",
  "memberId": "60000000-0000-4000-8000-000000000001",
  "memberDisplayName": "Sara A.",
  "status": "BOOKED",
  "createdAt": "2026-12-12T12:00:00+01:00"
}
```

Required: `id`, `sessionId`, `courseTitle`, `startsAt`, `endsAt`, `memberId`, `status`, `createdAt`. `memberDisplayName` is an optional minimal display label, with no email/phone. Status is `BOOKED`, `WAITLISTED`, `CANCELLED`, `CHECKED_IN`, or `NO_SHOW`. This proposal does not implement waitlist promotion; it also does not place new reservations on a waitlist.

## UC3 — Weekly schedule

### `GET /sessions?weekOf={date}`

Retrieve the sessions for one Monday-based week. Week navigation is a new request with the previous or following Monday as `weekOf`.

- Authentication: required; roles `ADMIN`, `COACH`, `ADHERENT`.
- Query: `weekOf` required, date `YYYY-MM-DD`, must be Monday. `locationId` optional (opaque string ID) if location filtering is used by the caller's club context.
- Path: none.
- Request body: none.
- `200 OK`: array of Session summary objects above, ordered by `startsAt` ascending. `myReservationStatus` is personalized only for ADHERENT.
- `400 Bad Request`: malformed date or date not Monday.
- `401 Unauthorized`: missing/invalid/expired JWT.
- `403 Forbidden`: authenticated role cannot access the requested location.

Example: `GET /api/v1/sessions?weekOf=2026-12-14`

```json
[
  {
    "id": "30000000-0000-4000-8000-000000000001",
    "classId": "20000000-0000-4000-8000-000000000001",
    "courseTitle": "Yoga flow",
    "coachId": "40000000-0000-4000-8000-000000000001",
    "coachName": "Karim Coach",
    "locationId": "10000000-0000-4000-8000-000000000001",
    "room": "Studio Zen",
    "startsAt": "2026-12-14T10:00:00+01:00",
    "endsAt": "2026-12-14T11:00:00+01:00",
    "capacity": 12,
    "bookedSeats": 8,
    "availableSeats": 4,
    "status": "SCHEDULED",
    "myReservationStatus": null
  }
]
```

## UC4 — Session details and reservation

### `GET /sessions/{sessionId}`

- Authentication: required; roles `ADMIN`, `COACH`, `ADHERENT`.
- Path: `sessionId` required opaque string ID.
- Request body: none.
- `200 OK`: one Session detail object, with current seat counts and personalized reservation status.
- `401 Unauthorized`: missing/invalid/expired JWT.
- `404 Not Found`: session does not exist.

## UC7 — Scheduled session management

These endpoints manage dated `ClassSession` occurrences (coach, date/time, room, capacity and status). They are separate from `/classes`, which manages reusable `FitnessClass` course definitions. Session deletion is a soft cancellation: the session record and all booking records remain queryable; this endpoint never hard-deletes bookings.

### Session create/update request

```json
{
  "classId": "20000000-0000-4000-8000-000000000001",
  "locationId": "10000000-0000-4000-8000-000000000001",
  "coachId": "40000000-0000-4000-8000-000000000001",
  "startsAt": "2026-12-14T10:00:00+01:00",
  "endsAt": "2026-12-14T11:00:00+01:00",
  "capacity": 12,
  "room": "Studio Zen"
}
```

Required: `classId`, `locationId`, `coachId`, `startsAt`, `endsAt`, `capacity`. Optional: `room`. `endsAt` must be after `startsAt`; capacity must be at least 1; referenced class, coach and location must exist. `status`, `bookedSeats`, `availableSeats`, IDs and booking data are server-managed and must not be accepted in the write body.

For every session mutation, `ADMIN` may manage any session. `COACH` may create only sessions assigned to their own coach identity and may update/cancel only sessions whose `coachId` is their own identity. A mismatch is `403 Forbidden` (`SESSION_OUT_OF_SCOPE`). Backend must derive the coach identity from the authenticated principal rather than trusting the submitted `coachId` alone. `ADHERENT` has no session management permission.

### `POST /sessions`

- Authentication: required; `ADMIN`, `COACH`.
- Path/query: none.
- Request JSON: Session create/update request above.
- `201 Created`: full Session object with `status: "SCHEDULED"`, actual seat counts, `myReservationStatus`, and `Location: /sessions/{sessionId}`.
- `400 Bad Request`: malformed JSON.
- `401 Unauthorized`: missing/invalid/expired JWT.
- `403 Forbidden`: caller is not ADMIN/COACH, coach assignment is not the caller, or location is outside caller scope (`SESSION_OUT_OF_SCOPE`).
- `404 Not Found`: referenced course, coach, or location does not exist (`RELATED_RESOURCE_NOT_FOUND`).
- `409 Conflict`: time overlaps another session in the same room/coach, or the requested schedule conflicts with a club rule (`SESSION_SCHEDULE_CONFLICT`).
- `422 Unprocessable Entity`: invalid dates, capacity, or fields (`VALIDATION_ERROR`).

### `PUT /sessions/{sessionId}`

- Authentication: required; `ADMIN`, `COACH`.
- Path: `sessionId` required opaque string ID.
- Request JSON: complete Session create/update request (all required fields; do not include `id`, status, counts, or bookings).
- `200 OK`: updated full Session object. Existing booking records remain linked to this session. If changing capacity, new `capacity` must be greater than or equal to the number of active seat-consuming bookings (`BOOKED` + `CHECKED_IN`).
- `400 Bad Request`: malformed JSON.
- `401 Unauthorized`: missing/invalid/expired JWT.
- `403 Forbidden`: caller is not ADMIN/COACH or COACH does not own this session (`SESSION_OUT_OF_SCOPE`).
- `404 Not Found`: session or referenced class/coach/location does not exist.
- `409 Conflict`: `CAPACITY_BELOW_BOOKED`, `SESSION_SCHEDULE_CONFLICT`, or session is already cancelled (`SESSION_CANCELLED`). No existing reservation is automatically removed or moved.
- `422 Unprocessable Entity`: invalid fields (`VALIDATION_ERROR`).

Capacity conflict example (`409`):

```json
{
  "code": "CAPACITY_BELOW_BOOKED",
  "message": "La capacité ne peut pas être inférieure aux réservations actives (8).",
  "details": [{ "field": "capacity", "message": "Valeur minimale : 8." }]
}
```

### `DELETE /sessions/{sessionId}`

This operation cancels a session; it does not physically delete it.

- Authentication: required; `ADMIN`, `COACH`.
- Path: `sessionId` required opaque string ID.
- Request body: none.
- `200 OK`: full Session object with `status: "CANCELLED"` and `availableSeats: 0`. `bookedSeats` still counts any retained `CHECKED_IN` rows; the example below has no such rows. Repeating cancellation is idempotent and returns the already-cancelled session with `200 OK`.
- `401 Unauthorized`: missing/invalid/expired JWT.
- `403 Forbidden`: caller is not ADMIN/COACH or COACH does not own this session (`SESSION_OUT_OF_SCOPE`).
- `404 Not Found`: session does not exist.

When cancelled, every active `BOOKED` or `WAITLISTED` booking is retained and transitioned to `CANCELLED` with `cancellationReason: "SESSION_CANCELLED"`. Already `CHECKED_IN`, `NO_SHOW`, or `CANCELLED` rows remain unchanged. `GET /bookings` continues to return these records, preserving history. `bookedSeats` still reflects any `CHECKED_IN` rows; `availableSeats` is zero for the cancelled session. No notification delivery or waitlist promotion is part of this contract.

Cancellation response example:

```json
{
  "id": "30000000-0000-4000-8000-000000000001",
  "classId": "20000000-0000-4000-8000-000000000001",
  "courseTitle": "Yoga flow",
  "coachId": "40000000-0000-4000-8000-000000000001",
  "coachName": "Karim Coach",
  "locationId": "10000000-0000-4000-8000-000000000001",
  "room": "Studio Zen",
  "startsAt": "2026-12-14T10:00:00+01:00",
  "endsAt": "2026-12-14T11:00:00+01:00",
  "capacity": 12,
  "bookedSeats": 0,
  "availableSeats": 0,
  "status": "CANCELLED",
  "myReservationStatus": "CANCELLED"
}
```

### `POST /sessions/{sessionId}/bookings`

Create a reservation for the authenticated adherent. The member ID is derived from the JWT/account association; clients cannot book on behalf of another member.

- Authentication: required; role `ADHERENT` only.
- Path: `sessionId` required opaque string ID.
- Request JSON: no body (the selected session is the path resource).
- `201 Created`: Reservation object. Response `Location` header points to `/bookings/{bookingId}`.
- `401 Unauthorized`: missing/invalid/expired JWT.
- `403 Forbidden`: authenticated user is not an ADHERENT, or has no active subscription.
- `404 Not Found`: session does not exist.
- `409 Conflict`: session is full (`SESSION_FULL`), user already has an active reservation (`ALREADY_RESERVED`), or session is cancelled (`SESSION_CANCELLED`). A session that has already completed also returns `409 SESSION_NOT_BOOKABLE`.

Full session example:

```json
{
  "code": "SESSION_FULL",
  "message": "Cette séance est complète.",
  "details": [],
  "traceId": "req-01JEXAMPLE"
}
```

Expired/missing subscription example (`403`):

```json
{
  "code": "SUBSCRIPTION_REQUIRED",
  "message": "Un abonnement actif est requis pour réserver une séance.",
  "details": [],
  "traceId": "req-01JEXAMPLE"
}
```

Duplicate/cancelled examples (`409`):

```json
{ "code": "ALREADY_RESERVED", "message": "Vous avez déjà une réservation active pour cette séance.", "details": [] }
```

```json
{ "code": "SESSION_CANCELLED", "message": "Cette séance a été annulée.", "details": [] }
```

### `DELETE /bookings/{bookingId}`

Cancel a reservation. This is the resource ID returned by POST, not a course/session ID.

- Authentication: required; `ADHERENT` may cancel their own booking; `ADMIN` may cancel any booking; `COACH` may cancel a booking belonging to one of their sessions. Ownership/scope is enforced by the Backend.
- Path: `bookingId` required opaque string ID.
- Request body: none.
- `204 No Content`: cancellation succeeded. Availability on subsequent schedule/detail requests reflects the cancellation.
- `401 Unauthorized`: missing/invalid/expired JWT.
- `403 Forbidden`: authenticated user is outside the permitted scope.
- `404 Not Found`: booking does not exist.
- `409 Conflict`: booking is already cancelled or is no longer cancellable (for example checked in or no-show), code `BOOKING_NOT_CANCELLABLE`.

Successful member cancellation sets `status: "CANCELLED"`, `cancellationReason: "MEMBER_CANCELLED"` and retains the booking row. It decreases `bookedSeats` only if the old status was `BOOKED` or `CHECKED_IN` (checked-in cancellation may be disallowed by policy).

## UC7 — Course catalogue management

These operations manage reusable FitnessClass definitions, not dated session occurrences.

### `GET /classes`

- Authentication: required; `ADMIN`, `COACH`, `ADHERENT`.
- Query: optional `locationId` if the catalogue is club-scoped.
- `200 OK`: array of Course objects.
- `401 Unauthorized`; `403 Forbidden` for inaccessible location.

### `POST /classes`

- Authentication: required; `ADMIN`, `COACH`.
- Request JSON (required `name`, `durationMinutes`; other fields optional):

```json
{
  "name": "Yoga flow",
  "category": "MIND_BODY",
  "description": "Mobilité et respiration.",
  "durationMinutes": 60,
  "level": "ALL_LEVELS"
}
```

- `201 Created`: Course object and `Location: /classes/{classId}`.
- `400 Bad Request`: malformed JSON.
- `401 Unauthorized`; `403 Forbidden`: role is not ADMIN/COACH.
- `409 Conflict`: duplicate course definition (`COURSE_ALREADY_EXISTS`) if the Backend applies a uniqueness rule.
- `422 Unprocessable Entity`: field validation errors (`VALIDATION_ERROR`).

### `PUT /classes/{classId}`

- Authentication: required; `ADMIN`, `COACH`.
- Path: `classId` required opaque string ID.
- Request JSON: complete Course mutable representation (same required/optional fields as create); `id` is not accepted in the body.
- `200 OK`: updated Course object.
- `401 Unauthorized`; `403 Forbidden`; `404 Not Found`; `409 Conflict` for duplicate name; `422 Unprocessable Entity` for invalid fields.
- Coach scope: proposal is any COACH may manage course definitions. If coaches must only manage courses they teach, Backend needs a clear course-to-coach ownership rule; current `FitnessClass` has no `coachId` (coach assignment belongs to `ClassSession`).

### `DELETE /classes/{classId}`

- Authentication: required; `ADMIN`, `COACH`.
- Path: `classId` required opaque string ID.
- Request body: none.
- `204 No Content`: deleted.
- `401 Unauthorized`; `403 Forbidden`; `404 Not Found`.
- `409 Conflict` (`COURSE_IN_USE`) if scheduled sessions reference the course. Do not cascade-delete sessions or reservations implicitly.

Course CRUD does not create or edit dated sessions. Schedule management is provided only by the `/sessions` endpoints above.

## UC12 — Reservation management/listing

### `GET /bookings`

- Authentication: required; all three roles, with server-enforced role scope.
- Query parameters: `sessionId` optional string; `classId` optional string (filter through session's course); `weekOf` optional Monday date. ADMIN may omit filters for all bookings. COACH receives only bookings belonging to their sessions. ADHERENT receives only their own bookings, even if filters are supplied.
- Path: none.
- Request body: none.
- `200 OK`: array of Reservation objects ordered by session start then creation time. No member email, phone, birth date, or other unnecessary profile data.
- `400 Bad Request`: malformed filter/date.
- `401 Unauthorized`: missing/invalid/expired JWT.
- `403 Forbidden`: invalid role or requested location outside user scope.

Example ADHERENT response:

```json
[
  {
    "id": "50000000-0000-4000-8000-000000000001",
    "sessionId": "30000000-0000-4000-8000-000000000001",
    "courseTitle": "Yoga flow",
    "startsAt": "2026-12-14T10:00:00+01:00",
    "endsAt": "2026-12-14T11:00:00+01:00",
    "memberId": "60000000-0000-4000-8000-000000000001",
    "status": "BOOKED",
    "createdAt": "2026-12-12T12:00:00+01:00"
  }
]
```

## Seat count and consistency rules

- `bookedSeats` is the count of reservations for the session whose status is `BOOKED` or `CHECKED_IN`.
- For `SCHEDULED` sessions, `availableSeats` is `max(0, capacity - bookedSeats)`; for `CANCELLED` or `COMPLETED` sessions it is `0`.
- Creating a booking and cancelling a booking must change subsequent `GET /sessions`, `GET /sessions/{sessionId}` and `GET /bookings` results consistently. The Backend should perform capacity check and insert/cancel atomically to avoid overbooking under concurrent requests.
- A cancelled booking no longer consumes a seat. A `WAITLISTED` booking does not consume a seat. This contract does not automatically promote a waitlisted user or create waitlist entries.
- `myReservationStatus` reports the authenticated ADHERENT's current booking status for a given session, including cancelled/no-show states when retained by the Backend; otherwise null.
- Cancelling a session retains all booking rows and marks only active `BOOKED` and `WAITLISTED` rows `CANCELLED` with `cancellationReason: SESSION_CANCELLED`; it does not silently delete history.
- Updating session capacity below the active seat-consuming booking count fails atomically with `409 CAPACITY_BELOW_BOOKED`. No booking is removed or demoted to make the update succeed.
- Cancellation and reservation creation must update booking state and availability atomically. Cancelled sessions have zero availability and cannot receive new bookings.

## Open questions for Backend/team sign-off

1. Confirm the breaking route choice: `/api/v1/classes`, `/api/v1/sessions`, `/api/v1/bookings` versus issue/legacy `/api/cours` and `/api/reservations`.
2. Confirm that IDs are UUID strings. Existing TypeScript IDs are strings, but the legacy contract examples are numeric.
3. Confirm whether course definitions are club-scoped and whether `locationId` belongs on Course. Current frontend type has no location field.
4. Confirm coach edit/delete scope. Session has `coachId`; Course does not, so “coach may manage only own courses” cannot be derived from current model.
5. Confirm cancellation cutoff/policy and whether checked-in/no-show bookings can ever be cancelled.
6. Confirm whether reservation listing should be paginated. This proposal uses an array for consistency with the Sprint 3 legacy contract and current OpenAPI booking paths.
7. Confirm what response status/error code is expected when an ADHERENT has no active subscription. Proposal uses `403 SUBSCRIPTION_REQUIRED`.
8. Confirm whether `DELETE /sessions/{sessionId}` should return `200` with the cancelled session (proposed) or `204`; this proposal chooses `200` so clients can update the displayed session state directly.
9. Confirm whether cancellation should update `WAITLISTED` rows to `CANCELLED` (proposed) and whether checked-in/no-show history remains unchanged.
10. Confirm coach-session ownership mapping in the account model and whether a coach may change the assigned `coachId` on their own session. Proposed rule: coaches may only retain their own ID; only ADMIN may reassign.

## Issue acceptance coverage

### Issue #33 — UC3 weekly planning

- [x] All roles can retrieve a week of sessions: `GET /sessions?weekOf={date}`.
- [x] Previous/next week navigation: repeat the same endpoint with the previous/next Monday in `weekOf`.
- [x] Course title, time, coach and remaining seats: Session response fields `courseTitle`, `startsAt`, `endsAt`, `coachName`, `availableSeats`.
- [x] Full/already-reserved visual badges have API data: `availableSeats` and personalized `myReservationStatus`.
- [ ] Maquette 5 grid and red/black/white visual fidelity: frontend UI criterion, not an API endpoint; remains to be implemented and visually reviewed.
- [x] Mock based on this contract: endpoint and schemas are specified; Mock implementation remains future work.

### Issue #34 — UC4 session reservation

- [x] Full session detail and current availability: `GET /sessions/{sessionId}`.
- [x] Create reservation: `POST /sessions/{sessionId}/bookings`.
- [x] Cancel own reservation: `DELETE /bookings/{bookingId}`; this deliberately replaces the issue's legacy `{idCours}` route with a reservation resource ID.
- [x] Clear subscription/full/duplicate/cancelled-session errors: `SUBSCRIPTION_REQUIRED` (403), `SESSION_FULL`, `ALREADY_RESERVED`, `SESSION_CANCELLED` (409).
- [ ] Maquette 6 presentation, buttons and immediate UI feedback: frontend UI criterion, not fulfilled by API contract alone.

### Issue #35 — UC7 course management and UC12 reservation list

- [x] Create/edit/delete reusable course definition: `POST /classes`, `PUT /classes/{classId}`, `DELETE /classes/{classId}`.
- [x] Create/edit/cancel dated scheduled sessions: `POST /sessions`, `PUT /sessions/{sessionId}`, `DELETE /sessions/{sessionId}`.
- [x] ADMIN/COACH management permissions and coach ownership: specified per endpoint.
- [x] ADHERENT personal reservation list: `GET /bookings` scoped by role.
- [x] ADMIN global/filterable reservation list: `GET /bookings?classId=...` and optional session/week filters.
- [x] COACH reservations for own sessions: `GET /bookings` scoped to the authenticated coach; `GET /sessions/{sessionId}/bookings` for one owned session.
- [ ] Protected routes and loading/error UI: frontend route/UI implementation remains to be completed.

The issue acceptance criteria name `/api/cours` and `/api/reservations`; this proposal explicitly uses `/api/v1/classes`, `/api/v1/sessions` and `/api/v1/bookings`. The endpoint semantics are covered, but the ticket URLs must be updated or the Backend/team must reject this canonical path decision before implementation.

