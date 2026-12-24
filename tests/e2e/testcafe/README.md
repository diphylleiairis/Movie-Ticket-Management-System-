# TestCafe E2E tests

## VS Code Run Code

Open the repository root with the Code Runner extension enabled. Save the file,
select a complete `test(...)` or `test.requestHooks(...)(...)` block in a
`*.test.js` file, then use **Run Code** (Ctrl+Alt+N on Windows). Without a
selection the whole file runs. A selected loop declaration runs its parameter
variants. For a single Lab01 ID use the Lab01 runner with `--case`.

The workspace launcher identifies the selection in saved source and filters
TestCafe by name. It keeps the original fixture, imports and hooks. It defaults
to headless Chrome. Identity and live suites use their existing setup scripts
and require their isolated databases and packaged backend as described below.

The `lab01-catalog.test.js` case is selected by the Lab04 runner at `docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs`. Its current `TC-3.3-05` scenario checks only browser behavior with synthetic Catalog API data; see `tests/traceability/lab01.md` for the 99-case coverage status.

G4: `g4-live.test.js` runs against real Spring/PostgreSQL through
`node tests/test-data/run-g4-checks.mjs` (or `run-g4-e2e.mjs` after packaging).
It covers Admin CRUD/overlap and public real-ID filtering/Sold Out versus HELD.
`public-showtimes.test.js` is mocked UI-only failure/retry/filter regression,
included by `run-g4-checks.mjs --ui-regression`. Neither creates a G5 API hold.

Store browser-level workflows here. Keep setup data in `tests/test-data/` and generated screenshots, videos, and reports in the ignored `artifacts/` directory.

TestCafe is declared in this directory's `package.json` and installed by `npm install` from the repository root.

Identity browser workflows run against the real backend and local OIDC/Resend fixtures
with `node tests/test-data/run-identity-e2e.mjs` from the repository root. Follow
[Identity setup](../../../docs/design/identity.md) to prepare its isolated Docker
PostgreSQL container and backend JAR. Google credentials and external email are not used.

G2 Identity workflows use the real backend and the isolated V1-V7 browser database.
`email-change.test.js` adds mocked failure/retry UI checks; select it with
`PAGE_TEST_SUITES=account,email-change,account-session`. See
[G2 execution mapping](../../traceability/g2-identity.md) for results and limits. Run
`npm.cmd run test:e2e:identity` for Identity. Run `npm.cmd run test:e2e:pages`
directly for page recovery; its runner starts Vite on an available local port
and closes it afterwards. Append `-- --browser true` to any `npm.cmd run test:e2e:*`
command to show Chrome. When invoking an E2E runner directly with Node, append
`--browser true`.

Use `npm.cmd run test:e2e:browser` to check browser connection without the app.
All project runners isolate TestCafe's temporary root before importing it, so a
Chrome profile left by a previous run cannot intercept the next browser launch.
For custom CLI arguments, use `node tests/test-data/run-testcafe.mjs` instead of
calling `testcafe.cmd` directly. Full commands and troubleshooting are in
[Running tests](../../../docs/setup/running-tests.md).

The page runner also includes account and Admin Movie/User/Booking UI suites with mocked
APIs. To run only Admin management, set `$env:PAGE_TEST_SUITES = 'admin-dashboard'`
before `npm.cmd run test:e2e:pages`, then remove the variable afterwards. See
[Admin dashboard](../../../docs/design/admin-dashboard.md) for the separate
backend authorization checks, suspension rules and required V2 migration.

For Movie creation and catalog validation, set `PAGE_TEST_SUITES=admin-movies`;
see [Admin Movie design](../../../docs/design/admin-movies.md). This suite mocks
API writes, verifies role protection and does not create movies in Supabase.
