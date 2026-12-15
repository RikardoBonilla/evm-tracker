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

| Method | Path            | Success | Errors   |
| ------ | --------------- | ------- | -------- |
| POST   | `/projects`     | 201     | 400      |
| GET    | `/projects`     | 200     |          |
| GET    | `/projects/:id` | 200     | 400, 404 |
| PATCH  | `/projects/:id` | 200     | 400, 404 |
| DELETE | `/projects/:id` | 204     | 400, 404 |

## Test

```bash
npm test            # unit tests with coverage (fails below 80%), no database needed
npm run test:e2e    # integration tests against a temporary in-memory MongoDB
```

The integration tests use `mongodb-memory-server`, not your local database or Docker.
The first run downloads the MongoDB binary (about 85 MB) and can take a few minutes;
later runs reuse the cached binary and take a few seconds.
