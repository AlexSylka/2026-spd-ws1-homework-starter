# Spec — TASK-7 Estimates in whole hours

Ticket: [docs/tickets/TASK-7.md](../tickets/TASK-7.md) · Component: `lib/tasks.ts` (`POST /api/tasks` only maps the result)

## Behaviour

`createTask` validates `estimateHours` after the title:

| Input | Result |
|---|---|
| field omitted (`undefined`) | accepted, stored as `null`, returned as `estimateHours: null` |
| a JSON number that is a whole number from 1 to 40 inclusive (`1`, `40`, `1.0`) | accepted, stored as given |
| anything else: `0`, `41`, `-5`, `1.5`, `"3"`, `"abc"`, `null`, `true`, `[]`, `{}` | `RuleViolation("estimateHours must be a whole number 1..40")` |

- One message for every rejection, exactly `estimateHours must be a whole number 1..40` (it replaces
  `estimateHours must be 1..40`).
- A rejected estimate stores nothing: the title check and the estimate check both run before the `insert`.
- `POST /api/tasks` maps the `RuleViolation` to **422** `{ "error": "<message>" }`; an accepted estimate stays **201**.
- The route is unchanged. The ticket wants `"3"` to be a 422, so the type of `estimateHours` is checked in
  `lib/tasks.ts`, not in the handler; the route keeps its `400` only for a missing or non-string `title`.
- `createTask` takes `estimateHours?: unknown`, because the value comes from untyped JSON.

## Decisions the ticket leaves open

1. **`null` is rejected.** The ticket says "when present"; an explicit `null` is present and is not a whole number.
   Today `null` is stored as `null` by accident. Omit the field instead. No client in this repo sends `null`
   (the UI has no estimate field).
2. **`1.0` is accepted.** JSON has one number type: `1.0` parses to `1`, so the server cannot tell it from `1`.
3. **Rows already stored are not touched.** No migration, no clean-up of old values.

## Acceptance criteria

1. `1` and `40` are accepted; `0`, `41`, `1.5`, `"3"` and `"abc"` are rejected with the message above.
2. `POST /api/tasks` returns 422 for a rejected estimate and 201 for an accepted one.
3. A task without `estimateHours` is still created with `estimateHours: null`.
4. Every case in (1) has a unit test in `lib/tasks.test.ts`.

## Test list (`lib/tasks.test.ts`, describe "estimateHours")

- accepts the lower boundary 1 and the upper boundary 40, and returns the same number
- rejects 0, 41, 1.5, `"3"` and `"abc"` with the exact message (one `it.each` row per value)
- stores nothing when the estimate is rejected (`listTasks` is empty)
- creates a task without `estimateHours` with `estimateHours: null`
- decision 1: rejects `null`

The 422 / 201 mapping is checked with `curl` against `npm run dev` for each status code (recorded in the evidence),
as `.claude/rules/api-routes.md` asks; the route code does not change.

## Non-goals

- No database migration; the column check `estimate_hours between 1 and 40` stays.
- No UI change.
- No change to titles, status transitions or the `PATCH` route.
- No clean-up of estimates already stored.

## Approval

Drafted by an agent (Cursor, Claude Sonnet 5.5). Approved by @AlexSylka on 2026-11-29, including the three decisions
above, in the Cursor chat that produced it; the PR repeats this.
