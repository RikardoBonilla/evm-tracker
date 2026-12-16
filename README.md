# EVM Tracker

Internal tool for project leaders to record the progress of their activities and see, in real time,
whether a project is on schedule and on budget, using Earned Value Management (EVM).

## What it does

- **Projects and activities**: create, list, edit and delete. Each activity has a name, a budget
  (BAC), a planned progress %, an actual progress % and an actual cost (AC).
- **Indicators**: PV, EV, CV, SV, CPI, SPI, EAC and VAC for each activity and for the whole project,
  with the CPI and SPI interpretation (over/under budget, behind/ahead of schedule).
- **Dashboard** (web and phone): a one-line verdict, big CPI and SPI badges (green good, red bad,
  grey not available with the reason), the indicators per activity, and a PV/EV/AC bar chart. Any
  change refreshes the indicators at once.
- **Soft delete**: deleting never removes data. Deleted projects and activities can be restored
  through the API (see `services/projects-service/README.md`).

See [CHANGELOG.md](CHANGELOG.md) for what each release contains.

## EVM formulas

Inputs per activity: BAC (budget at completion), planned %, actual %, AC (actual cost).

| Indicator | Formula         | Meaning                                                   |
| --------- | --------------- | --------------------------------------------------------- |
| PV        | planned % × BAC | Value of the work that should be done by now              |
| EV        | actual % × BAC  | Value of the work actually done                           |
| CV        | EV − AC         | Negative: over budget                                     |
| SV        | EV − PV         | Negative: behind schedule                                 |
| CPI       | EV / AC         | < 1 over budget · = 1 on budget · > 1 under budget        |
| SPI       | EV / PV         | < 1 behind schedule · = 1 on schedule · > 1 ahead         |
| EAC       | BAC / CPI       | Expected total cost if the cost efficiency stays the same |
| VAC       | BAC − EAC       | Negative: expected overrun at the end                     |

- **Project totals** add up BAC, PV, EV and AC over the active activities, then apply the same
  formulas. They never average the activity ratios.
- **Division by zero** never returns a misleading number. The indicator is `null` with a reason
  code: `NO_ACTIVITIES`, `NO_ACTUAL_COST` (CPI when AC is 0), `NO_PLANNED_VALUE` (SPI when PV is 0) or `NO_EARNED_VALUE` (EAC when EV is 0). EAC and VAC are not available when CPI is not.
- **Worked example** (the sample project): Design 10,000 at 100%/100% with AC 9,000; Development
  20,000 at 50%/40% with AC 10,000; Testing 10,000 at 20%/30% with AC 2,500. Totals: PV 22,000,
  EV 21,000, AC 21,500, so CPI 0.98 (over budget) and SPI 0.95 (behind schedule); EAC 40,952.38
  and VAC −952.38.

## Architecture

```text
 Browser / Expo Go app
          │  HTTP (REST)
          ▼
 projects-service :3000 ──── MongoDB :27017
 (projects, activities,      (projects, activities)
  soft delete)
          │  HTTP: POST /evm/evaluate
          ▼
 evm-service :3001
 (EVM formulas, no database)
```

**Why two services:**

- **One responsibility each.** `projects-service` owns the data; `evm-service` only calculates.
  The formulas are pure functions with no database or framework code, so they are easy to test
  (100% coverage) and to reuse.
- **Failure stays contained.** If `evm-service` is down, only `GET .../indicators` answers 503;
  projects and activities keep working. A bad answer from it gives 502.
- **They scale and deploy separately.** The calculation is stateless, so it can run as many copies
  as needed without touching the database.

The app talks only to `projects-service`, so there is one URL to configure and no API gateway to
run. Indicators are calculated on every request, never stored, so they cannot go stale.

## Repository structure

| Folder                      | Purpose                                             |
| --------------------------- | --------------------------------------------------- |
| `services/projects-service` | CRUD for projects and activities (NestJS + MongoDB) |
| `services/evm-service`      | EVM calculations, no database (NestJS)              |
| `apps/mobile`               | Dashboard for project leaders (React Native)        |
| `database/`                 | MongoDB initialization script                       |
| `docker/`                   | Helper used by the service Dockerfiles              |
| `Jenkinsfile`               | CI pipeline                                         |

## Requirements

- Node.js 22.13+ or 24.3+ (what Expo SDK 58 supports); the Docker images use Node.js 24
- Docker Desktop (or Docker Engine with Compose v2)
- Only Docker is needed for the one-command start below

## Run everything with Docker

One command starts the whole stack: MongoDB with the sample project, `evm-service`,
`projects-service` and the web build of the app. Only Docker is needed.

```bash
cp .env.example .env      # first time only; set your own passwords
docker compose up --build
```

| What                      | URL                            |
| ------------------------- | ------------------------------ |
| App                       | http://localhost:8090          |
| projects-service, Swagger | http://localhost:3000/api-docs |
| evm-service, Swagger      | http://localhost:3001/api-docs |

The containers start in order: MongoDB and `evm-service` first, then `projects-service` once both
are healthy, then the web app. The sample project shows the worked example: CPI 0.98 (over budget)
and SPI 0.95 (behind schedule).

- **Stop**: `Ctrl+C`, or `docker compose down` if you started it with `-d`. The data is kept.
- **Reset the data**: `docker compose down -v` deletes the MongoDB volume. The next start runs
  `database/mongo-init.js` again and recreates the sample project.

Notes:

- The ports can be changed in `.env` (`WEB_PORT`, `PROJECTS_SERVICE_PORT`, `EVM_SERVICE_PORT`,
  `MONGO_PORT`).
