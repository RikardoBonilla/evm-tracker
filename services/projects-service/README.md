# projects-service

NestJS service that owns the data: CRUD for projects and activities, stored in MongoDB.

To return indicators, it sends the activity values to `evm-service` and returns the result.
If `evm-service` is not available, it responds with `503 Service Unavailable`.

## Run

1. Start MongoDB from the repository root: `docker compose up -d mongodb`
2. Copy `.env.example` to `.env` and use the application user from the root `.env`
3. Start `evm-service` (needed only for the indicators endpoint)
4. Start the service:

```bash
npm run start:dev   # http://localhost:3000, Swagger UI at http://localhost:3000/api-docs
```

| Variable                 | Purpose                                                      | Default    |
| ------------------------ | ------------------------------------------------------------ | ---------- |
| `MONGODB_URI`            | MongoDB connection, with the application user                | (required) |
| `EVM_SERVICE_URL`        | Base URL of `evm-service`, e.g. `http://localhost:3001`      | (required) |
| `EVM_SERVICE_TIMEOUT_MS` | How long to wait for `evm-service` before answering with 503 | `5000`     |
| `PORT`                   | HTTP port                                                    | `3000`     |
| `CORS_ORIGINS`           | Browser origins allowed to call the API, comma-separated     | (none)     |

## Health check

`GET /health` pings MongoDB. It answers 200 `{ "status": "ok", "database": "up" }`, or 503 when
MongoDB is not connected or does not answer within 2 seconds. The Docker health check uses it.
`evm-service` is not checked: without it only the indicators fail, and the rest of the API works.

## API documentation

Swagger UI at `/api-docs` (`/api-docs-json` for the OpenAPI document). Every endpoint lists its
description, request and response schemas and error codes. An integration test fails if an endpoint
is missing from it or does not document exactly its status codes.

## Endpoints

| Method | Path                    | Success | Errors        |
| ------ | ----------------------- | ------- | ------------- |
| POST   | `/projects`             | 201     | 400           |
| GET    | `/projects`             | 200     |               |
| GET    | `/projects/:id`         | 200     | 400, 404      |
| PATCH  | `/projects/:id`         | 200     | 400, 404      |
| DELETE | `/projects/:id`         | 204     | 400, 404      |
| POST   | `/projects/:id/restore` | 200     | 400, 404, 409 |

| Method | Path                                                  | Success | Errors        |
| ------ | ----------------------------------------------------- | ------- | ------------- |
| POST   | `/projects/:projectId/activities`                     | 201     | 400, 404      |
| GET    | `/projects/:projectId/activities`                     | 200     | 400, 404      |
| GET    | `/projects/:projectId/activities/:activityId`         | 200     | 400, 404      |
| PATCH  | `/projects/:projectId/activities/:activityId`         | 200     | 400, 404      |
| DELETE | `/projects/:projectId/activities/:activityId`         | 204     | 400, 404      |
| POST   | `/projects/:projectId/activities/:activityId/restore` | 200     | 400, 404, 409 |

Activity rules: BAC greater than 0, planned and actual progress from 0 to 100, actual cost not negative.

## Indicators

| Method | Path                              | Success | Errors             |
| ------ | --------------------------------- | ------- | ------------------ |
| GET    | `/projects/:projectId/indicators` | 200     | 400, 404, 502, 503 |

Returns PV, EV, AC, CV, SV, CPI, SPI, EAC and VAC for each active activity (with its `activityId`)
and for the whole project, plus the CPI and SPI interpretation (`costStatus`, `scheduleStatus`).
Deleted activities are left out. An indicator that cannot be calculated is `null` with a reason code.

- **404**: the project does not exist or is deleted. `evm-service` is not called.
- **503**: `evm-service` is down or did not answer within `EVM_SERVICE_TIMEOUT_MS`.
- **502**: `evm-service` answered, but with an error status or a response that cannot be used.

The indicators are calculated on every request and never stored, so they always match the current
activities.

## Soft delete

Nothing is ever removed from MongoDB, so the cost and progress history of a project stays auditable
and a deletion can be undone.

- **DELETE** sets `deletedAt` to the current time and returns 204. While active, `deletedAt` is `null`.
- **Deleted documents are invisible to the API**: GET returns 404, lists leave them out, and PATCH,
  DELETE and creating activities in a deleted project return 404.
- **Cascade**: deleting a project also deletes its active activities, with the **same** `deletedAt`.
- **Restore a project**: brings back the project and only the activities deleted in that same cascade
  (same `deletedAt`). An activity deleted before the project stays deleted.
- **Restore an activity**: only while its project is active; otherwise 404 (restore the project first).
- **409 Conflict**: restoring a project or activity that is not deleted.

The "not deleted" filter lives in one place, `src/common/soft-delete/soft-delete.plugin.ts`: a Mongoose
query hook adds `deletedAt: null` to every query that reads or updates documents. Only the restore
queries opt in to see deleted documents. The activities index covers `projectId + deletedAt`, the
filter used to list a project's active activities.

### Known limit

Project restore finds its cascade by an exact `deletedAt` match. If an activity were deleted on its
own in the same millisecond as its project, restoring the project would bring that activity back too.
A person cannot trigger two deletes that close together, so this is accepted.

## Test

```bash
npm test            # unit tests with coverage (fails below 80%), no database needed
npm run test:e2e    # integration tests against a temporary in-memory MongoDB
```

The integration tests use `mongodb-memory-server`, not your local database or Docker.
The first run downloads the MongoDB binary (about 85 MB) and can take a few minutes;
later runs reuse the cached binary and take a few seconds.

They do not need `evm-service` running either. The indicators tests start a small fake `evm-service`
that records what this service sends and answers with the worked example, because the services
share no code. They also cover `evm-service` being down and too slow (503). The real calculation is
tested in `evm-service` itself.
