import {
  expect,
  test,
  type BrowserContext,
} from '@playwright/test';
import {
  appBaseURL,
  isRemoteHost,
  remoteWritesAllowed,
} from '../fixtures/target-host';
import {
  createWorkspaceFixture,
  getWorkspace,
  openStudentWorkspace,
  replaceEditorCode,
  type WorkspaceFixture,
} from './fixtures/workspace-fixture';

test.describe('US-006.2 - Run snapshots and conflict handling', () => {
  test.skip(
    isRemoteHost && !remoteWritesAllowed,
    'Remote workspace tests create a temporary LAB; set ALLOW_REMOTE_WRITES=true only on a dedicated test host.',
  );

  let fixture: WorkspaceFixture;

  test.beforeAll(async () => {
    fixture = await createWorkspaceFixture();
  });

  test.afterAll(async () => {
    await fixture?.cleanup();
  });

  test('Run records an immutable source snapshot linked to its run', async ({ page }) => {
    test.setTimeout(60_000);
    await openStudentWorkspace(page, fixture);
    const runSource = 'print("source at run time")';
    await replaceEditorCode(page, runSource);

    const runResponsePromise = page.waitForResponse((response) =>
      response.request().method() === 'POST'
      && new URL(response.url()).pathname.endsWith(`/workspaces/${fixture.workspaceId}/execute`),
    );
    await page.getByRole('textbox', { name: 'Source code' })
      .locator('xpath=ancestor::section[1]').getByRole('button', { name: 'Run', exact: true }).click();
    const runResponse = await runResponsePromise;
    expect(runResponse.status()).toBe(202);
    const run = (await runResponse.json()).item as { id: string };
    expect(run.id).toBeTruthy();

    const getRunSnapshot = async () => {
      const response = await fixture.studentApi.get(`/api/codepulse/executions/${run.id}`);
      expect(response.status()).toBe(200);
      const { item } = await response.json();
      return { runId: item.id, workspaceId: item.workspaceId, sourceCode: item.sourceCode };
    };
    const snapshot = await getRunSnapshot();
    expect(snapshot.runId).toBe(run.id);
    expect(snapshot.workspaceId).toBe(fixture.workspaceId);
    expect(snapshot.sourceCode).toBe(runSource);

    await replaceEditorCode(page, 'print("edited after run")');
    const previousSnapshot = await getRunSnapshot();
    expect(previousSnapshot).toEqual(snapshot);
  });

  test('detects stale saves from a second session without discarding its buffer when conflict closes', async ({
    browser,
    page,
  }) => {
    test.setTimeout(60_000);
    const secondContext: BrowserContext = await browser.newContext({ baseURL: appBaseURL });
    const secondPage = await secondContext.newPage();

    try {
      await Promise.all([
        openStudentWorkspace(page, fixture),
        openStudentWorkspace(secondPage, fixture),
      ]);
      const initialWorkspace = await getWorkspace(fixture.studentApi, fixture.workspaceId);
      expect(typeof initialWorkspace.revision).toBe('number');

      await replaceEditorCode(page, 'print("saved from first session")');
      await expect(page.getByRole('textbox', { name: 'Source code' })
        .locator('xpath=ancestor::section[1]').locator('[aria-live="polite"]'))
        .toHaveText('Saved', { timeout: 10_000 });

      const conflictResponsePromise = secondPage.waitForResponse((response) =>
        response.request().method() === 'PATCH'
        && response.url().includes(`/api/codepulse/workspaces/${fixture.workspaceId}`)
        && response.status() === 409,
      );
      const uncommittedCode = 'print("keep my second-session buffer")';
      await replaceEditorCode(secondPage, uncommittedCode);
      await conflictResponsePromise;
      const conflictDialog = secondPage.getByRole('dialog');
      await expect(conflictDialog).toBeVisible();

      await conflictDialog.getByRole('button', { name: /close|dismiss|cancel|đóng|hủy/i }).click();
      await expect(conflictDialog).toBeHidden();
      await expect(secondPage.getByRole('textbox', { name: 'Source code' }))
        .toHaveValue(uncommittedCode);
    } finally {
      await secondContext.close();
    }
  });
});
