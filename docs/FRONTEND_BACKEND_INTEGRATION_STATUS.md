# Frontend / Backend Integration Status

This status describes the current `develop` source tree. It records source-level API mappings; it does not claim an authenticated end-to-end Docker run. The deployment procedure and runtime health checks are documented in [`INSTALLATION.md`](INSTALLATION.md).

## Implemented source mappings

| Area | Frontend/API path | Backend source | Status |
| --- | --- | --- | --- |
| Authentication | `/api/auth/login`, `/register`, `/me` | `AuthController` | Implemented |
| Members and account linking | `/api/members...` | `MemberController` | Implemented |
| Coaches | `/api/v1/coaches...` | `CoachController` | Implemented |
| Courses | `/api/v1/classes...` | `CourseController` | Implemented |
| Schedule and sessions | `/api/v1/sessions...` | `SessionController` | Implemented |
| Bookings/reservations | `/api/v1/bookings...` and `/sessions/{id}/bookings` | `BookingController`, `SessionController` | Implemented |
| Plans and subscriptions | `/api/v1/plans`, `/members/{id}/subscriptions`, `/me/subscription` | `PlanController`, `SubscriptionController`, `MySubscriptionController` | Implemented |
| Payments | `/api/v1/payments...` | `PaymentController` | Implemented |
| Dashboard statistics | `/api/v1/dashboard/stats` | `DashboardController` | Implemented |
| Progress tracking | `/api/v1/progress...` | `ProgressController` | Implemented |
| Physical measurements | `/api/suivi...` | `PhysicalMeasurementController` | Implemented |

## Verification limits

- Backend unit and integration tests run through Maven; see the final validation report for the exact run.
- Frontend build and lint are separate checks. The project currently has no frontend test script.
- API paths were compared against the checked-in controllers and frontend services.
- Authenticated browser flows depend on configured bootstrap credentials and must be tested against a running Compose stack.
- PostgreSQL initialization scripts run only when the named data volume is first initialized. See `INSTALLATION.md` before resetting or reseeding a persistent database.
