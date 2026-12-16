# AI Process

How I used AI to build EVM Tracker: the tools, how I learned Earned Value Management, the decisions I
made, how I checked the numbers, and every prompt I sent to the coding agent, word for word.

## 1. Tools and why I chose them

| Tool | What I used it for |
| --- | --- |
| **Claude Code** (Anthropic), in the terminal, opened in the project folder | The coding agent. It read the test PDF, wrote the code and tests, ran them, used Git and GitHub, and built the Docker images. |
| **Claude** (chat) | To learn EVM in Spanish, plan the phases, and improve the English of my prompts. |

Why these tools:

- I already use Claude Code every day in my own projects, so I know how to work with it and how to check its work.
- Claude Code works inside the real repository: it runs the tests, the linter and Docker, so I can ask for
  proof (test results, coverage, screenshots) instead of trusting a description.

### How I worked

1. The AI proposes options, I choose. For every important point (edge cases, architecture, data model) I asked
   for 2 options with pros and cons and no code, and then I decided.
2. One phase per `feature/*` branch. The agent stops before the pull request and shows me the results.
   I review them, ask for fixes if needed, and only then it opens the PR into `develop` and merges it with a
   merge commit.
3. I wrote down each decision when I made it (what the AI proposed, what I chose and why). Sections 4 to 6 come
   from those notes.
4. Commits and pull requests have no AI attribution lines. I decided to document all my AI use here, in one place.

## 2. How I learned EVM

I had never used Earned Value Management before this test.

1. **First prompt, before any code:** I asked for PV, EV, AC, CV, SV, CPI, SPI, EAC and VAC explained with
   a numeric example (one project, 3 activities) and for 3 questions to test myself.
2. **Formulas from the start, in Spanish:** I asked the AI for every formula again, in Spanish, step by step,
   until I could say what each one means without reading it.
3. **My own example:** I checked that I understood by explaining it with something simple (prompt 2):
   *if I should have 5 walls painted, I have 4, and I spent more than the value of those 4 walls, I am behind
   schedule (SPI < 1) and over budget (CPI < 1).*
4. **The cases where a formula breaks:** before coding I asked what happens when a number can't be calculated
   (AC = 0, PV = 0, progress = 0, no activities). That question led to my first decision (section 6).
5. **The project total:** I learned that the project indicators come from adding BAC, PV, EV and AC first and
   then dividing. Averaging the CPI of the activities gives a wrong number, because a small activity would
   weigh as much as a big one.

The formulas, per activity:

| Indicator | Formula | Meaning |
| --- | --- | --- |
| PV | planned % × BAC | What should be done by now, in money |
| EV | actual % × BAC | What is really done, in money |
| CV | EV − AC | Negative = over budget |
| SV | EV − PV | Negative = behind schedule |
| CPI | EV / AC | < 1 = each peso spent produces less than a peso of work |
| SPI | EV / PV | < 1 = slower than planned |
| EAC | BAC / CPI | Expected final cost if the cost performance stays the same |
| VAC | BAC − EAC | Negative = expected overrun at the end |

## 3. How I checked that the numbers make sense

Passing tests only prove that the code does what the tests say. I wanted to know that the numbers are right.

**1. A worked example, calculated by hand.** It is the sample project in the database init script:

| Activity | BAC | Planned % | Actual % | AC | PV | EV | CV | SV | CPI | SPI |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Design | 10,000 | 100 | 100 | 9,000 | 10,000 | 10,000 | +1,000 | 0 | 1.11 | 1.00 |
| Development | 20,000 | 50 | 40 | 10,000 | 10,000 | 8,000 | −2,000 | −2,000 | 0.80 | 0.80 |
| Testing | 10,000 | 20 | 30 | 2,500 | 2,000 | 3,000 | +500 | +1,000 | 1.20 | 1.50 |
| **Project** | **40,000** | | | **21,500** | **22,000** | **21,000** | **−500** | **−1,000** | **0.98** | **0.95** |

Project: EAC = 40,000 / 0.9767 = **40,952.38** and VAC = **−952.38**.

