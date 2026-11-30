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
    id: 'US0102-TC01',
    title: 'Inspect the case identity, diagnosis, evidence, and status',
    acceptanceCriteria: ['AC-10a'],
    priority: 'P1',
    preconditions: ['An assigned lecturer can access an active issue case with evidence.'],
    steps: ['Open the issue case detail view.'],
    expectedResults: [
      'The displayed student, problem/version, diagnosis, evidence, and current case status match the selected case.',
    ],
  },
  {
    id: 'US0102-TC02',
    title: 'Distinguish the alert snapshot from current saved code',
    acceptanceCriteria: ['AC-10b'],
    priority: 'P1',
    preconditions: ['A student has saved code after an alert snapshot was captured.'],
    steps: ['Open the case detail view.', 'Compare the alert snapshot and current-code panes.'],
    expectedResults: [
      'The panes have distinct labels.',
      'Each pane shows its own code, revision/version, and timestamp.',
      'Later edits do not change the original alert snapshot.',
    ],
  },
  {
    id: 'US0102-TC03',
    title: 'Link compiler output and test failures to the triggering snapshot',
    acceptanceCriteria: ['AC-10c'],
    priority: 'P1',
    preconditions: ['The alert was produced by a run with a compiler trace and failing tests.'],
    steps: ['Open the case evidence and execution details.'],
    expectedResults: [
      'The compiler trace and failing test results belong to the exact snapshot and execution that triggered the alert.',
      'Results from a later run are not shown as evidence for the original alert.',
    ],
  },
  {
    id: 'US0102-TC04',
    title: 'Review a closed case within the retention period',
    acceptanceCriteria: ['AC-10d'],
    priority: 'P1',
    preconditions: ['A case was closed during the current term and remains inside the retention period.'],
    steps: ['Find and open the closed case.', 'Review its evidence and support history.'],
    expectedResults: [
      'The case evidence and support history remain available and are associated with the correct student and problem.',
    ],
  },
  {
    id: 'US0102-TC05',
    title: 'Require a reason when dismissing a false-positive case',
    acceptanceCriteria: ['AC-10e'],
    priority: 'P1',
    preconditions: ['An assigned lecturer has opened an active case.'],
    steps: ['Choose Dismiss Case.', 'Attempt to confirm without a reason.', 'Enter a reason and confirm.'],
    expectedResults: [
      'Dismissal is blocked until a non-empty reason is provided.',
      'The case changes to Dismissed and the reason is retained in its review history.',
    ],
  },
  {
    id: 'US0102-TC06',
    title: 'Keep Dismissed distinct from Resolved',
    acceptanceCriteria: ['AC-10e'],
    priority: 'P1',
    preconditions: ['A case has been dismissed by a lecturer.'],
    steps: ['Inspect the case status and active-alert filter.', 'Review resolved-case counts.'],
    expectedResults: [
      'The case is excluded from active alerts.',
      'Dismissed is not counted or reported as algorithmically Resolved.',
    ],
  },
  {
    id: 'US0102-TC07',
    title: 'Restrict case details and code changes to authorized roles',
    acceptanceCriteria: ['AC-10a'],
    priority: 'P0',
    preconditions: ['An assigned lecturer, an unassigned lecturer, and a student account are available.'],
    steps: [
      'Open the case as the assigned lecturer.',
      'Request the case as the unassigned lecturer and as the student.',
      'Attempt to edit, execute, or submit the student workspace as the lecturer.',
    ],
    expectedResults: [
      'Only the assigned lecturer can inspect the case.',
      'The student has no access to internal case details.',
      'Lecturer inspection is read-only and cannot change or execute student code.',
    ],
  },
];
