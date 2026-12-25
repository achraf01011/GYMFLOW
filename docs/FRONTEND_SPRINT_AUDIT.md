# GYMFLOW Frontend Sprint Audit

## Scope and method

This audit covers the React/TypeScript frontend and compares its active service calls with the Spring Boot controllers currently present in the repository. “Implemented” means the page and request path exist; it does not mean authenticated production traffic was verified. The Backend process answered anonymous checks, but no account credentials were supplied for authenticated HTTP validation.

## Architecture

- React Router routes in `frontend/src/routes/appRouter.tsx`, wrapped by the existing layouts and role guards.
- Feature-based modules under `frontend/src/features` for auth, members, classes, schedule, reservations, subscriptions, payments, dashboard, reports, and progress.
- Shared Axios configuration in `frontend/src/services/axiosInstance.ts`; it attaches the stored JWT and verifies `/auth/me` after a business 401 before clearing a token.
- Auth state in `frontend/src/contexts/AuthContext.tsx`; startup validates a stored token using `/auth/me`.
- TanStack Query hooks own loading, invalidation, and mutation state.
- `VITE_API_BASE_URL` is the only active runtime data configuration. `.env.example` now documents `http://localhost:8080/api`; local `.env` is not changed.

## Active feature coverage

| Feature / user story | Frontend state | Backend evidence / gap |
| --- | --- | --- |
| UC1/UC2 authentication | API-connected | `/api/auth/login`, `/register`, `/me` exist. DTOs use numeric user ID, email, role, and token. |
| UC9 members | API-connected | `/api/members` list/create/detail/update and account-link routes exist. |
| UC10 member account linking | API-connected | `POST /api/members/{id}/link-account` exists. |
| UC11 plans, subscriptions, payments | API-connected where endpoints exist | Plans GET, member subscriptions GET/POST, current subscription GET, payments GET/POST exist. Some screens rely on these; authenticated access was not verified. |
| UC7 course definitions | API-connected | `/api/v1/classes` GET/POST/PUT/DELETE exists. |
| UC3 weekly schedule and UC4 booking | API-connected | `/api/v1/sessions` GET/detail and session booking POST exist; `/api/v1/bookings` GET/filter and DELETE exist. |
| UC7 scheduled-session administration | Partial / Backend-blocked | Frontend calls documented POST/PUT/DELETE `/api/v1/sessions`, but the current controller has no such mappings. COACH ownership cannot be derived because `/auth/me` has no linked coach ID. |
| UC12 reservation lists | API-connected with route adaptation | Backend supports `GET /api/v1/bookings` filters including `sessionId`; frontend uses that for session-specific listing. Backend lacks `GET /sessions/{id}/bookings`. |
| Dashboard analytics | Backend-blocked | Frontend targets `/api/v1/dashboard/stats`; no dashboard controller exists. Pages now explain this instead of presenting calculated mock KPIs. |
| Coach catalogue, access logs, progress, reports, settings | Backend-blocked | No matching active Backend endpoints were found. Pages no longer consume fixtures and show a clear unavailable state. |

## Mock-data audit

Fixtures and old mock-only adapters remain in `frontend/src/features/*/mocks`, `frontend/src/shared/mocks`, `mockAuthService.ts`, `mockMembersService.ts`, `mockDashboardService.ts`, and `domainService.ts`. The active app providers, auth flow, feature pages, and direct API services no longer select these adapters. `LandingPage`, role dashboards, generic domain pages, progress, and reports were specifically detached from mock-backed hooks. The `npm run mock` script remains a developer utility only; it is not selected by the application at runtime.

## Security and integration observations

- Role route guards are frontend navigation controls; backend `SecurityConfig` is the actual authorization boundary.
- The JWT request interceptor sends `Authorization: Bearer <token>` for protected calls.
- On a business 401 with a stored token, Axios checks `/auth/me`; an invalid session clears state, while a still-valid session is preserved.
- Backend authorization observed: classes read for all roles and mutation for ADMIN/COACH; sessions/bookings read for all roles; booking creation for ADHERENT; plan reads for all roles; payment operations ADMIN; subscriptions are scoped by role and service.
- Dashboard endpoint is absent. This is a functional gap, not a frontend authentication failure.
- Backend returns cancelled/completed session availability inconsistent with the contract; the frontend normalizes available seats to zero for non-scheduled sessions.
- Backend booking responses do not include `cancellationReason`; the UI must not depend on that property.

## Validation limits

Anonymous HTTP checks to auth-me, plans, and weekly sessions returned 401, which is expected for protected endpoints. Docker inspection could not be completed because the Docker named-pipe access was denied in this environment. No authenticated ADMIN/COACH/ADHERENT request can be claimed as verified.
