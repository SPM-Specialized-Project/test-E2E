export interface ManualTestCase {
  id: string;
  title: string;
  acceptanceCriteria: string[];
  priority: 'P0' | 'P1' | 'P2';
  preconditions: string[];
  steps: string[];
  expectedResults: string[];
}

export const testCases: ManualTestCase[] = [
  {
    id: 'US0101-TC01',
    title: 'Render the assigned classroom roster and student progress',
    acceptanceCriteria: ['AC-09a'],
    priority: 'P1',
    preconditions: ['A lecturer is assigned to a classroom with enrolled students.'],
    steps: ['Sign in as the assigned lecturer.', 'Open the classroom dashboard.'],
    expectedResults: [
      'Every enrolled student is listed with the active problem, latest activity, milestone, test progress, and alert state.',
    ],
  },
  {
    id: 'US0101-TC02',
    title: 'Filter the roster by lab and problem',
    acceptanceCriteria: ['AC-09b'],
    priority: 'P1',
    preconditions: ['The classroom has students working in at least two labs and on different problems.'],
    steps: ['Select a lab filter.', 'Select a problem filter.', 'Compare the visible rows with the selected values.'],
    expectedResults: ['Only students matching the selected lab and problem remain visible.'],
  },
  {
    id: 'US0101-TC03',
    title: 'Filter the roster by student and issue status',
    acceptanceCriteria: ['AC-09b'],
    priority: 'P1',
    preconditions: ['The roster contains students with and without unresolved alerts.'],
    steps: [
      'Search for a student by name.',
      'Clear the search.',
      'Select the unresolved-alert filter.',
    ],
    expectedResults: [
      'Name search returns only matching students.',
      'The unresolved-alert filter excludes students without an active issue.',
    ],
  },
  {
    id: 'US0101-TC04',
    title: 'Show a new student update on the matching dashboard row',
    acceptanceCriteria: ['AC-09c'],
    priority: 'P1',
    preconditions: ['A lecturer and student are connected to the same active lab.'],
    steps: [
      'Open the dashboard as the lecturer.',
      'Submit or save code as the student.',
      'Observe the row for that student and problem without refreshing the page.',
    ],
    expectedResults: [
      'The correct row shows the new milestone and progress within the latency threshold approved in D-05.',
      'Other students and problems are not incorrectly updated.',
    ],
  },
  {
    id: 'US0101-TC05',
    title: 'Display stale connection state and last successful update',
    acceptanceCriteria: ['AC-09d'],
    priority: 'P1',
    preconditions: ['The dashboard has received at least one successful update for a student.'],
    steps: ['Disconnect that student or stop their update stream.', 'Observe the student row.'],
    expectedResults: [
      'The row is explicitly marked stale or disconnected.',
      'The timestamp of the last successful update remains visible.',
    ],
  },
  {
    id: 'US0101-TC06',
    title: 'Keep AI evaluation states distinct',
    acceptanceCriteria: ['AC-09e'],
    priority: 'P1',
    preconditions: [
      'The roster includes students with no issues, an unevaluated state, an AI error, and an active alert.',
    ],
    steps: ['Open the dashboard and inspect the AI status for each student.'],
    expectedResults: [
      'No issues detected, unevaluated, AI error, and active alert are presented as distinct states.',
      'An unevaluated or failed AI evaluation is never presented as a clean evaluation.',
    ],
  },
  {
    id: 'US0101-TC07',
    title: 'Deny student access to the classroom dashboard',
    acceptanceCriteria: ['AC-09a'],
    priority: 'P0',
    preconditions: ['A student account and an assigned lecturer account are available.'],
    steps: [
      'Request the classroom dashboard as the student.',
      'Request the same dashboard as the assigned lecturer.',
    ],
    expectedResults: [
      'The student receives HTTP 403.',
      'The assigned lecturer can access the dashboard.',
    ],
  },
];