**2. Does the story make sense?** Design finished under budget. Testing is ahead and cheap. Development is
the problem: it should be at 50% and is at 40%, and it already cost more than the work done. The project
total says the same thing: slightly over budget (CPI 0.98) and slightly late (SPI 0.95). If Development
was fine, the project would not be in red. That matches the numbers.

**3. The same numbers in every layer:**

- Unit tests of the EVM functions use the values of this table, not only "it returns something".
- The project total is tested against the sum (CPI 0.98), not the average of the activity CPIs (≈ 1.04).
- Every edge case has its own test: AC = 0, PV = 0, progress = 0 (CPI = 0, so EAC and VAC are `null`),
  and no activities.
- The indicators endpoint of projects-service is tested with a fake evm-service, and a manual run with both
  real services gave exactly the same numbers.
- The dashboard, running from `docker compose up --build`, shows CPI 0.98 and SPI 0.95 for the sample project.
- Rounding happens only at the end, so the totals are calculated with exact values.

## 4. Two decisions where I did not follow the AI

### Decision A: architecture, 2 services and no gateway

**What the AI proposed:** two options, both with an API Gateway. It recommended Option 1: a gateway plus a
Projects service with the EVM calculation inside it, because it was less work for the test. Option 2 had
3 services: gateway, Projects and EVM.

**What I chose:** a third option that the AI did not propose: **2 services and no gateway** (prompt 4).

- `projects-service`: CRUD of projects and activities, with MongoDB. It calls evm-service to get the indicators.
- `evm-service`: no database, only the EVM pure functions.

**Why:** in this test the gateway only routes requests and adds no real value. The real boundary is the
calculation: it has no data, it is the core of the test, and it is easy to test and reuse on its own. In the
AI's recommendation the calculation stayed inside the Projects service, so the only split would be the
gateway, which is the weakest boundary. If evm-service is down or too slow, projects-service answers a clear
503, and the rest of the API keeps working.

### Decision B: soft delete instead of hard delete

**What happened:** I first asked for a normal delete with a cascade from a project to its activities, and the
AI built it. When I asked about soft delete, the AI recommended leaving it as a future improvement.

**What I chose:** to implement it now (prompt 10). DELETE sets `deletedAt` instead of removing the document,
a project's cascade uses the same timestamp, and restore brings back only the activities deleted in that
same cascade.

**Why:** in a project control tool, deleted data must keep its history and be recoverable. If someone
deletes an activity by mistake, its cost and progress history is lost and the EVM numbers can't be audited.
It was the right choice for this domain, and there was time to do it well, with tests that prove the
document still exists, the 404s and the restore rules.

### Also: the integration tests of the indicators

The AI's first version started the real evm-service inside the projects-service tests by importing its
source code. That broke the rule that the two services share no code. I kept a small fake evm-service
instead: an HTTP server that checks the exact request and answers with the worked example. Each service is
tested only through its HTTP contract.

## 5. An architecture decision I made on my own

**Activities in their own collection, with a `projectId` and an index** (prompt 5).

When the AI wrote the MongoDB init script, it did not recommend either option. It left the collections out and
asked me to choose between a separate collection and embedding the activities inside the project document.

I chose a separate collection:

- Each activity is created, edited and deleted on its own, so the endpoints stay simple: one document per
  activity, no updates inside arrays.
- The index on `projectId` (later `projectId + deletedAt`, for soft delete) keeps reading a project's
  activities fast.

The trade-off I accepted: MongoDB does not delete the activities of a project on its own, so the service
does the cascade, and there is a test that proves it.

## 6. Other decisions

