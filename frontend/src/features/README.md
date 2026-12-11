# Feature folders

Each product feature owns its pages, components, hooks, services, types and validation schemas as those are introduced. Shared infrastructure stays in `contexts`, `layouts`, `routes`, `components/shared` and `services`.

The existing auth, dashboard and member services now live under their feature folders. Their previous `services/*` paths remain as compatibility re-exports while the rest of the frontend is migrated.

Planned feature areas: auth, dashboard, members, coaches, subscriptions, payments, classes, schedule, reservations, access-control, progress, reports and settings.

Each feature may add `types/`, `mocks/`, `services/`, `hooks/`, `components/` and `pages/` as it is implemented. Do not add unused layers just to fill a template.