- The web app calls the API from the browser, so its URL (`http://localhost:3000`) is written into
  the bundle when the image is built. After changing `PROJECTS_SERVICE_PORT`, rebuild with
  `--build`.
- `MONGO_APP_PASSWORD` goes into a connection URL, so use letters, digits, `-`, `_` or `.`.
- Health checks call `GET /health` on both services; the one in `projects-service` pings MongoDB
  and answers 503 when it is down. MongoDB and `evm-service` are published on `127.0.0.1` only, so
  other computers on the network cannot reach them.
- The images are multi-stage and run as a non-root user. Each service image holds only its compiled
  code and its own production dependencies (see `docker/prune-workspace-deps.mjs`).

## Run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your environment file and set your own passwords:

   ```bash
   cp .env.example .env
   ```

3. Start only MongoDB:

   ```bash
   docker compose up -d mongodb
   ```

   On the first start, `database/mongo-init.js` creates the application user defined in `.env`,
   the `projects` and `activities` collections (with an index on `activities.projectId + deletedAt`)
   and a sample project with 3 activities.
   MongoDB runs it only when the data volume is empty. To run it again, delete the volume with
   `docker compose down -v` (this erases all local data). Do this once if your volume was created
   before soft delete was added, so the activities index is the current one.

4. Start the two services, each in its own terminal. `projects-service` needs a `.env` file
   (see its README); `evm-service` needs none:

   ```bash
   npm run start:dev -w services/evm-service       # http://localhost:3001/api-docs
   npm run start:dev -w services/projects-service  # http://localhost:3000/api-docs
   ```

   The mobile app talks only to `projects-service`. It calls `evm-service` to calculate the
   indicators, so if `evm-service` is not running, `GET /projects/:projectId/indicators` returns 503
   and the rest of the API keeps working.

5. Start the mobile app (see `apps/mobile/README.md` for the `.env` file and for using a phone):

   ```bash
   npm run web -w apps/mobile    # browser, http://localhost:8090
   npm start -w apps/mobile      # phone, scan the QR code with Expo Go
   ```

## Tests and coverage

```bash
npm test            # unit tests with coverage, every workspace
npm run test:e2e    # integration tests of both services
```

- **Unit tests** cover the business layer: the EVM formulas and services in both services, and the
  formatting, status and validation logic of the app. Each suite fails below 80% coverage (today
  all three are at 100%).
- **Coverage report**: after `npm test`, open `coverage/lcov-report/index.html` inside
  `services/evm-service`, `services/projects-service` or `apps/mobile`.
- **Integration tests**: every endpoint has at least one. They start the real NestJS application
  over HTTP. `projects-service` uses an in-memory MongoDB (the first run downloads it, about 85 MB)
  and a fake `evm-service`, so no database or other service needs to be running.
- One workspace only: `npm test -w services/projects-service` (or `-w services/evm-service`,
  `-w apps/mobile`).

## API documentation

| Service          | Swagger UI                     | OpenAPI JSON                        |
| ---------------- | ------------------------------ | ----------------------------------- |
| projects-service | http://localhost:3000/api-docs | http://localhost:3000/api-docs-json |
| evm-service      | http://localhost:3001/api-docs | http://localhost:3001/api-docs-json |

Every endpoint lists its description, request and response schemas and error codes. Integration
tests read the OpenAPI document and check the documented status codes; in `projects-service` the
test fails if any endpoint is missing or lacks one of its codes.

## Continuous integration (Jenkins)

The `Jenkinsfile` defines these stages: install, lint and format check, unit tests with coverage
(the three suites in parallel; each fails below 80%), integration tests, and Docker build of the
three images. On `develop` and `main` it also pushes the images to a registry.

Secrets are not written anywhere in the repository. The registry URL, user and password are read
from HashiCorp Vault with `withVault` (KV v2 path `secret/evm-tracker/registry`), and Jenkins
logs in to Vault with an AppRole credential named `vault-approle`. The tests need no secrets.

**Status, honestly:** the pipeline is written and checked, but it has not run on a real Jenkins
server. It was checked by:

- running the declarative linter of a local Jenkins (with the Pipeline and HashiCorp Vault
  plugins), which accepts it and rejects a broken copy;
- running a job with the same `withVault` arguments, which Jenkins accepts and which fails only
  because no Vault credential exists on that test server;
- running every command of each stage on this machine.

To use it, a Jenkins server needs an agent labelled `docker` with Node.js 24 and the Docker CLI,
the global variable `VAULT_ADDR`, the `vault-approle` credential, and optionally
`EVM_TRACKER_API_URL` (the API URL baked into the web image).

## Branches (Gitflow)

| Branch                                                                         | Purpose                                 |
| ------------------------------------------------------------------------------ | --------------------------------------- |
| `main`                                                                         | Released versions only                  |
| `develop`                                                                      | Integration branch for the next release |
| `feature/project-setup`, `feature/evm-calculation`, `feature/projects-crud`    | One branch and one PR per feature       |
| `feature/activities-crud`, `feature/soft-delete`, `feature/project-indicators` |                                         |
| `feature/mobile-dashboard`, `feature/docker-ci`                                |                                         |
| `fix/health-missing-db`                                                        | A small fix found in review             |
| `release/1.0.0`                                                                | Prepares 1.0.0: version and changelog   |

Every feature and fix was merged into `develop` through a pull request with a merge commit, so the
history shows each one. To release, `release/1.0.0` is merged into `main` (tagged `v1.0.0`) and
back into `develop`. Commit messages are in the imperative mood ("Add …", "Fix …").

## Code quality

```bash
npm run lint          # ESLint
npm run format:check  # Prettier
```

ESLint blocks magic numbers, unused variables, functions over 50 lines and high complexity, so
logic stays small and out of the controllers.
