# evm-service

NestJS service with no database. It receives activity values (BAC, planned %, completed %, AC)
and returns the Earned Value indicators per activity and consolidated per project:
PV, EV, CV, SV, CPI, SPI, EAC and VAC, plus the CPI and SPI interpretation.

When an indicator cannot be calculated (for example CPI when AC is 0), it returns `null`
with a reason code instead of a misleading number.

## Run

```bash
npm run start:dev   # http://localhost:3001 (set PORT to change it)
```

- `POST /evm/evaluate`: calculate the indicators
- `GET /health`: 200 when the service is up (used by the Docker health check)
- `GET /api-docs`: Swagger UI (`/api-docs-json` for the OpenAPI document)

## Test

```bash
npm test            # unit tests with coverage (fails below 80%)
npm run test:e2e    # integration tests against the running Nest application
```

## Structure

| Path              | Responsibility                                        |
| ----------------- | ----------------------------------------------------- |
| `src/evm/domain/` | EVM formulas as pure functions: no NestJS, no I/O     |
| `src/evm/dto/`    | Request validation and Swagger schemas                |
| `src/evm/*.ts`    | Controller (HTTP only), service and response rounding |
| `test/`           | Integration tests and the worked example fixture      |
