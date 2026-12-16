# Changelog

All notable changes to this project are listed here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-12-15

First release.

### Added

- **Project setup** (#1): npm workspaces monorepo, ESLint and Prettier rules (no magic numbers, no
  unused variables, small functions), MongoDB in Docker with an init script that creates the
  application user, the collections, the indexes and a sample project with the worked example.
- **EVM calculation** (#2): `evm-service` with `POST /evm/evaluate`. It calculates PV, EV, CV, SV,
  CPI, SPI, EAC and VAC per activity and for the project, with the CPI and SPI interpretation.
  Division by zero gives `null` with a reason code instead of a number.
- **Projects** (#3): create, list, get, update and delete projects in `projects-service`.
- **Activities** (#4): create, list, get, update and delete the activities of a project, with
  validation of the 5 inputs. Deleting a project deletes its activities.
- **Soft delete and restore** (#5): deleting sets `deletedAt` instead of removing data. Projects and
  activities can be restored (200), with 404 when missing and 409 when not deleted. Restoring a
  project restores the activities deleted with it.
- **Project indicators** (#6): `GET /projects/:projectId/indicators`, calculated by `evm-service`
  on every request. 503 when `evm-service` is down or too slow, 502 when it answers badly. Swagger
  at `/api-docs` for both services, with every endpoint, schema and error code.
- **Dashboard app** (#7): React Native + Expo app for the browser and Expo Go.
  - Projects screen: list, create, edit and delete projects.
  - Project dashboard: a one-line verdict, CPI and SPI badges (green, red, or grey with the
    reason), the summary indicators, the activities table and a PV/EV/AC bar chart with values.
  - Adding, editing or deleting an activity refreshes the indicators at once.
  - CORS in `projects-service`, with the allowed origins from the environment.
- **Docker and CI** (#8):
  - Multi-stage, non-root images for both services and the web app.
  - `docker compose up --build` starts the whole stack in order, with health checks.
  - `GET /health` on both services; in `projects-service` it checks MongoDB and answers 503 when
    it is down.
  - Jenkins pipeline (install, lint, unit tests with coverage, integration tests, Docker build and
    push) with secrets from HashiCorp Vault. Written and checked, not yet run on a Jenkins server.

### Fixed

- The health check treats a missing database handle as unhealthy instead of assuming it exists
  (#9).

### Known limits

- Restoring a project finds the activities deleted with it by an exact `deletedAt` match. An
  activity deleted on its own in the same millisecond as the project would be restored too.

[1.0.0]: https://github.com/RikardoBonilla/evm-tracker/releases/tag/v1.0.0
