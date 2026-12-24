# GYMFLOW — Sprint 3 Backend API Handoff

## Purpose and source precedence

This document describes the endpoints currently called by the Frontend for Sprint 3 UC3, UC4, UC7 and UC12, plus the Sprint 2 authentication/member operations needed by those flows. It is an implementation handoff, not evidence that the Backend implements or has passed these requests.

Sources reviewed: `docs/sprint3-api-contract.md`, `frontend/openapi.yaml`, the class/session/booking adapters and their TypeScript types, the member and authentication adapters, and their page/query callers. The approved Sprint 3 contract controls Sprint 3 paths and rules. Where the Frontend source or Sprint 2 contract differs, the difference is called out below.

The legacy Sprint 3 issue text and `docs/contrat_d_api_gymflow.md` use `/api/cours` and `/api/reservations`; the approved Sprint 3 contract instead uses `/api/v1/classes`, `/api/v1/sessions`, and `/api/v1/bookings`. This handoff follows the approved contract and specifies no compatibility aliases.

## Base URLs and authentication

The current API client takes its `baseURL` from `VITE_API_BASE_URL` and attaches `Authorization: Bearer <JWT>` in API mode. Its service paths are mixed-version:

| Operation group | Relative path in the service | Effective local URL when base URL is `http://localhost:8080/api` |
|---|---|---|
| Auth and member profile | `/auth/...`, `/members...` | `/api/auth/...`, `/api/members...` |
| Sprint 3 classes, sessions and bookings | `/v1/...` | `/api/v1/...` |

The OpenAPI document therefore uses operation-level server overrides for the first group and its global `/api/v1` server for Sprint 3. The Backend must preserve these prefixes or coordinate a deliberate Frontend and contract migration.

Protected operations require a valid JWT. The authenticated principal must determine the actor role and identity; caller-supplied IDs are not proof of ownership. The Frontend parser accepts the root response fields `token`, numeric `id`, `email`, and one of `ADMIN`, `COACH`, `ADHERENT`. `/auth/me` returns the user fields without the token. The current parser does not retain a `linkedEntityId` from API responses.

For Sprint 3, the Backend must resolve the authenticated ADHERENT to a persisted Member for booking creation and ownership checks. The Frontend does not send `memberId` when creating a booking. COACH ownership must likewise be resolved from the principal's Coach association.

## DTOs and common response shapes

JSON uses camelCase. IDs in class/session/booking/member DTOs are opaque strings (UUID examples below). The legacy Auth user ID is currently parsed as a number by `authService`; see unresolved decisions.

### AuthCredentials

```json
{ "email": "sara@example.test", "password": "example-password" }
```

Both fields are required. The Frontend sends no name or role on register; the Backend must assign the new account the `ADHERENT` role. Passwords must never be echoed in a response.

### User / AuthResponse

```json
{ "id": 42, "email": "admin@gymflow.local", "role": "ADMIN" }
```

`AuthResponse` is the same root object plus `token`:

```json
{ "token": "<JWT>", "id": 42, "email": "admin@gymflow.local", "role": "ADMIN" }
```

The Frontend validates a non-empty token, numeric `id`, string `email`, and a role in the three-value enum. It does not currently accept the OpenAPI's former `{ accessToken, user: { ... } }` shape.

### FitnessClass / FitnessClassInput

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

`id` is response-only. `name` and positive integer `durationMinutes` are required for create/update. `category`, `description`, and `level` are optional. Current frontend enums are `CARDIO | STRENGTH | MIND_BODY | COMBAT | AQUATIC` and `BEGINNER | INTERMEDIATE | ADVANCED | ALL_LEVELS`. The OpenAPI further limits name to 120 characters, description to 2000, and duration to 1–600; confirm these bounds with the Backend before treating them as domain decisions.

### ClassSessionInput