| Decision | What I chose | Why |
| --- | --- | --- |
| Indicator that can't be calculated | `null` plus a reason code (`NO_ACTUAL_COST`, `NO_PLANNED_VALUE`, `NO_EARNED_VALUE`, `NO_ACTIVITIES`). I followed the AI here, after comparing it with returning 1.0 | A default of 1.0 says "on track" when we don't know, and hides problems. CPI = 0 is real data and shows as a warning. |
| Restore something not deleted | 409 Conflict | The request is valid, but the state is not. |
| evm-service down vs bad answer | 503 when down or timeout, 502 when the answer is invalid | They are different problems for whoever reads the logs. |
| Health checks | Real `GET /health`; projects-service pings MongoDB and answers 503 | The first version used the Swagger page, which stays green when the database falls. |
| Ports in Docker | MongoDB and evm-service only on 127.0.0.1 | Only projects-service and the web app need to be reachable. |

## 7. Honest reflection: what I would do differently

- **Set the rules before the first commit.** I wrote the "no AI attribution" rule after the first 5 commits,
  so they had to be rewritten before the first push. Now I write the project rules first.
- **Think about the data lifecycle before the CRUD.** I built a hard delete and then changed it to soft
  delete. It worked out, but deciding it at the start would have saved one full round of changes.
- **Read the files, not only the summary.** The first Docker branch looked finished from the agent's summary,
  but a file-by-file review found that the health checks used the Swagger page and MongoDB was open to the
  network. Since then, I review every branch file by file before the merge.
- **Write more of the core myself.** The AI wrote most of the code while I made the decisions and reviewed
  it. Next time I would write the EVM functions myself, test first, and use the AI to review them. That is
  the part I need to own completely.
- **Use Jira from day one.** I planned the phases in a document, and each phase became one branch and one
  pull request. A Jira board with one ticket per branch would make that plan visible to the team.
- **Run the pipeline on a real server.** The Jenkinsfile is checked with Jenkins' linter, but it has not
  run on a real Jenkins server with Vault. I say this in the README too.

## 8. Every prompt I sent to the coding agent

Copied word for word, in order. Times are Bogotá time (UTC−5).

### Prompt 1 · 2026-12-15 13:40 (Bogotá)

```text
Read the technical test PDF in the folder "ptueba tecnica". Do not write any code or create files yet.

First I want to learn Earned Value Management. Explain PV, EV, AC, CV, SV, CPI, SPI, EAC and VAC using a numeric example: one project with 3 activities. Keep it short and practical.

Then give me 3 questions to check that I understood it.
```

### Prompt 2 · 2026-12-15 13:48 (Bogotá)

```text
I understand it now with a simple example: if I should have 5 walls painted, I have 4, and I spent more than the value of those 4 walls, I am behind schedule (SPI < 1) and over budget (CPI < 1).

Before coding, I need to decide what the app shows when a number can't be calculated: AC = 0, PV = 0, progress = 0, or no activities. Give me 2 simple options. I will choose. Do not write code yet.
```

### Prompt 3 · 2026-12-15 14:14 (Bogotá)

```text
I choose Option 1: null with a reason code. Option 2 could say "on track" when we really don't know, and that hides problems. I also agree that CPI = 0 is a real result and must be shown as a warning.

Next: give me 2 simple options for the architecture (how many services, and where the EVM calculation lives), with pros and cons. I will choose. No code yet.
```

### Prompt 4 · 2026-12-15 14:16 (Bogotá)

```text
I choose a third option: 2 services and no gateway.

- Projects service: CRUD for projects and activities, with MongoDB. It calls the EVM service to get the indicators.
- EVM service: no database, only the EVM pure functions.

Why: the gateway only routes requests and adds no real value for this test. The real service boundary is the calculation, because it has no data, it is the core of the test, and it is easy to test and reuse. If the EVM service is down, the Projects service returns a clear error (503).

Next: create the Gitflow repository skeleton. Create main and develop, then a feature/project-setup branch with: the monorepo folders (services/projects-service, services/evm-service, apps/mobile), ESLint and Prettier config, a docker-compose with MongoDB, and a MongoDB init script. Use descriptive commit messages in imperative. Explain each step briefly.
```

### Prompt 5 · 2026-12-15 14:23 (Bogotá)

