# US-010.2 - Case Detail & Evidence Inspection

## Test assets

- [`testcase.spec.ts`](./testcase.spec.ts): manual test case specifications for AC-10a through AC-10e.
- Existing backend automation: [`case-inspection.test.mjs`](../../backend/test/case-inspection.test.mjs).
- Related frontend regression coverage: [`issue-cases-panel.test.tsx`](../../frontend/src/features/~_private/~course/~$id/components/issue-cases-panel.test.tsx).

The `.spec.ts` file is a typed manual QA checklist, not an automated test suite. Run the existing backend regression test from the `SCRUM-77` project directory:

```powershell
node --test --test-concurrency=1 backend/test/case-inspection.test.mjs
```

The frontend test requires the frontend dependencies and test runner to be installed; it was not executed for this report.