```json
{
  "classId": "20000000-0000-4000-8000-000000000001",
  "locationId": "10000000-0000-4000-8000-000000000001",
  "coachId": "40000000-0000-4000-8000-000000000001",
  "startsAt": "2027-01-04T19:00:00+01:00",
  "endsAt": "2027-01-04T19:45:00+01:00",
  "capacity": 16,
  "room": "Studio Atlas"
}
```

Required: `classId`, `locationId`, `coachId`, `startsAt`, `endsAt`, positive integer `capacity`. `room` is optional. `endsAt` must be after `startsAt`. ID, status, booking counts and reservation data are server-managed and must not be accepted as writable fields.

### ClassSession (summary/detail/mutation response)

```json
{
  "id": "30000000-0000-4000-8000-000000000001",
  "classId": "20000000-0000-4000-8000-000000000001",
  "courseTitle": "Yoga flow",
  "coachId": "40000000-0000-4000-8000-000000000001",
  "coachName": "Karim Coach",
  "locationId": "10000000-0000-4000-8000-000000000001",
  "room": "Studio Zen",
  "startsAt": "2027-01-04T19:00:00+01:00",
  "endsAt": "2027-01-04T20:00:00+01:00",
  "capacity": 12,
  "bookedSeats": 8,
  "availableSeats": 4,
  "status": "SCHEDULED",
  "myReservationStatus": "BOOKED"
}
```

The approved contract requires the response fields shown except `room`, which is optional. `status` is `SCHEDULED | CANCELLED | COMPLETED`. `myReservationStatus` is a reservation status or `null`, personalized for an ADHERENT and `null` for staff. TypeScript currently marks several response enrichments optional; this is a permissive client typing difference, not a reason for the Backend to omit them.

### BookingResponse

```json
{
  "id": "50000000-0000-4000-8000-000000000001",
  "sessionId": "30000000-0000-4000-8000-000000000001",
  "courseTitle": "Yoga flow",
  "startsAt": "2027-01-04T19:00:00+01:00",
  "endsAt": "2027-01-04T20:00:00+01:00",
  "memberId": "60000000-0000-4000-8000-000000000001",
  "memberDisplayName": "Sara A.",
  "status": "BOOKED",
  "cancellationReason": null,
  "createdAt": "2026-12-20T12:00:00+01:00"
}
```

Required: `id`, `sessionId`, `courseTitle`, `startsAt`, `endsAt`, `memberId`, `status`, `createdAt`. `memberDisplayName` and `cancellationReason` are optional. Do not include member email, phone, birth date, or other unnecessary personal details. Status is `BOOKED | WAITLISTED | CANCELLED | CHECKED_IN | NO_SHOW`; cancellation reason is `MEMBER_CANCELLED | SESSION_CANCELLED | null`.

### Member DTO (Sprint 2 dependency)

```json
{
  "id": "60000000-0000-4000-8000-000000000001",
  "firstName": "Sara",
  "lastName": "El Amrani",
  "email": "sara@example.test",
  "phone": "+212600000000",
  "locationId": "10000000-0000-4000-8000-000000000001",
  "status": "ACTIVE",
  "birthDate": "1998-04-12",
  "createdAt": "2026-12-20T12:00:00+01:00",
  "accountLinked": true
}
```

`accountLinked` is read by the current member detail UI but is absent from the old API contract; clarify whether the Backend can return it. `avatarUrl` is mock/UI-only and is removed by `apiMembersService` before create/update requests.

### ApiError

The approved error shape is `{ "code": string, "message": string, "details"?: [{"field": string, "message": string}], "traceId"?: string }`. The Frontend reads `code` and `message`; field details can be used for validation display. Never return credentials or JWT values in errors.

## Endpoint inventory

There are **13 Sprint 3 operations** and **8 Sprint 2 integration operations** documented below (21 operations total). `2XX` means the Frontend consumes any successful 2xx response and does not enforce one exact success status; where that occurs, the Backend still needs to select and publish a canonical status.

### Sprint 3 — UC7 course definitions

