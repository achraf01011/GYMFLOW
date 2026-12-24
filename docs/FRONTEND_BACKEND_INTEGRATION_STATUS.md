# Frontend / Backend Integration Status

## Current state

The frontend now runs in API-only mode. Auth, members, plans, subscriptions, payments, course definitions, sessions, and bookings use the shared Axios client; there is no runtime fallback to local mock fixtures. Unsupported areas display an explicit Backend-unavailable state.

## Endpoint status

| API area | Frontend request | Backend mapping | Status |
| --- | --- | --- | --- |
| Auth | `/api/auth/login`, `/register`, `/me` | Present | Connected; live authenticated flow not verified here |
| Members | `/api/members...` | Present | Connected |
| Classes | `/api/v1/classes...` | Present | Connected |
| Weekly sessions | `GET /api/v1/sessions?weekOf=...`, `GET /{id}` | Present | Connected |
| Booking create/cancel/list | `POST /sessions/{id}/bookings`, `DELETE /bookings/{id}`, `GET /bookings` | Present | Connected |
| Per-session booking list | `GET /bookings?sessionId=...` | Present as a filter | Frontend uses actual Backend-supported route; contract also names a missing nested route |
| Session management | `POST/PUT/DELETE /api/v1/sessions...` | Missing | Frontend ready; Backend required |
| Plans/subscriptions/payments | `/api/v1/plans`, `/members/{id}/subscriptions`, `/me/subscription`, `/payments` | Present | Connected |
| Dashboard analytics | `/api/v1/dashboard/stats` | Missing | Blocked |
| Coach catalogue, progress, access, reports | No compatible endpoints | Missing | Blocked without fabricated data |

## Operational notes

- Copy `frontend/.env.example` to local `.env`; the expected base URL is `http://localhost:8080/api`.
- Existing `.env` was left untouched.
- Mock fixture files remain for historical/development reference, but active pages and services do not select them.
- Only anonymous HTTP checks were possible; they returned expected 401 responses. Authenticated role checks require real credentials and are not reported as passed.
- `npm run lint`, `npm run build`, and `git diff --check` all passed; details are in `FRONTEND_BACKEND_INTEGRATION_REPORT.md`.
