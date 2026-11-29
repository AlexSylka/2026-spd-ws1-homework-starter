# Evidence — TASK-7 whole-hours

- Revision: `67cb0e9435720a68eb549ffc184d6c6ba969db96` (`git rev-parse HEAD` before writing this file; the code commit "Reject estimates that are not whole hours 1..40")
- Ran: 2026-11-29 12:09 (UTC+2), macOS 26.7.3, Node v24.22.3, npm scripts from `package.json`
- Who ran it: Cursor agent (Claude Sonnet 5.5), driven by @AlexSylka
- Spec: `docs/specs/TASK-7.md` (approved by @AlexSylka)

After this revision only files under `docs/evidence/` change. Acceptance criteria ↔ tests: see "Criteria map" at the end.

## Test first: new tests against the old `lib/tasks.ts` (red)

`lib/tasks.ts` from the base commit, `lib/tasks.test.ts` from the revision above: `git show origin/main:lib/tasks.ts > lib/tasks.ts`, then `npx vitest run lib/tasks.test.ts`; `lib/tasks.ts` was restored with `git checkout -- lib/tasks.ts` and the tree was clean afterwards.

```text
npm warn Unknown env config "devdir". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.
npm warn Unknown user config "email". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.

 RUN  v5.1.0 /Users/alexsylka/projects/2026-spd-ws1-homework-starter

 ❯ lib/tasks.test.ts (14 tests | 7 failed) 10ms
   ❯ estimateHours (TASK-7: whole hours 1..40) (10)
     × rejects 0 with the whole-number message 3ms
     × rejects 41 with the whole-number message 1ms
     × rejects 1.5 with the whole-number message 0ms
     × rejects the string "3" with the whole-number message 0ms
     × rejects the string "abc" with the whole-number message 1ms
     × rejects null with the whole-number message 0ms
     × stores nothing when the estimate is rejected 0ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 7 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  lib/tasks.test.ts > estimateHours (TASK-7: whole hours 1..40) > rejects 0 with the whole-number message
 FAIL  lib/tasks.test.ts > estimateHours (TASK-7: whole hours 1..40) > rejects 41 with the whole-number message
 FAIL  lib/tasks.test.ts > estimateHours (TASK-7: whole hours 1..40) > rejects null with the whole-number message
AssertionError: expected a thrown error to be Error: estimateHours must be a whole numb…

- Expected
+ Received

  RuleViolation {
-   "message": "estimateHours must be a whole number 1..40",
+   "message": "estimateHours must be 1..40",
  }

 ❯ lib/tasks.test.ts:50:72
     48|     ["null", null],
     49|   ])("rejects %s with the whole-number message", (_label, estimateHour…
     50|     expect(() => createTask(db, { title: "Estimate", estimateHours }))…
       |                                                                        ^
     51|     expect(() => createTask(db, { title: "Estimate", estimateHours }))…
     52|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/7]⎯

 FAIL  lib/tasks.test.ts > estimateHours (TASK-7: whole hours 1..40) > rejects 1.5 with the whole-number message
 FAIL  lib/tasks.test.ts > estimateHours (TASK-7: whole hours 1..40) > rejects the string "3" with the whole-number message
AssertionError: expected function to throw an error, but it didn't
 ❯ lib/tasks.test.ts:50:72
     48|     ["null", null],
     49|   ])("rejects %s with the whole-number message", (_label, estimateHour…
     50|     expect(() => createTask(db, { title: "Estimate", estimateHours }))…
       |                                                                        ^
     51|     expect(() => createTask(db, { title: "Estimate", estimateHours }))…
     52|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/7]⎯

 FAIL  lib/tasks.test.ts > estimateHours (TASK-7: whole hours 1..40) > rejects the string "abc" with the whole-number message
AssertionError: expected a thrown error to be Error: estimateHours must be a whole numb…

- Expected
+ Received

- RuleViolation {
-   "message": "estimateHours must be a whole number 1..40",
+ Error {
+   "message": "CHECK constraint failed: estimate_hours between 1 and 40",
+   "code": "ERR_SQLITE_ERROR",
+   "errcode": 275,
+   "errstr": "constraint failed",
  }

 ❯ lib/tasks.test.ts:50:72
     48|     ["null", null],
     49|   ])("rejects %s with the whole-number message", (_label, estimateHour…
     50|     expect(() => createTask(db, { title: "Estimate", estimateHours }))…
       |                                                                        ^
     51|     expect(() => createTask(db, { title: "Estimate", estimateHours }))…
     52|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/7]⎯

 FAIL  lib/tasks.test.ts > estimateHours (TASK-7: whole hours 1..40) > stores nothing when the estimate is rejected
AssertionError: expected function to throw an error, but it didn't
 ❯ lib/tasks.test.ts:55:77
     53|
     54|   it("stores nothing when the estimate is rejected", () => {
     55|     expect(() => createTask(db, { title: "Estimate", estimateHours: 1.…
       |                                                                             ^
     56|     expect(listTasks(db)).toHaveLength(0);
     57|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/7]⎯


 Test Files  1 failed (1)
      Tests  7 failed | 7 passed (14)
   Start at  12:09:22
   Duration  99ms (tests 47%, import 27%, transform 18%, worker 8%)

```

Exit code: 1

## `npm test`

