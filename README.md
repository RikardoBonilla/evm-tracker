# EVM Tracker

Internal tool for project leaders to record the progress of their activities and see, in real time,
whether a project is on schedule and on budget, using Earned Value Management (EVM).

## Repository structure

| Folder                      | Purpose                                             |
| --------------------------- | --------------------------------------------------- |
| `services/projects-service` | CRUD for projects and activities (NestJS + MongoDB) |
| `services/evm-service`      | EVM calculations, no database (NestJS)              |
| `apps/mobile`               | Dashboard for project leaders (React Native)        |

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

## Code quality

```bash
npm run lint          # ESLint
npm run format:check  # Prettier
```
