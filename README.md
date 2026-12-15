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

## Requirements

- Node.js 20 or later
- Docker Desktop

## Run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your environment file and set your own passwords:

   ```bash
   cp .env.example .env
   ```

3. Start MongoDB:

   ```bash
   docker compose up -d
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
   npm run web -w apps/mobile    # browser, http://localhost:8081
   npm start -w apps/mobile      # phone, scan the QR code with Expo Go
   ```

## Code quality

```bash
npm run lint          # ESLint
npm run format:check  # Prettier
```
