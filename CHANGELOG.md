# Changelog

All notable changes to GymFlow are documented here. This project follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

# GYMFLOW v1.0.0 – First Stable Release

## Highlights
- Integrated React frontend and Spring Boot backend.
- Docker Compose deployment with PostgreSQL.
- Automated database schema and seed initialization.
- CI pipeline with backend Maven tests and frontend build.
- Updated installation, configuration, deployment, and troubleshooting documentation.

## Validation
- Backend: 45 tests passed.
- Frontend: lint and production build passed.
- Docker Compose: PostgreSQL, Spring Boot, and React services started successfully.
- Backend health check: UP.
- Frontend: HTTP 200.

## Deployment
Start the application using:

```bash
docker compose up --build
```

See `CHANGELOG.md` and the project documentation for more details.




## [1.0.0] - 2026-12-25

### Added

- Role-based authentication and account registration, login, and current-user endpoints.
- Member management with search, filtering, updates, and optional account linking; subscription plan and subscription workflows; and payment entry with paginated history.
- Coach management, course management, session planning, and weekly schedule views.
- Member reservations with subscription validation, duplicate-booking prevention, capacity protection, and cancellation.
- Member progress records and physical measurement tracking.
- Dashboard statistics for role-specific views.
- Docker Compose deployment for PostgreSQL, the Spring Boot API, and the React frontend, with persistent database storage, health checks, and SQL initialization scripts.
- Installation, configuration, deployment, and troubleshooting documentation.

### Changed

- PostgreSQL initialization now creates the schema and seeds the built-in subscription plans and plan features on a fresh data volume.
- Backend CORS origins can be configured through environment variables for local frontend ports.
- Backend Docker image packaging runs Maven tests before producing the runtime image.

### Fixed

- Docker Compose now publishes the frontend and API to host ports while retaining a private service network.
- Health-check requests are permitted by backend security configuration.

## [0.3.0] - 2026-12-24

### Added

- Course management for coaches and administrators, including course catalogue, creation, updates, and deletion.
- Session planning and weekly schedule views, with coach, location, and capacity details.
- Member reservations with subscription checks, duplicate-booking prevention, capacity protection, booking lists, and cancellation.

### Fixed

- Coach email normalization in session assignment and ownership checks.

## [0.2.0] - 2026-12-17

### Added

- Initial member management workflows: create, search, filter, view and update member records, with optional account linking.
- Subscription plan catalog and subscription workflows: create and list subscriptions, and view a member's current subscription.
- Payment record entry and paginated history, including an optional link between a payment and a subscription.