```text
Important rule for this whole project: commits and pull requests must not include any AI attribution. No "Co-Authored-By" lines and no "Generated with Claude Code" text. My AI usage is documented in AI_PROCESS.md.

0. The 5 existing commits have a "Co-Authored-By: Claude" line. Nothing is pushed yet, so rewrite them to remove that line. Keep the same messages, order and dates, and keep main, develop and feature/project-setup pointing to the matching commits. Show me the final git log to confirm.

Decision 1: activities in their own collection with a projectId. Each activity is created, edited and deleted on its own, so the CRUD endpoints stay simple. I will add an index on projectId for fast reads.

Now:
1. Create notas-decisiones.md in the Trycore folder (outside the repo) and log my 3 decisions so far: null with reason codes, 2 services without gateway, activities in their own collection. For each one: what the AI proposed, what I chose, and why.
2. Finish the init script: collections, the projectId index, and a sample project with the 3 activities from your EVM example.
3. Create a PRIVATE GitHub repo named evm-tracker, push main, develop and feature/project-setup, open the PR into develop, and merge it with a merge commit.
```

### Prompt 6 · 2026-12-15 14:31 (Bogotá)

```text
Field names confirmed, percentages 0-100.

Now start feature/evm-calculation from develop, in services/evm-service (NestJS, no database):

1. EVM domain as pure functions, outside the controllers: per-activity indicators, project totals (sum PV, EV, AC and BAC first, then calculate the ratios), and the CPI/SPI interpretation. Use constants for the thresholds and the reason codes. No magic numbers.
2. Unit tests with real values: your 3-activity example, the project totals, and every edge case (AC = 0, PV = 0, progress = 0, no activities). Enforce 80% minimum coverage in the Jest config.
3. A POST endpoint that receives a list of activities and returns the indicators, with input validation (percentages 0-100, no negative values).
4. One integration test for that endpoint that validates the response contract.
5. Swagger at /api-docs with descriptions, schemas and error codes.

Make small commits, one per step. Do not open the PR yet: stop when the branch is ready, show me the test and coverage results, and explain each file in 1 short line so I can explain it in the video.
```

### Prompt 7 · 2026-12-15 15:08 (Bogotá)

```text
I confirm the 5 choices. They make sense: a budget of 0 is not a real activity, rounding only at the end keeps the calculations exact, and 200 is correct because nothing is created.

Now push feature/evm-calculation, open the PR into develop with a short description of what it adds and how it was tested, and merge it with a merge commit.

Then start the next phase from my plan: feature/projects-crud in services/projects-service (NestJS + MongoDB): project schema, CRUD endpoints and one integration test per endpoint. Same rules: small commits, logic outside the controllers, no AI attribution. Stop before the PR and show me the results.
```

### Prompt 8 · 2026-12-15 15:33 (Bogotá)

```text
The MongoDB download finished at 3:22 and no mongod process is running now. Check the test result. If it is stuck, stop it and run the integration tests again.
```

### Prompt 9 · 2026-12-15 15:38 (Bogotá)

```text
Good work, the fix for the first run is a good detail for the reviewer.

Push feature/projects-crud, open the PR into develop and merge it with a merge commit.

Then start feature/activities-crud from develop: activity schema with projectId and the index, CRUD endpoints under /projects/:projectId/activities, validation (BAC greater than 0, percentages 0-100, no negative cost), cascade delete when a project is deleted, and one integration test per endpoint. Same rules. Stop before the PR and show me the results.
```

### Prompt 10 · 2026-12-15 15:59 (Bogotá)

