import {
  expect,
  request as playwrightRequest,
  type APIRequestContext,
  type Page,
} from '@playwright/test';
import { apiBaseURL } from '../../fixtures/target-host';
import { publishedFixtureAssignmentId } from '../../fixtures/published-assignment';

export const classroomId = 'class-1';
export const studentCredentials = {
  email: 'student@gmail.com',
  password: 'student123',
};

const lecturerCredentials = {
  email: 'lecturer@gmail.com',
  password: 'lecturer123',
};

export type SubmissionFixture = {
  studentApi: APIRequestContext;
  lecturerApi: APIRequestContext;
  labId: string;
  labAssignmentId: string;
  problemIndex: number;
  assignmentId: string;
  assignmentVersionId: string;
  workspaceId: string;
  assignmentTitle: string;
  version: number;
  cleanup: () => Promise<void>;
};

async function login(
  api: APIRequestContext,
  credentials: typeof studentCredentials,
) {
  const response = await api.post('/api/auth/login', { data: credentials });
  expect(response.status(), `Login failed: ${response.status()}`).toBe(200);
  return (await response.json()).accessToken as string;
}

export async function createSubmissionFixture(): Promise<SubmissionFixture> {
  const loginApi = await playwrightRequest.newContext({ baseURL: apiBaseURL });
  let lecturerApi: APIRequestContext | undefined;
  let studentApi: APIRequestContext | undefined;
  let labId: string | undefined;
  let labStateVersion: number | undefined;

  try {
    const lecturerToken = await login(loginApi, lecturerCredentials);
    lecturerApi = await playwrightRequest.newContext({
      baseURL: apiBaseURL,
      extraHTTPHeaders: { Authorization: `Bearer ${lecturerToken}` },
    });
    const studentToken = await login(loginApi, studentCredentials);
    studentApi = await playwrightRequest.newContext({
      baseURL: apiBaseURL,
      extraHTTPHeaders: { Authorization: `Bearer ${studentToken}` },
    });

    const versionsResponse = await lecturerApi.get(
      `/api/codepulse/classrooms/${classroomId}/assignment-versions`,
    );
    expect(versionsResponse.status()).toBe(200);
    const versions = (await versionsResponse.json()).items as Array<{
      id: string;
      assignmentId: string;
      version: number;
      title: string;
    }>;
    const version = [...versions].reverse().find((item) => item.assignmentId === publishedFixtureAssignmentId);
    expect(version, 'A published assignment version is required').toBeDefined();

    const assignmentResponse = await lecturerApi.get(
      `/api/codepulse/classrooms/${classroomId}/assignments/${encodeURIComponent(version.assignmentId)}`,
    );
    expect(assignmentResponse.status()).toBe(200);
    const assignment = (await assignmentResponse.json()).item as {
      title: string;
    };

    const labName = `US-008.1 submissions ${Date.now()}`;
    const openAt = new Date(Date.now() - 60_000).toISOString();
    const closeAt = new Date(Date.now() + 60 * 60_000).toISOString();
    const createResponse = await lecturerApi.post(
      `/api/codepulse/classrooms/${classroomId}/labs`,
      {
        data: {
          name: labName,
          description: 'Temporary LAB for submission acceptance tests.',
          startAt: openAt,
          endAt: closeAt,
          assignments: [{
            assignmentVersionId: version.id,
            mandatory: true,
            openAt,
            closeAt,
          }],
        },
      },
    );
    expect(createResponse.status()).toBe(201);
    const createdLab = (await createResponse.json()).item as {
      id: string;
      stateVersion: number;
      assignments: Array<{ id: string; assignmentId: string }>;
    };
    labId = createdLab.id;
    labStateVersion = createdLab.stateVersion;
    const labAssignment = createdLab.assignments[0];

    const liveResponse = await lecturerApi.patch(
      `/api/codepulse/classrooms/${classroomId}/labs/${encodeURIComponent(labId)}`,
      { data: { status: 'LIVE', expectedStateVersion: labStateVersion } },
    );
    expect(liveResponse.status()).toBe(200);
    labStateVersion = ((await liveResponse.json()).item as { stateVersion: number }).stateVersion;

    const labsResponse = await studentApi.get(
      `/api/codepulse/classrooms/${classroomId}/labs`,
    );
    expect(labsResponse.status()).toBe(200);
    const labs = (await labsResponse.json()).items as Array<{
      id: string;
      assignments: Array<{
        id: string;
        assignmentId: string;
        assignmentVersionId: string;
        version: number;
        title: string;
        workspaceId: string;
      }>;
    }>;
    const studentLab = labs.find((item) => item.id === labId);
    const studentAssignment = studentLab?.assignments.find(
      (item) => item.id === labAssignment.id,
    );
    expect(studentAssignment?.workspaceId, 'Student workspace was not created').toBeTruthy();

    const assignmentsResponse = await studentApi.get(
      `/api/codepulse/classrooms/${classroomId}/assignments?view=student`,
    );
    expect(assignmentsResponse.status()).toBe(200);
    const visibleAssignmentIds = new Set(
      ((await assignmentsResponse.json()).items as Array<{ id: string }>).map((item) => item.id),
    );
    const problemIndex = labs
      .flatMap((item) => item.assignments)
      .filter((item) => visibleAssignmentIds.has(item.assignmentId))
      .findIndex((item) => item.id === studentAssignment!.id);
    expect(problemIndex, 'Fixture LAB assignment is not visible in the student problem workspace').toBeGreaterThanOrEqual(0);

    const cleanup = async () => {
      try {
        if (labId && labStateVersion !== undefined && lecturerApi) {
          const response = await lecturerApi.patch(
            `/api/codepulse/classrooms/${classroomId}/labs/${encodeURIComponent(labId)}`,
            { data: { status: 'CANCELLED', expectedStateVersion: labStateVersion } },
          );
          expect(response.status(), 'Temporary LAB cleanup failed').toBe(200);
        }
      } finally {
        await lecturerApi?.dispose();
        await studentApi?.dispose();
        await loginApi.dispose();
      }
    };

    return {
      studentApi,
      lecturerApi,
      labId,
      labAssignmentId: studentAssignment!.id,
      problemIndex,
      assignmentId: studentAssignment!.assignmentId,
      assignmentVersionId: studentAssignment!.assignmentVersionId,
      workspaceId: studentAssignment!.workspaceId,
      assignmentTitle: studentAssignment!.title || assignment.title,
      version: studentAssignment!.version,
      cleanup,
    };
  } catch (error) {
    try {
      if (labId && labStateVersion !== undefined && lecturerApi) {
        const response = await lecturerApi.patch(
          `/api/codepulse/classrooms/${classroomId}/labs/${encodeURIComponent(labId)}`,
          { data: { status: 'CANCELLED', expectedStateVersion: labStateVersion } },
        );
        expect(response.status(), 'Temporary LAB cleanup failed').toBe(200);
      }
    } finally {
      await lecturerApi?.dispose();
      await studentApi?.dispose();
      await loginApi.dispose();
    }
    throw error;
  }
}

