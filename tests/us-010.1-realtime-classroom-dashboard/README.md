# US-010.1 - Realtime Classroom Dashboard

## Test assets

- [`testcase.spec.ts`](./testcase.spec.ts): manual test case specifications for AC-09a through AC-09e.
- Existing backend automation: [`realtime-classroom.test.mjs`](../../backend/test/realtime-classroom.test.mjs).
- Existing frontend automation: [`realtime-classroom-dashboard.test.tsx`](../../frontend/src/features/~_private/~course/~$id/components/realtime-classroom-dashboard.test.tsx).

The `.spec.ts` file is a typed manual QA checklist, not an automated Vitest suite. Run the existing backend regression test from the `SCRUM-76` project directory:

```powershell
node --test --test-concurrency=1 backend/test/realtime-classroom.test.mjs
```

The frontend test requires the frontend dependencies and test runner to be installed; it was not executed for this report.