| Method and URL | Purpose | Roles/authentication | Success | Error statuses |
|---|---|---|---|---|
| `GET /api/v1/classes` | Catalogue for class management, session forms and session detail | JWT; ADMIN, COACH, ADHERENT | 200 array of `FitnessClass` | 401, 403 if club scope applies |
| `POST /api/v1/classes` | Create reusable course definition | JWT; ADMIN, COACH | 201 `FitnessClass`; `Location` points to new class | 400 malformed JSON, 401, 403, 409 `COURSE_ALREADY_EXISTS`, 422 `VALIDATION_ERROR` |
| `PUT /api/v1/classes/{classId}` | Replace mutable course fields | JWT; ADMIN, COACH | 200 `FitnessClass` | 400, 401, 403, 404, 409 `COURSE_ALREADY_EXISTS`, 422 |
| `DELETE /api/v1/classes/{classId}` | Delete unused reusable course definition | JWT; ADMIN, COACH | 204 no body | 401, 403, 404, 409 `COURSE_IN_USE` |

Course request example for POST and PUT:

```json
{ "name": "Yoga flow", "category": "MIND_BODY", "description": "Mobilité et respiration.", "durationMinutes": 60, "level": "ALL_LEVELS" }
```

Course list response example:

```json
[{ "id": "20000000-0000-4000-8000-000000000001", "name": "Yoga flow", "category": "MIND_BODY", "description": "Mobilité et respiration.", "durationMinutes": 60, "level": "ALL_LEVELS" }]
```

Course create/update response is the same object. Requests must not include `id`. The Mock adapter treats duplicate names case-insensitively and refuses deletion while any session references the course; the contract specifies the error codes but Backend must confirm whether uniqueness is case-insensitive and whether completed/cancelled sessions also prevent deletion. Course definitions do not own a coach; coach assignment is on sessions. Current approved contract allows either staff role to manage definitions and does not define coach ownership for courses.

### Sprint 3 — UC7/UC3 session schedule

| Method and URL | Purpose | Roles/authentication | Success | Error statuses |
|---|---|---|---|---|
| `GET /api/v1/sessions?weekOf={YYYY-MM-DD}` | Weekly schedule, Monday through Sunday | JWT; ADMIN, COACH, ADHERENT | 200 sorted array of `ClassSession` | 400 invalid/non-Monday `weekOf`, 401, 403 location/scope |
| `GET /api/v1/sessions/{sessionId}` | Session details and latest seat counts | JWT; ADMIN, COACH, ADHERENT | 200 `ClassSession` | 401, 404 |
| `POST /api/v1/sessions` | Create dated session occurrence | JWT; ADMIN, COACH | 201 `ClassSession`; `Location` header | 400, 401, 403 `FORBIDDEN`/`SESSION_OUT_OF_SCOPE`, 404 related resource, 409 schedule conflict, 422 validation |
| `PUT /api/v1/sessions/{sessionId}` | Update dated occurrence | JWT; ADMIN any; COACH own session only | 200 `ClassSession` | 400, 401, 403 ownership, 404, 409 `CAPACITY_BELOW_BOOKED`/`SESSION_SCHEDULE_CONFLICT`/`SESSION_CANCELLED`, 422 |
| `DELETE /api/v1/sessions/{sessionId}` | Soft-cancel occurrence and retain booking history | JWT; ADMIN any; COACH own session only | 200 cancelled `ClassSession` | 401, 403, 404 |

`weekOf` is required by the Frontend and must be the Monday date in `YYYY-MM-DD`, interpreted in the club's configured time zone. Include sessions whose start is Monday 00:00 inclusive through the next Monday 00:00 exclusive; sort by `startsAt`. Frontend does not send `locationId` although OpenAPI exposes it as optional.

POST and PUT body example (PUT uses the same complete writable shape):

```json
{
  "classId": "20000000-0000-4000-8000-000000000001",
  "locationId": "10000000-0000-4000-8000-000000000001",
  "coachId": "40000000-0000-4000-8000-000000000001",
  "startsAt": "2027-01-04T19:00:00+01:00",
  "endsAt": "2027-01-04T20:00:00+01:00",
  "capacity": 12,
  "room": "Studio Zen"
}
```