```text
npm warn Unknown env config "devdir". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.
npm warn Unknown user config "email". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.

> ws1-homework-starter@0.1.0 test
> vitest run


 RUN  v5.1.0 /Users/alexsylka/projects/2026-spd-ws1-homework-starter


 Test Files  2 passed (2)
      Tests  66 passed (66)
   Start at  12:09:31
   Duration  2.00s (tests 99%, import 1%)

```

Exit code: 0

## `npm run typecheck`

```text
npm warn Unknown env config "devdir". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.
npm warn Unknown user config "email". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.

> ws1-homework-starter@0.1.0 typecheck
> tsc --noEmit

```

Exit code: 0

## Manual check of the API with `curl` (`.claude/rules/api-routes.md`)

`next dev --port 3057` with `DB_FILE` pointing to a throwaway database in `/tmp`, same revision. Status code is the last token of each response.

```text
$ curl -s -w ' -> HTTP %{http_code}' -X POST localhost:3057/api/tasks -H 'content-type: application/json' -d '{"title":"a","estimateHours":1}'
{"id":1,"title":"a","status":"todo","assignee":null,"estimateHours":1,"createdAt":"2026-11-29T10:07:16.226Z"} -> HTTP 201
$ curl -s -w ' -> HTTP %{http_code}' -X POST localhost:3057/api/tasks -H 'content-type: application/json' -d '{"title":"b","estimateHours":40}'
{"id":2,"title":"b","status":"todo","assignee":null,"estimateHours":40,"createdAt":"2026-11-29T10:07:16.238Z"} -> HTTP 201
$ curl -s -w ' -> HTTP %{http_code}' -X POST localhost:3057/api/tasks -H 'content-type: application/json' -d '{"title":"c"}'
{"id":3,"title":"c","status":"todo","assignee":null,"estimateHours":null,"createdAt":"2026-11-29T10:07:16.251Z"} -> HTTP 201
$ curl -s -w ' -> HTTP %{http_code}' -X POST localhost:3057/api/tasks -H 'content-type: application/json' -d '{"title":"d","estimateHours":0}'
{"error":"estimateHours must be a whole number 1..40"} -> HTTP 422
$ curl -s -w ' -> HTTP %{http_code}' -X POST localhost:3057/api/tasks -H 'content-type: application/json' -d '{"title":"e","estimateHours":41}'
{"error":"estimateHours must be a whole number 1..40"} -> HTTP 422
$ curl -s -w ' -> HTTP %{http_code}' -X POST localhost:3057/api/tasks -H 'content-type: application/json' -d '{"title":"f","estimateHours":1.5}'
{"error":"estimateHours must be a whole number 1..40"} -> HTTP 422
$ curl -s -w ' -> HTTP %{http_code}' -X POST localhost:3057/api/tasks -H 'content-type: application/json' -d '{"title":"g","estimateHours":"3"}'
{"error":"estimateHours must be a whole number 1..40"} -> HTTP 422
$ curl -s -w ' -> HTTP %{http_code}' -X POST localhost:3057/api/tasks -H 'content-type: application/json' -d '{"title":"h","estimateHours":"abc"}'
{"error":"estimateHours must be a whole number 1..40"} -> HTTP 422
$ curl -s -w ' -> HTTP %{http_code}' -X POST localhost:3057/api/tasks -H 'content-type: application/json' -d '{"title":"i","estimateHours":null}'
{"error":"estimateHours must be a whole number 1..40"} -> HTTP 422
$ curl -s localhost:3057/api/tasks
[{"id":1,"title":"a","status":"todo","assignee":null,"estimateHours":1,"createdAt":"2026-11-29T10:07:16.226Z"},{"id":2,"title":"b","status":"todo","assignee":null,"estimateHours":40,"createdAt":"2026-11-29T10:07:16.238Z"},{"id":3,"title":"c","status":"todo","assignee":null,"estimateHours":null,"createdAt":"2026-11-29T10:07:16.251Z"}]
```

Exit code: 0 (all nine requests answered; only the three accepted tasks were stored)

## Trace gate, run locally before this evidence was committed (expected red)

`node docs/ai/ci/trace-gate.mjs --base origin/main --head HEAD --title "TASK-7 Whole-hour estimates" --key-pattern "TASK-[0-9]+"`

```text
key TASK-7 (from the PR title)
3 commit(s), 3 with Assisted-by
::error::no commit carries an Evidence: trailer (e.g. Evidence: docs/evidence/<KEY>/<slice>.md)
trace gate: FAIL (1 error(s))
```

Exit code: 1

The same failure ran in CI on the PR before the evidence was committed (the red run).

## Criteria map

| # | Criterion | Proof |
|---|---|---|
| 1 | 1 and 40 accepted; 0, 41, 1.5, "3", "abc" rejected with the message | `lib/tasks.test.ts` "accepts the boundary 1", "accepts the boundary 40", "rejects 0 / 41 / 1.5 / the string "3" / the string "abc" with the whole-number message" (+ `null`, spec decision 1); curl above |
| 2 | POST: 422 rejected, 201 accepted | curl above (201 for 1, 40 and no estimate; 422 for 0, 41, 1.5, "3", "abc", null) |
| 3 | no `estimateHours` → `null` | `lib/tasks.test.ts` "creates a task without estimateHours, stored as null"; curl `c` |
| 4 | each case of (1) has a unit test | the `it.each` rows above, all green in `npm test` |

## Not verified

- The route handler has no automated test; its 201/422 mapping is verified by the `curl` run only.
- The UI was not checked: the ticket has no UI change and the UI has no estimate field.
- The trace gate verdict on the final head is in the PR checks, not in this file (a file cannot name its own commit).
