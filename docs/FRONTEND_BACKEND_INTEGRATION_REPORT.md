# GYMFLOW Frontend Backend Integration Report

> Historical integration snapshot. This report records the source state and checks from the integration work when it was written; it is not the current endpoint inventory. For current source mappings and runtime verification limits, see [`FRONTEND_BACKEND_INTEGRATION_STATUS.md`](FRONTEND_BACKEND_INTEGRATION_STATUS.md).

## Executive result

The active Frontend now uses Spring Boot APIs only. Mock adapters and fixtures remain in the repository, but the normal application runtime no longer selects them or silently falls back to them. No Backend files or local `.env` values were changed.

## Implemented changes

- Removed mock authentication and role-preview paths from `AuthContext`, its definition, login page, and auth shell. Login, registration, and current-user retrieval now always use `/api/auth/...`.
- Removed data-mode selection from the shared Axios client. It always attaches the stored bearer token. For a business 401 it verifies `/auth/me`; it only clears the session if that verification also shows the token is invalid.
- Converted classes, sessions, bookings, member, dashboard, plans, subscriptions, and payments page flows to API services only.
- Updated the session-specific booking list to call the Backend’s actual `GET /api/v1/bookings?sessionId=...` filter instead of the absent nested endpoint.
- Detached landing page, generic domain pages, role dashboards, Coach dashboard, progress and reports from fixture-backed queries. Where an endpoint does not exist, the page says so and does not show invented data.
- Added `frontend/.env.example` with a non-secret base URL and updated `frontend/README.md` to document API-only behavior.
- Added the audit and status documents linked below.

## Backend comparison

Present mappings in the checked source:

- `/api/auth/login`, `/api/auth/register`, `/api/auth/me`
- `/api/members` list/create/detail/update and `/api/members/{id}/link-account`
- `/api/v1/classes` GET/POST/PUT/DELETE
- `/api/v1/sessions` weekly list, detail, and nested booking creation
- `/api/v1/bookings` list/filter and cancellation
- `/api/v1/plans`, member subscriptions, current user subscription, and `/api/v1/payments`

Missing mappings that affect current screens:

- `POST /api/v1/sessions`, `PUT /api/v1/sessions/{sessionId}`, and `DELETE /api/v1/sessions/{sessionId}`. The Session Management screen is wired to these contract paths but live mutations will fail until Backend support is added.
- `GET /api/v1/sessions/{sessionId}/bookings`; the frontend uses the existing `GET /api/v1/bookings?sessionId=...` instead.
- `GET /api/v1/dashboard/stats`; role dashboard and reports analytics are marked unavailable.
- APIs for coach catalogue, progress measures, access logs, and reporting.
- `/api/auth/me` does not return the linked Coach entity ID, so a Coach session-management page cannot safely infer ownership or create self-assigned sessions. No synthetic coach IDs are used.

Other observed response mismatches:

- Backend `BookingResponse` has no `cancellationReason` property.
- Backend maps validation error details to a string list; frontend should treat this as an API message/details payload rather than assuming a field-error object.
- Backend weekly session boundaries are calculated in UTC while the proposed contract describes club timezone behavior.
- Backend availability calculation can report capacity for cancelled/completed sessions; the frontend normalizes their available seats to zero.

## Authentication and role behavior

The frontend keeps the existing `RequireRole` route guards and AuthContext architecture. Authentication state is backed by the server response and `/auth/me`; token attachment is centralized. Backend authorization remains authoritative. Current Backend security rules observed in source allow class mutation for ADMIN/COACH, booking creation for ADHERENT, and role-scoped booking cancellation/listing. The frontend cannot establish that all allowed role flows succeed against live data without credentials.

## HTTP and validation results

- Anonymous `GET http://localhost:8080/api/auth/me`: 401, expected for a protected endpoint.
- Anonymous `GET http://localhost:8080/api/v1/plans`: 401, expected by the current security configuration.
- Anonymous `GET http://localhost:8080/api/v1/sessions?weekOf=2026-12-21`: 401, expected for a protected endpoint.
- No authenticated ADMIN, COACH, or ADHERENT calls were run because no credentials were supplied. Therefore login, JWT acceptance, and role-specific business operations are not claimed as live-tested.
- Docker CLI/Compose inspection was blocked by named-pipe access denial in this environment; no container restart was attempted.
- `npm run lint`: passed.
- `npm run build`: passed (`tsc -b` and Vite production bundle).
- `git diff --check`: passed; Git printed only normal LF-to-CRLF working-copy notices.

## Files changed in this integration work

- `frontend/src/contexts/AuthContext.tsx`
- `frontend/src/contexts/AuthContextDefinition.ts`
- `frontend/src/contexts/AppProviders.tsx`
- `frontend/src/services/axiosInstance.ts`
- `frontend/src/features/auth/components/AuthShell.tsx`
- `frontend/src/features/auth/pages/LoginPage.tsx`
- `frontend/src/features/auth/pages/LandingPage.tsx`
- `frontend/src/features/classes/services/classesApi.ts`
- `frontend/src/features/schedule/services/sessionsApi.ts`
- `frontend/src/features/schedule/pages/SessionManagementPage.tsx`
- `frontend/src/features/reservations/services/bookingsApi.ts`
- `frontend/src/features/members/services/memberService.ts`
- `frontend/src/features/members/pages/MemberDetailsPage.tsx`
- `frontend/src/features/dashboard/services/dashboardService.ts`
- `frontend/src/features/dashboard/services/apiDashboardService.ts`
- `frontend/src/features/dashboard/pages/RoleDashboardPage.tsx`
- `frontend/src/features/dashboard/pages/CoachDashboardPage.tsx`
- `frontend/src/features/subscriptions/pages/AdminPlansPage.tsx`
- `frontend/src/features/subscriptions/pages/AdminSubscriptionsPage.tsx`
- `frontend/src/features/subscriptions/pages/MySubscriptionPage.tsx`
- `frontend/src/features/payments/pages/AdminPaymentsPage.tsx`
- `frontend/src/features/shared/pages/BackendFeatureUnavailable.tsx`
- `frontend/src/features/shared/pages/DomainPage.tsx`
- `frontend/src/features/progress/pages/ProgressPage.tsx`
- `frontend/src/features/reports/pages/ReportsPage.tsx`
- `frontend/.env.example`
- `frontend/.gitignore` (allow the safe `.env.example` file to be tracked)
- `frontend/README.md`
- `docs/FRONTEND_SPRINT_AUDIT.md`
- `docs/FRONTEND_BACKEND_INTEGRATION_STATUS.md`
- `docs/FRONTEND_BACKEND_INTEGRATION_REPORT.md`

The working tree also contains pre-existing modifications from earlier GYMFLOW Sprint 3 work. They were not treated as new Backend changes; the final `git status` should be reviewed against the existing baseline.
