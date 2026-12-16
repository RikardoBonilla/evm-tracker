# EVM Tracker

Internal tool for project leaders to record the progress of their activities and see, in real time,
whether a project is on schedule and on budget, using Earned Value Management (EVM).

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

- Node.js 20 or later
- Docker Desktop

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

## Code quality

```bash
npm run lint          # ESLint
npm run format:check  # Prettier
```