Example session response:

```json
{
  "id": "30000000-0000-4000-8000-000000000001",
  "classId": "20000000-0000-4000-8000-000000000001",
  "courseTitle": "Yoga flow",
  "coachId": "40000000-0000-4000-8000-000000000001",
  "coachName": "Karim Coach",
  "locationId": "10000000-0000-4000-8000-000000000001",
  "room": "Studio Zen",
  "startsAt": "2027-01-04T19:00:00+01:00",
  "endsAt": "2027-01-04T20:00:00+01:00",
  "capacity": 12,
  "bookedSeats": 8,
  "availableSeats": 4,
  "status": "SCHEDULED",
  "myReservationStatus": null
}
```

For update, reject capacity below `BOOKED + CHECKED_IN` count with 409 `CAPACITY_BELOW_BOOKED`; retain all reservation rows. A COACH may create only for their own coach identity, update/cancel only their sessions, and may not assign an own session to another coach. Backend must derive this ownership from the authenticated principal. Session cancellation is soft and idempotent: set session status `CANCELLED`, set its active `BOOKED` and `WAITLISTED` rows to `CANCELLED` with reason `SESSION_CANCELLED`, preserve all history, and return available seats as zero. No notification or waitlist promotion is specified.

### Sprint 3 — UC4 bookings and UC12 reservation lists

| Method and URL | Purpose | Roles/authentication | Success | Error statuses |
|---|---|---|---|---|
| `POST /api/v1/sessions/{sessionId}/bookings` | Reserve a place for authenticated member | JWT; ADHERENT only | 201 `BookingResponse`; `Location` header | 401, 403 `FORBIDDEN`/`SUBSCRIPTION_REQUIRED`, 404, 409 `SESSION_FULL`/`ALREADY_RESERVED`/`SESSION_CANCELLED`/`SESSION_NOT_BOOKABLE` |
| `DELETE /api/v1/bookings/{bookingId}` | Cancel booking by booking resource ID | JWT; ADHERENT own, ADMIN any, COACH own session | 204 no body | 401, 403, 404, 409 `BOOKING_NOT_CANCELLABLE` |
| `GET /api/v1/bookings?sessionId=&classId=&weekOf=` | Personal, coach-scoped, or admin reservation list; optional filters | JWT; all roles, server-enforced scope | 200 array of `BookingResponse` | 400 invalid filter/week, 401, 403 |
| `GET /api/v1/sessions/{sessionId}/bookings` | List one session's reservations | JWT; ADMIN, COACH owning the session | 200 array of `BookingResponse` | 401, 403 `SESSION_OUT_OF_SCOPE`, 404 |

Reservation creation has no body; `memberId` is derived from the authenticated principal/member link. Its success response is the `BookingResponse` example above. Cancellation has no body and returns 204; subsequent schedule/detail/list calls must reflect the cancellation. Global list example:

```json
[
  {
    "id": "50000000-0000-4000-8000-000000000001",
    "sessionId": "30000000-0000-4000-8000-000000000001",
    "courseTitle": "Yoga flow",
    "startsAt": "2027-01-04T19:00:00+01:00",
    "endsAt": "2027-01-04T20:00:00+01:00",
    "memberId": "60000000-0000-4000-8000-000000000001",
    "memberDisplayName": "Sara A.",
    "status": "BOOKED",
    "cancellationReason": null,
    "createdAt": "2026-12-20T12:00:00+01:00"
  }
]
```

ADMIN can list all bookings and filter by `sessionId`, `classId`, or `weekOf`; COACH is constrained to their sessions; ADHERENT is constrained to their own bookings regardless of filters. The session-specific list is for ADMIN and owning COACH only. Cancellation scope is enforced server-side.

Business rules:

- `bookedSeats = count(BOOKED, CHECKED_IN)`; `WAITLISTED`, `CANCELLED`, and `NO_SHOW` do not consume seats.
- For `SCHEDULED`, `availableSeats = max(0, capacity - bookedSeats)`; for `CANCELLED` or `COMPLETED`, it is zero.
- Do not create waitlist rows or promote waitlisted members. A pre-existing `WAITLISTED` row counts as an active duplicate for the same member/session.
- Require an active subscription valid for the booking date; return 403 `SUBSCRIPTION_REQUIRED` otherwise.
- Reject duplicate active reservation with 409 `ALREADY_RESERVED`; reject no capacity with `SESSION_FULL`; reject cancelled/completed session with `SESSION_CANCELLED`/`SESSION_NOT_BOOKABLE`.
- Member cancellation is allowed for `BOOKED` or `WAITLISTED`; other states return `BOOKING_NOT_CANCELLABLE`. Set status `CANCELLED`, reason `MEMBER_CANCELLED`, and retain the record.
- Capacity check plus booking insert must be atomic (locking or equivalent) to prevent concurrent overbooking. Booking cancellation, session cancellation and seat counts must also update transactionally.

## Sprint 2 integration dependencies

These operations are called by existing Sprint 2 services, not new Sprint 3 routes. Paths below are relative to the `/api` base, unlike Sprint 3's `/v1` service paths.

| Method and URL | Frontend purpose | Request | Response/status evidenced by Frontend |
|---|---|---|---|
| `POST /api/auth/login` | Login | `{ "email": "admin@gymflow.local", "password": "<password>" }` | 200 expected by current OpenAPI; root `AuthResponse` with `token`, numeric `id`, `email`, `role`; 401 invalid credentials |
| `POST /api/auth/register` | Registration | `{ "email": "sara@example.test", "password": "<password>" }` | `AuthResponse`; any 2xx is consumed. Duplicate email is displayed; exact status/error code needs Backend confirmation |
| `GET /api/auth/me` | Restore/validate stored session | no body; Bearer token | 200 root `User`; 401 invalid/expired token |
| `GET /api/members?page={n}&pageSize={n}&search=&status=` | Admin member list | query filters; `page`, `pageSize` required by TS type | 200 `MemberPage { items, page, pageSize, total }` |
| `POST /api/members` | Create a member profile | member fields below | 201 `Member`; service strips `avatarUrl` |
| `GET /api/members/{memberId}` | Member detail | path ID | 200 `Member` |
| `PATCH /api/members/{memberId}` | Edit/archive member (archive sends `{ "status": "INACTIVE" }`) | partial member fields | 200 `Member`; service strips `avatarUrl` |
| `POST /api/members/{memberId}/link-account` | Link an existing user account to member profile | `{ "email": "sara@example.test" }` | Any 2xx `Member` is consumed; detail UI expects `accountLinked` to become true |

Member create example:

```json
{
  "firstName": "Sara",
  "lastName": "El Amrani",
  "email": "sara@example.test",
  "phone": "+212600000000",
  "locationId": "10000000-0000-4000-8000-000000000001",
  "status": "LEAD",
  "birthDate": "1998-04-12"
}
```

Member list query example: `GET /api/members?page=1&pageSize=20&search=sara&status=ACTIVE`.

Member list response example:

```json
{
  "items": [
    {
      "id": "60000000-0000-4000-8000-000000000001",
      "firstName": "Sara",
      "lastName": "El Amrani",
      "email": "sara@example.test",
      "phone": "+212600000000",
      "locationId": "10000000-0000-4000-8000-000000000001",
      "status": "ACTIVE",
      "birthDate": "1998-04-12",
      "createdAt": "2026-12-20T12:00:00+01:00",
      "accountLinked": true
    }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 1
}
```

Member PATCH body example:

```json
{ "phone": "+212611111111", "status": "ACTIVE" }
```

Member link-account body example:

```json
{ "email": "sara@example.test" }
```

