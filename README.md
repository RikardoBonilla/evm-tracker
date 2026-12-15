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

## Code quality

```bash
npm run lint          # ESLint
npm run format:check  # Prettier
```
