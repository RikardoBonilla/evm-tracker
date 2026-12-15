# projects-service

NestJS service that owns the data: CRUD for projects and activities, stored in MongoDB.

To return indicators, it sends the activity values to `evm-service` and returns the result.
If `evm-service` is not available, it responds with `503 Service Unavailable`.

## Run

1. Start MongoDB from the repository root: `docker compose up -d`
2. Copy `.env.example` to `.env` and use the application user from the root `.env`
3. Start the service:

```bash
npm run start:dev   # http://localhost:3000 (set PORT to change it)
```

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