`avatarUrl` is not sent to the Backend. Member account linking is an actual existing API adapter call (`memberAccountApiService.linkAccount`) used from the Admin member detail page. However, it is absent from both the old API contract and the prior OpenAPI. No second account-link endpoint should be invented; implement the exact route above or document a coordinated change. Linking associates an existing user by email and must not create credentials or disclose account secrets.

## Error catalogue and Frontend behaviour

All Sprint 3 codes below are already present in the approved OpenAPI enum/contract and/or Mock adapters. Example shape:

```json
{ "code": "SESSION_FULL", "message": "Cette séance est complète.", "details": [], "traceId": "req-example" }
```

| HTTP | Code | Meaning | Frontend behaviour |
|---:|---|---|---|
| 400 or 422 as endpoint specifies | `VALIDATION_ERROR` | Malformed filters/body or invalid fields | Show returned message/field details; keep form values |
| 401 | `UNAUTHORIZED` | Missing, invalid or expired JWT | Axios checks `/auth/me`; clears AuthContext/token only if that validation also fails |
| 403 | `FORBIDDEN` | Authenticated role/scope cannot perform action | Show permission error; do not log out |
| 403 | `SUBSCRIPTION_REQUIRED` | No eligible active subscription | Show “Votre abonnement ne permet pas de réserver cette séance.” |
| 403 | `SESSION_OUT_OF_SCOPE` | Coach/session ownership mismatch | Show authorization error |
| 404 | `NOT_FOUND` | Requested record is absent | Show not-found error |
| 404 | `RELATED_RESOURCE_NOT_FOUND` | Referenced class, coach or location absent | Show related-resource error |
| 409 | `COURSE_ALREADY_EXISTS` | Duplicate course definition | Show duplicate course message |
| 409 | `COURSE_IN_USE` | A session references the course | Prevent delete and keep record |
| 409 | `SESSION_SCHEDULE_CONFLICT` | Coach or room overlaps another scheduled session | Show schedule conflict; keep form values |
| 409 | `CAPACITY_BELOW_BOOKED` | Capacity below active seat-consuming booking count | Show minimum-capacity detail; no booking is deleted |
| 409 | `SESSION_FULL` | No available seat at commit time | Show full message; availability refreshes |
| 409 | `ALREADY_RESERVED` | Existing active reservation for same member/session | Show duplicate message and refresh |
| 409 | `SESSION_CANCELLED` | Session is cancelled | Show cancellation message |
| 409 | `SESSION_NOT_BOOKABLE` | Session is completed/not bookable | Show not-bookable message |
| 409 | `BOOKING_NOT_CANCELLABLE` | Booking is cancelled, checked in or no-show | Show cancellation refusal |

The error mapper explicitly translates the six booking codes `SUBSCRIPTION_REQUIRED`, `SESSION_FULL`, `ALREADY_RESERVED`, `SESSION_CANCELLED`, `SESSION_NOT_BOOKABLE`, and `BOOKING_NOT_CANCELLABLE`; other errors use the Backend `message` or generic status-based text. The contract and frontend Mock error constructors do not always use the same exact French sentence, but they use the same codes. Backend should treat `code` as stable and `message` as user-readable/localizable.

## Frontend call mapping