export async function openStudentWorkspace(page: Page, problemIndex: number) {
  await page.goto('/login');
  await page.locator('#email').fill(studentCredentials.email);
  await page.locator('#password').fill(studentCredentials.password);
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await expect(page).toHaveURL(/\/dashboard\/?$/);
  await page.goto('/course/13#terms');
  await expect(page.getByRole('heading', { name: 'Problem workspace' })).toBeVisible();
  await expect(page.locator('.monaco-editor').first()).toBeVisible();

  const problemSelector = page.getByRole('combobox', { name: 'Chọn bài tập' });
  if (await problemSelector.count()) {
    await problemSelector.selectOption(String(problemIndex));
  } else {
    expect(problemIndex).toBe(0);
  }
  const workspace = page.getByRole('region', { name: 'Student code workspace' });
  await expect(workspace.getByRole('button', { name: 'Official submit' })).toBeVisible();
  // Monaco mounts read-only while the practice authorization request is pending.
  await expect(workspace.getByText(/In-Lab.*Đang mở/)).toBeVisible();
}

export async function replaceEditorCode(page: Page, sourceCode: string) {
  const editor = page.getByRole('region', { name: 'Student code workspace' }).locator('.monaco-editor');
  await editor.getByRole('textbox', { name: 'Editor content', exact: true }).press('Control+A');
  await page.keyboard.insertText(sourceCode);
  await expect(editor.locator('.view-lines')).toContainText(sourceCode);
}

export async function getWorkspace(
  fixture: SubmissionFixture,
): Promise<Record<string, unknown>> {
  const response = await fixture.studentApi.get(
    `/api/codepulse/workspaces/${encodeURIComponent(fixture.workspaceId)}`,
  );
  expect(response.status()).toBe(200);
  return (await response.json()).item as Record<string, unknown>;
}

export async function getSubmissions(fixture: SubmissionFixture) {
  const response = await fixture.studentApi.get(
    `/api/codepulse/classrooms/${classroomId}/labs/${encodeURIComponent(fixture.labId)}/assignments/${encodeURIComponent(fixture.labAssignmentId)}/submissions`,
  );
  expect(response.status()).toBe(200);
  return (await response.json()).items as Array<Record<string, unknown>>;
}

export async function getWorkspaceSubmissions(fixture: SubmissionFixture) {
  const response = await fixture.studentApi.get(
    `/api/codepulse/workspaces/${encodeURIComponent(fixture.workspaceId)}/submissions`,
  );
  expect(response.status()).toBe(200);
  return (await response.json()).items as Array<Record<string, unknown>>;
}
