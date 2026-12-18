# G5 requirement mapping

| Requirement | Cases | Automation |
|---|---|---|
| ID12 / BM13 / QD30–31 | G5-01/02/05 | G5IntegrationTests; real selection UI |
| ID13 / BM14 / QD32–34 | G5-04–08 | G5IntegrationTests |
| ID14 / QD35 / NFR03 | G5-02/03 | Native PostgreSQL concurrent transactions |
| QD30–31 / G5-08 | UI seat limit, conflict and retry | [Vitest and React Testing Library](../../frontend/tests/live-seat-selection.test.tsx) with Booking API stubs |
| NFR-04/05 | Authenticated seat-map load and post-load allocation consistency | [k6 and the G11 native PostgreSQL runner](../../docs/setup/running-tests.md#k6-isolated-seat-availability-load) |

Executed layers: 11 native Spring tests, 4 real-backend G5 TestCafe tests and a
final native allocation check PASS; 166 backend unit/security and 4 G4 browser
regressions PASS. G5-06's provider timeout/query/cancel part remains G6; the G5
test verifies unresolved attempts retain allocations, and unattended no-payment/
FAILED holds expire. G5-08 uses DB-seeded FAILED and an injected browser transport
loss after real commit, not a fake successful provider integration.
See [delivery results](../../docs/reports/g5-implementation.md) for actual scope/limits.