| Frontend service/function | HTTP call | Request DTO/params | Response DTO | Mock equivalent |
|---|---|---|---|---|
| `classesApi.list` | GET `/v1/classes` | none | `FitnessClass[]` | Shared store catalogue |
| `classesApi.create` | POST `/v1/classes` | `FitnessClassInput` | `FitnessClass` | Validate/insert shared store |
| `classesApi.update` | PUT `/v1/classes/{classId}` | path ID + full `FitnessClassInput` | `FitnessClass` | Validate/update shared store |
| `classesApi.delete` | DELETE `/v1/classes/{classId}` | path ID | void/204 | Refuse in-use course, then remove shared record |
| `sessionsApi.listForWeek` | GET `/v1/sessions?weekOf=...` | Monday date | `ClassSession[]` | Filter shared sessions and compute seat fields |
| `sessionsApi.getById` | GET `/v1/sessions/{sessionId}` | path ID | `ClassSession` | Join class/coach and compute seat fields |
| `sessionsApi.create` | POST `/v1/sessions` | `ClassSessionInput` | `ClassSession` | Validate ownership/references/overlap and insert |
| `sessionsApi.update` | PUT `/v1/sessions/{sessionId}` | path ID + full `ClassSessionInput` | `ClassSession` | Validate ownership, capacity, overlap and update |
| `sessionsApi.cancel` | DELETE `/v1/sessions/{sessionId}` | path ID | `ClassSession` | Soft cancel session and active bookings |
| `bookingsApi.create` | POST `/v1/sessions/{sessionId}/bookings` | path ID, **no body** | `BookingResponse` | Validate role/member/subscription/duplicate/capacity; insert shared booking |
| `bookingsApi.cancel` | DELETE `/v1/bookings/{bookingId}` | path ID, no body | void/204 | Authorize scope, update status/reason in shared store |
| `bookingsApi.list` | GET `/v1/bookings` | optional `sessionId`, `classId`, `weekOf` | `BookingResponse[]` | Filter shared bookings and role-scope results |
| `bookingsApi.listForSession` | GET `/v1/sessions/{sessionId}/bookings` | path ID | `BookingResponse[]` | ADMIN all / owning COACH only |
| `authService.login` | POST `/auth/login` | `Credentials { email, password }` | root `{ token, id, email, role }` | Mock auth service |
| `authService.register` | POST `/auth/register` | `Credentials` | root `{ token, id, email, role }` | Mock auth service; new role ADHERENT |
| `authService.getCurrentUser` | GET `/auth/me` | Bearer token | `{ id, email, role }` | Mock AuthContext preview |
| `membersService.listMembers` | GET `/members` | page/pageSize/search/status | `MemberPage` | Shared store page adapter |
| `membersService.getMember` | GET `/members/{memberId}` | path ID | `Member` | Shared store lookup |
| `membersService.createMember` | POST `/members` | `MemberInput` minus `avatarUrl` | `Member` | Shared store insert |
| `membersService.updateMember` / `archiveMember` | PATCH `/members/{memberId}` | `MemberPatch`; archive sends status only | `Member` | Shared store update |
| `memberAccountApiService.linkAccount` | POST `/members/{memberId}/link-account` | `{ email }` | `Member` | No Mock equivalent is used by the API-only detail-page action |

TanStack Query invalidation after booking create/cancel refreshes `['sprint3','sessions']`, `['sprint3','session', sessionId]`, and `['sprint3','bookings']`. Session management invalidates the Sprint 3 root after mutations.

## Database implementation guidance

The following relationships/constraints are suggestions unless listed as a mandatory contract rule above.

| Entity | Suggested relation/constraint | Contract status |
|---|---|---|
| `FitnessClass` | Reusable definition. Unique normalized name only if Backend accepts the Mock duplicate rule. Do not cascade-delete sessions. | Course fields and `COURSE_IN_USE` behaviour are contract; exact uniqueness/case folding is unresolved. |
| `ClassSession` | FK to class, coach, and location. Index `(location_id, starts_at)` and coach/time. Store room, interval, capacity, status. | FKs, valid interval/capacity, ownership and capacity floor are required. Overlap constraint is currently Mock behavior/contract error but precise scope (same coach, same location+room, timezone) needs agreement. |
| `User` / `Coach` | Coach row linked to user; principal lookup derives the coach ID. | Coach ownership enforcement is mandatory; exact schema is a Backend choice. |
| `User` / `Member` | A user account must resolve to at most the intended member profile; linking endpoint accepts email and member path ID. | Required operationally by booking ownership; uniqueness/nullable policy and response `accountLinked` field are unresolved. |
| `Member` | FK to location; email uniqueness policy should be explicit. Avoid returning unnecessary PII in booking DTO. | Existing Sprint 2 member fields follow its DTO; exact uniqueness is not specified here. |
| `Subscription` | FK to member and plan; index member/status/date validity for reservation eligibility. | Booking requires an active eligible subscription. Whether eligibility is evaluated at booking time or session date needs Backend sign-off; current Mock compares current local date. |
| `Booking` / `Reservation` | FKs to session and member; retain cancellation history; persist status/reason/created time. | No history deletion; one active booking per member/session; cancellation semantics and seat counts are mandatory. |
| `Location` | FK target for sessions, with configured timezone. | `locationId` is required for session input; club timezone governs weekly boundaries. |

