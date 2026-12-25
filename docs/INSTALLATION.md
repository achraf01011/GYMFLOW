# Installation, configuration and deployment — GymFlow

This guide describes the repository's Docker Compose setup. It builds and starts PostgreSQL, the Spring Boot API, and the React frontend from the repository root.

## 1. Prerequisites and versions

For the full stack, install:

- Git.
- Docker Desktop with the Linux engine on Windows/macOS, or Docker Engine on Linux.
- Docker Compose v2 (`docker compose`, not the legacy `docker-compose` command).
- Network access on the first build so Docker can pull the base images and Maven/npm can download dependencies.

The versions used by the repository are:

| Component | Version/configuration |
| --- | --- |
| PostgreSQL | `postgres:17-alpine` |
| Backend runtime | Java 17 (`eclipse-temurin:17-jre`) |
| Backend build | Maven 3.9.9 with Eclipse Temurin 17 |
| Frontend build | Node.js 22 and npm, using `frontend/package-lock.json` |
| Frontend runtime | Nginx Alpine serving the Vite production bundle |
| React / Vite | React 19 / Vite 6, from `frontend/package.json` |

Check the local tools:

```sh
docker --version
docker compose version
git --version
```

Java, Maven, Node.js, and npm do not need to be installed on the host when using Compose.

## 2. Repository setup

Clone the repository and enter its root directory:

```sh
git clone https://github.com/achraf01011/GYMFLOW.git
cd GYMFLOW
```

Use `main` for the stable release or `develop` for integration work. Do not run Compose from `backend` or `frontend`; the Compose file and `.env.example` are at the repository root.

## 3. Environment configuration

Create a private local environment file. On PowerShell:

```powershell
Copy-Item .env.example .env
```

On macOS/Linux:

```sh
cp .env.example .env
```

Edit `.env` and replace `POSTGRES_PASSWORD` and `JWT_SECRET`. Generate a Base64 JWT secret from 32 random bytes:

```sh
openssl rand -base64 32
```

Keep `.env` local. It is ignored by Git. Do not put real passwords or tokens in `.env.example` or source files.

The bootstrap administrator and coach are optional. Leave both bootstrap passwords blank to disable account creation. To create them, set both passwords; each must be 12–72 UTF-8 bytes. Passwords are stored as BCrypt hashes. The SQL seed does not create users or personal data.

## 4. Configuration reference

| Variable | Purpose | Example/default |
| --- | --- | --- |
| `POSTGRES_DB` | Database created by the PostgreSQL image and used by Spring Boot. | `gymflow_db` |
| `POSTGRES_USER` | Local PostgreSQL role. | `gymflow_user` |
| `POSTGRES_PASSWORD` | Local database password; replace the placeholder. | Local-only value |
| `POSTGRES_PORT` | Host port published for PostgreSQL. | `5432` |
| `BACKEND_PORT` | Host port published for the Spring Boot API. | `8080` |
| `FRONTEND_PORT` | Host port published for Nginx/React. | `8000` |
| `VITE_API_BASE_URL` | API base URL embedded into the frontend at image build time. | `http://localhost:8080/api` |
| `VITE_DATA_MODE` | Frontend data source mode. | `api` |
| `JWT_SECRET` | Base64-encoded signing key; generate at least 32 random bytes. | Replace placeholder |
| `GYMFLOW_CORS_ALLOWED_ORIGINS` | Comma-separated browser origins allowed by the API. | `http://localhost:8000,http://127.0.0.1:8000,http://localhost:5173` |
| `GYMFLOW_BOOTSTRAP_ADMIN_EMAIL` | Email for the optional local admin bootstrap account. | `admin@gymflow.local` |
| `GYMFLOW_BOOTSTRAP_ADMIN_PASSWORD` | Optional local admin password. | Empty disables bootstrap accounts |
| `GYMFLOW_BOOTSTRAP_COACH_EMAIL` | Email for the optional local coach bootstrap account. | `coach@gymflow.local` |
| `GYMFLOW_BOOTSTRAP_COACH_PASSWORD` | Optional local coach password. | Empty disables bootstrap accounts |

Compose also sets these container variables; they are derived from the table above and normally do not need to be added to `.env`:

| Container variable | Purpose | Compose value |
| --- | --- | --- |
| `SERVER_PORT` | Spring Boot HTTP port inside the backend container. | `8080` |
| `SPRING_DATASOURCE_URL` | Backend JDBC connection to PostgreSQL on the Compose network. | `jdbc:postgresql://postgres:5432/${POSTGRES_DB}` |
| `SPRING_DATASOURCE_USERNAME` / `SPRING_DATASOURCE_PASSWORD` | Backend database credentials. | `POSTGRES_USER` / `POSTGRES_PASSWORD` |
| `SPRING_JPA_HIBERNATE_DDL_AUTO` | Hibernate schema update behavior. | `update` |

Compose passes the JWT secret, bootstrap settings, and CORS origins to the backend as environment variables too.

Vite embeds `VITE_API_BASE_URL` and `VITE_DATA_MODE` into the static frontend during the image build. Rebuild the frontend after changing either. If changing `BACKEND_PORT`, also change `VITE_API_BASE_URL` to that host port. If changing `FRONTEND_PORT`, add the resulting browser origins to `GYMFLOW_CORS_ALLOWED_ORIGINS`.

