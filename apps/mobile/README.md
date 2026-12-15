# mobile

Dashboard for project leaders, built with React Native, Expo (SDK 58) and TypeScript. It runs in the
browser (Expo web) and on a phone with Expo Go.

- **Projects**: list, create, edit and delete projects.
- **Project dashboard**:
  - A one-line verdict: _On track_, _Needs attention_ or _Not enough data yet_.
  - Big CPI and SPI badges: green is good, red is bad, grey is not available, with the reason.
  - BAC, PV, EV, AC, CV, SV, EAC and VAC tiles.
  - The activities table: the 5 inputs and the calculated indicators, in the same colors.
  - A bar chart comparing PV, EV and AC per activity.
  - Adding, editing or deleting an activity refreshes the indicators right away.

## Run

1. Start MongoDB, `evm-service` and `projects-service` (see the root README).
   `projects-service` must allow the web app's origin in `CORS_ORIGINS`, e.g.
   `CORS_ORIGINS=http://localhost:8081`.
2. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL`, the URL of `projects-service`.
3. Start the app:

```bash
npm run web     # browser: opens http://localhost:8081
npm start       # phone: scan the QR code with Expo Go
```

**On a phone**, `localhost` is the phone itself, so it cannot reach the API. Set
`EXPO_PUBLIC_API_URL` to this computer's network address, e.g. `http://192.168.1.20:3000`, with
the phone on the same Wi-Fi. Then restart `npm start`. Expo reads `.env` only when it starts.
The phone app does not need CORS; only the browser does.

## Test

```bash
npm test         # unit tests with coverage (fails below 80%)
npm run typecheck
```

The unit tests cover the logic behind the screens: number formatting, CPI and SPI status (tone and
label), the project verdict, the table columns and summary tiles, chart scaling, form validation,
and the HTTP layer.

## Structure

| Folder           | Purpose                                                                   |
| ---------------- | ------------------------------------------------------------------------- |
| `src/app`        | Screens (Expo Router): `index` is Projects, `projects/[projectId]`        |
| `src/api`        | The only code that calls the API: one module per resource, plus `http.ts` |
| `src/domain`     | Pure, tested logic: formatting, statuses, verdict, columns, validation    |
| `src/features`   | Screen parts: project list and dialogs, dashboard sections                |
| `src/components` | Shared UI: buttons, fields, dialogs, messages, cards                      |
| `src/hooks`      | Loading data and running saves                                            |
| `src/theme`      | Every color, spacing and size; status colors are defined once per tone    |
| `src/config`     | Reads and checks `EXPO_PUBLIC_API_URL`                                    |
