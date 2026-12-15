# projects-service

NestJS service that owns the data: CRUD for projects and activities, stored in MongoDB.

To return indicators, it sends the activity values to `evm-service` and returns the result.
If `evm-service` is not available, it responds with `503 Service Unavailable`.