## 5. Install and launch the complete stack

From the repository root, build and start all three services:

```sh
docker compose up --build
```

To run in the background instead:

```sh
docker compose up --build -d
```

The startup order is PostgreSQL health check, backend health check, then frontend. PostgreSQL executes `database/migrations/schema.sql` followed by `database/seeds/data.sql` when it initializes a new data directory. The schema reflects the current JPA entities; the seed adds the two built-in subscription plans and their features.

Open the frontend at <http://localhost:8000>. The API is published at <http://localhost:8080>; its health endpoint is <http://localhost:8080/actuator/health>. PostgreSQL is published at port `5432` by default.

Useful checks:

```sh
docker compose ps
docker compose logs --tail=100 postgres backend frontend
docker compose exec postgres sh -c 'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

`postgres` and `backend` should report healthy; `frontend` has its own Nginx health check. Follow live logs with `docker compose logs -f`.

## 6. Database initialization and persistence

The named volume `gymflow_postgres_data` stores PostgreSQL data. `schema.sql` and `data.sql` run automatically only when PostgreSQL initializes an empty data directory. Restarting the stack or rebuilding images preserves the database and does not replay the init scripts.

If an existing database needs the scripts applied manually, first inspect the target database and back it up. Then run:

```sh
docker compose exec postgres sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -f /docker-entrypoint-initdb.d/01-schema.sql'
docker compose exec postgres sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -f /docker-entrypoint-initdb.d/02-data.sql'
```

The plan seed is safe to rerun. `docker compose down` preserves the volume. `docker compose down -v` deletes the database volume and its contents; use it only when intentionally resetting local data.

## 7. Build, health, logs and stop

Build images without starting services:

```sh
docker compose build
```

Rebuild from clean build layers when troubleshooting a stale image:

```sh
docker compose build --no-cache backend frontend
```

Start detached and inspect service status/logs:

```sh
docker compose up --build -d
docker compose ps
docker compose logs -f postgres backend frontend
```

Stop containers and the Compose network while preserving PostgreSQL data:

```sh
docker compose down
```

The named volume remains. To remove it as well, use `docker compose down -v`; this permanently removes local database contents.

## 8. Troubleshooting

### PostgreSQL connection or health-check failure

- Confirm Docker Desktop's Linux engine/Docker Engine is running with `docker info`.
- Check `docker compose ps` and `docker compose logs postgres backend`.
- Confirm `POSTGRES_DB`, `POSTGRES_USER`, and `POSTGRES_PASSWORD` are identical for the database and backend; Compose supplies them to both.
- Wait for PostgreSQL to become healthy before diagnosing the API. The backend is configured to wait for this health check.
- If the named volume was initialized with different credentials, changing `.env` alone does not change the existing database role. Preserve and inspect the data before choosing a migration or reset.

### Port conflicts

Change `POSTGRES_PORT`, `BACKEND_PORT`, or `FRONTEND_PORT` in `.env` to unused host ports. Update `VITE_API_BASE_URL` when changing `BACKEND_PORT`, and update `GYMFLOW_CORS_ALLOWED_ORIGINS` when changing `FRONTEND_PORT`; rebuild the frontend afterward.

### Docker build failures

- Start Docker Desktop/the Docker Engine and check `docker info`.
- First builds require registry and Maven/npm network access.
- Inspect the failing service with `docker compose build --progress=plain backend` or `docker compose build --progress=plain frontend`.
- Retry a clean build with `docker compose build --no-cache backend frontend`.
- Make sure the build is launched from the repository root so both Dockerfiles and their lock/config files are in context.

### Backend startup or unhealthy status

- Read `docker compose logs --tail=200 backend`.
- Check that `JWT_SECRET` is valid Base64 generated from at least 32 random bytes.
- Bootstrap accounts are disabled when both passwords are blank. If enabling them, set both passwords and meet the 12–72 UTF-8 byte limit.
- Confirm the database is healthy and the configured database credentials match.
- Test the public health endpoint with `curl http://localhost:8080/actuator/health`.

### Frontend/API connection errors

- Confirm the backend is healthy and `VITE_API_BASE_URL` points to the host-published API, usually `http://localhost:8080/api`.
- The browser must use a URL listed in `GYMFLOW_CORS_ALLOWED_ORIGINS`.
- `VITE_API_BASE_URL` and `VITE_DATA_MODE` are build-time settings; rebuild with `docker compose up --build -d frontend` after changing them.
- Inspect `docker compose logs frontend backend` and the browser's network panel. Protected API calls require a valid login/JWT.

### Database initialization problems

- Check `docker compose logs postgres` for SQL errors from the init scripts.
- Verify that both mounted files exist at `database/migrations/schema.sql` and `database/seeds/data.sql`.
- PostgreSQL only runs the init directory on an empty data directory. For a retained volume, apply a safe migration/seed explicitly; do not delete data merely to rerun initialization.
- The API's JPA `ddl-auto` setting is `update`, but the SQL files are the repository's initial schema and starter catalogue.
