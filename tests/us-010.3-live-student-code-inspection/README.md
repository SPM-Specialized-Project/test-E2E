# US-010.3 - Live Student Code Inspection

## Test assets

- [`testcase.spec.ts`](./testcase.spec.ts): manual test case specifications for AC-18a through AC-18f.
- Existing backend automation: [`live-drafts.test.mjs`](../../backend/test/live-drafts.test.mjs).
- Existing frontend automation: [`lecturer-live-inspection.test.tsx`](../../frontend/src/features/~_private/~course/~$id/components/lecturer-live-inspection.test.tsx).

The `.spec.ts` file is a typed manual QA checklist, not an automated test suite. Run the existing backend regression test from the `SRUM-293` project directory:

```powershell
node --test --test-concurrency=1 backend/test/live-drafts.test.mjs
```

The frontend test requires the frontend dependencies and test runner to be installed; it was not executed for this report.