```text
Good, I like that you broke the cascade on purpose to prove the test catches it.

Push feature/activities-crud, open the PR into develop and merge it with a merge commit.

Then create feature/soft-delete from develop.

Decision: soft delete instead of hard delete, for traceability. In a project control tool, deleted data must keep its history and be recoverable. My mentor session suggested leaving it as a future improvement; I decided to implement it now because it is the right choice for this domain and we have time. Log this in notas-decisiones.md.

Requirements:
1. Add deletedAt (null by default) to projects and activities. Update the index to cover projectId + deletedAt, keeping the schema and the init script consistent. Add deletedAt: null to the sample data.
2. DELETE sets deletedAt instead of removing the document, and returns 204.
3. Deleting a project soft-deletes its active activities with the same deletedAt timestamp.
4. Put the "not deleted" filter in one single place, not repeated in every query.
5. Add restore endpoints:
   - POST /projects/:id/restore restores the project and only the activities deleted in the same cascade (same deletedAt). Activities deleted before stay deleted.
   - POST /projects/:projectId/activities/:id/restore restores one activity. Return 404 if its project is deleted.

Tests must prove, after a delete:
- GET by id returns 404 and the list does not include it.
- The document still exists in the database with deletedAt set.
- PATCH and a second DELETE return 404.
- Creating an activity in a deleted project returns 404.
- Cascade: the project's activities have the same deletedAt as the project.
- Restore brings back the project and its cascade activities, but not an activity deleted earlier.

Update the README and Swagger descriptions. Small commits, same rules. Stop before the PR and show me the results. After that, the next phase is feature/project-indicators.
```

### Prompt 11 · 2026-12-15 16:25 (Bogotá)

```text
I confirm the 5 choices. 409 is the right code for restoring something that is not deleted, and the same-millisecond limit is acceptable; keep it in the README as a known limit.

Push feature/soft-delete, open the PR into develop and merge it with a merge commit.

Then start feature/project-indicators from develop:
1. An HTTP client that calls evm-service, with the URL from the environment and a timeout.
2. GET /projects/:projectId/indicators: reads the project's active activities, sends them to evm-service and returns the indicators per activity and for the project. 404 if the project is deleted or doesn't exist.
3. A clear 503 error when evm-service is down or times out.
4. Swagger at /api-docs for the whole projects-service: every endpoint with description, request and response schemas and error codes, including soft delete, restore (200, 404, 409) and the 503.
5. Integration tests for the new endpoint: success with the worked example, 404, and 503 when evm-service is not available.

Same rules. Stop before the PR and show me the results.
```

### Prompt 12 · 2026-12-15 16:42 (Bogotá)

```text
I confirm the 4 decisions. 502 vs 503 is a good distinction. Log the fake evm-service decision in notas-decisiones.md.

Push feature/project-indicators, open the PR into develop and merge it with a merge commit.

Then start feature/mobile-dashboard from develop, in apps/mobile, with React Native + Expo + TypeScript. It must run in the browser (Expo web) and on a phone with Expo Go. Enable CORS in projects-service with the allowed origin from the environment.

Screens:
1. Projects: list, create, edit and delete.
2. Project dashboard:
   - Project summary: BAC, PV, EV, AC, CV, SV, EAC, VAC, and two big status badges for CPI and SPI (green = good, red = bad, grey = not available with the reason).
   - Activities table with the 5 inputs and the calculated indicators, with the same colors.
   - Bar chart comparing PV, EV and AC per activity.
   - Add, edit and delete activities. After each change the indicators refresh right away.

Rules: a project leader must understand in one look if the project is doing well or badly. UI text in English. API URL from the environment. Keep components small, API calls in one service layer, no magic numbers or colors scattered in the code. Unit tests for the formatting and status logic. Small commits, no AI attribution. Stop before the PR and show me screenshots or how to see it.
```

### Prompt 13 · 2026-12-15 17:46 (Bogotá)

```text
The local .env files already exist with development values; do not overwrite them. Port 8081 is used by another app on my PC, so the web app must use 8090. Nothing is running now.

Step 1 - Finish feature/mobile-dashboard:
- Show the value above each bar in the chart (small text, same number format as the table). Add a test if the label logic has a rule.
- Push the branch, open the PR into develop and merge it with a merge commit.

Step 2 - feature/docker-ci from develop:
1. Dockerfiles for evm-service, projects-service and the web build of the app: multi-stage, non-root user, small images, and a .dockerignore for each.
2. docker-compose that starts the full stack with one command: MongoDB with the init script, both services and the web app on port 8090. Health checks and the right start order. The API URL for the web build is passed as a build argument. CORS allows http://localhost:8090.
3. Jenkinsfile with stages: install, lint, unit tests with coverage, integration tests, Docker build. Secrets come from HashiCorp Vault with withVault, never hardcoded. In the README, be honest: the pipeline is written and checked, but not run on a real Jenkins server.
4. README: the one-command start, the URLs (app and both Swagger pages) and how to stop and reset the data.

Done means:
- From a clean state, docker compose up --build starts everything without errors.
- The app at http://localhost:8090 shows the sample project with the worked example numbers (project CPI 0.98, SPI 0.95).
- Both Swagger pages load.
- All tests and lint still pass.
- Stop and remove the containers you started when you finish.

Small commits, no AI attribution. Stop before the PR and show me the results.
```