To prevent overbooking, execute the capacity read and booking insert in one transaction with a row lock or an equivalent concurrency-safe mechanism. A conditional/partial uniqueness rule can prevent multiple active bookings for one member/session, but must allow a new reservation after a prior booking is cancelled. Session cancellation should update the session and relevant bookings atomically. Capacity updates should lock/check the session and reject a floor below active seat-consuming bookings without deleting or demoting bookings.

## Contract discrepancies and unresolved decisions

1. **Legacy auth request contract mismatch:** `docs/contrat_d_api_gymflow.md` describes registration/login fields such as `nom`, `prenom`, `motDePasse`, `utilisateur` wrapper, and registration response without token. Current `authService` sends `{ email, password }` and requires root `{ token, id, email, role }`. OpenAPI now reflects the current Frontend; Backend owner must confirm/implement this shape or coordinate a migration.
2. **Prefix split:** current services resolve auth/member routes under `/api` and Sprint 3 under `/api/v1`. OpenAPI now uses operation-level `/api` servers for auth/member paths. Confirm this split is intentional.
3. **User/member identity:** auth `id` is numeric in the parser, while `MemberId` and booking IDs are opaque strings. `AuthUser` supports optional `linkedEntityId` but API parsing does not return it. Backend must define server-side user↔member mapping for booking without trusting a request member ID.
4. **Member linking:** `POST /members/{memberId}/link-account` exists in a Frontend adapter but is absent from the older API contract and was absent from OpenAPI. This handoff adds it as a used dependency with request `{ email }`; success status, duplicate/already-linked errors, and response `accountLinked` policy remain unconfirmed.
5. **Registration success status:** Frontend accepts any 2xx. The OpenAPI uses `2XX` and marks canonical status unresolved. Backend should select one (commonly 201 for account creation) and update both documents if fixed.
6. **Coach management of course definitions:** contract permits ADMIN and COACH, but `FitnessClass` has no coach owner. Current policy is staff-wide course CRUD; if coaches should only edit their own definitions, the model needs an agreed ownership relation.
7. **Subscription time rule:** Mock checks a subscription active on the current local date. Contract says active subscription but does not clarify whether it must remain active through the session date or only at reservation time.
8. **Cancellation cutoff and checked-in/no-show cancellation:** contract rejects non-BOOKED/non-WAITLISTED member cancellation but does not specify a time cutoff. Confirm if any cutoff applies.
9. **Schedule overlap constraints and location scope:** Mock rejects overlapping scheduled sessions for the same coach or same location+room. Exact timezone/room normalization and club access rules need sign-off.
10. **Capacity on cancelled sessions:** contract says cancelled-session availability is zero; retained CHECKED_IN rows may still count in `bookedSeats`. Keep these meanings distinct.
11. **Response status/header behavior:** OpenAPI declares the contract's chosen statuses for Sprint 3; the current service consumers mostly validate response bodies and do not inspect `Location`. Registration and account-linking success status remain broad because source code does not constrain them.
12. **Frontend typing:** TypeScript has optional properties for some session enrichments and member display fields that the contract marks required. Backend should return all contract-required session fields; Frontend can tolerate absent values but cannot render equivalent detail reliably.

## Validation status

No real Backend request was made for this handoff. Sprint 3 service calls have Mock and API adapters, but the real APIs are not verified by this document. OpenAPI syntax/schema validation should be run with the repository's installed validator if available; no dependency should be installed just for this handoff. `git diff --check` is an appropriate whitespace check but is not an OpenAPI validator.