### Prompt 14 · 2026-12-15 20:33 (Bogotá)

```text
I reviewed the branch file by file. Fix these before the PR:

1. Health checks: add a real GET /health endpoint to both services instead of using the Swagger JSON. In projects-service it must check the MongoDB connection and return 503 when the database is down. Use it in the Docker health checks, add integration tests and document it in Swagger.
2. Ports: in docker-compose, bind MongoDB and evm-service to 127.0.0.1 only, so they are not open to the network. projects-service and web can stay as they are.
3. Jenkinsfile: pass the EXPO_PUBLIC_API_URL build argument only to the web image, not to the services.
4. Jenkinsfile: in the final cleanup, remove only the images this build created (by tag), not every dangling image on the agent.
5. services/evm-service/Dockerfile.dockerignore has "!services/evm-service/package.json" twice. Remove the duplicate.
6. The prune script is fine. The Docker push stage stays.

Then run all tests and lint, and check docker compose up --build again from a clean state. Stop and remove the containers when you finish.
After that, push feature/docker-ci, open the PR into develop and merge it with a merge commit. No AI attribution in commits or the PR. Show me the results.
```

### Prompt 15 · 2026-12-15 20:45 (Bogotá)

```text
Good. Next steps:

1. Small fix on a feature branch: in projects-service HealthService, remove the non-null assertion on connection.db. Handle a missing db as "not healthy" instead. Add a test for that case. PR into develop and merge it with a merge commit.
2. Your results table had an empty row. Confirm the result of a clean docker compose up --build.
3. Create release/1.0.0 from develop:
   - Set version 1.0.0 in every package.json.
   - Add a CHANGELOG.md for 1.0.0 that lists the merged features.
   - Check the README against the test requirements: what the app does, the EVM formulas, the architecture and why there are two services, how to run it with and without Docker, the database init script, how to run the tests and see coverage, the API docs URLs, and the gitflow branches used.
   - Push the branch, but do not merge it into main yet. I will add AI_PROCESS.md to this branch first.

Small commits, no AI attribution. Show me the results.
```

### Prompt 16 · 2026-12-15 (Bogotá)

```text
Add AI_PROCESS.md to release/1.0.0. Copy it from the Trycore folder (outside the repo) to the repository root exactly as it is, without changing any text. Commit it as "Add the AI process document" and push.

Then finish the release with Gitflow:
1. Open a PR from release/1.0.0 into main and merge it with a merge commit.
2. Tag main as v1.0.0 with a short annotated message and push the tag.
3. Merge release/1.0.0 back into develop with a merge commit and push.

No AI attribution in commits, PRs or the tag. Show me git log --graph --oneline for main and develop.
```

### Prompt 17 · 2026-12-15 (Bogotá)

```text
Yes, option 1, with one change. I updated Trycore/AI_PROCESS.md, and this prompt is now at its end, because the document must list every prompt.

Replace commit d581a4e instead of adding a new one: reset release/1.0.0 to 233b296, then make one commit "Add the AI process document" with AI_PROCESS.md copied again exactly as it is and the AI_PROCESS.md line in .prettierignore. Push release/1.0.0 with --force-with-lease. Nothing else is based on d581a4e yet.

Then finish the release as planned: PR into main with a merge commit, annotated tag v1.0.0, merge back into develop, and show me the two git log --graph outputs.
```
