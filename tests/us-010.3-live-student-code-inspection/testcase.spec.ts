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
    id: 'US0103-TC01',
    title: 'Stream a connected student draft during a live lab',
    acceptanceCriteria: ['AC-18a'],
    priority: 'P1',
    preconditions: ['The lab is Live and the student is connected to an authorized workspace.'],
    steps: ['Open the student live view as the assigned lecturer.', 'Type and publish a code update as the student.'],
    expectedResults: [
      'The lecturer receives the current draft without waiting for save, run, or submit.',
      'The draft belongs to the correct student and problem.',
    ],
  },
  {
    id: 'US0103-TC02',
    title: 'Show live-view identity, revision, timestamp, and connection status',
    acceptanceCriteria: ['AC-18b'],
    priority: 'P1',
    preconditions: ['An assigned lecturer is viewing a connected student in a live lab.'],
    steps: ['Inspect the live-view header and code pane.', 'Publish another student code revision.'],
    expectedResults: [
      'Student, problem, latest code, revision number, last-update timestamp, and connection status are visible and current.',
    ],
  },
  {
    id: 'US0103-TC03',
    title: 'Preserve revision order and label stale or disconnected streams',
    acceptanceCriteria: ['AC-18c'],
    priority: 'P1',
    preconditions: ['A lecturer live view is subscribed to a student draft stream.'],
    steps: [
      'Publish sequential revisions.',
      'Deliver or simulate an older revision after a newer revision.',
      'Disconnect the student workspace.',
    ],
    expectedResults: [
      'Updates appear within the latency threshold approved in D-05 and in the correct revision order.',
      'An older revision does not replace newer code.',
      'Stale or disconnected state is explicitly displayed.',
    ],
  },
  {
    id: 'US0103-TC04',
    title: 'Show the live-sharing indicator in the student editor',
    acceptanceCriteria: ['AC-18d'],
    priority: 'P1',
    preconditions: ['The student is in a live lab and their workspace is eligible for sharing.'],
    steps: ['Open the student editor while sharing is permitted.', 'End the lab or revoke sharing permission.'],
    expectedResults: [
      'A clear indicator is present while the code may be streamed.',
      'The indicator is removed when streaming is no longer permitted.',
    ],
  },
  {
    id: 'US0103-TC05',
    title: 'Enforce lecturer read-only access',
    acceptanceCriteria: ['AC-18e'],
    priority: 'P0',
    preconditions: ['An assigned lecturer has opened a student live view.'],
    steps: ['Inspect all editor controls.', 'Attempt to edit, run, or submit code as the lecturer.'],
    expectedResults: [
      'The view exposes no code-editing controls, editable cursor, Run action, or Submit action.',
      'Write and execution attempts by the lecturer are rejected.',
    ],
  },
  {
    id: 'US0103-TC06',
    title: 'Stop streaming on lab end, permission revocation, or disconnect',
    acceptanceCriteria: ['AC-18f'],
    priority: 'P1',
    preconditions: ['A live draft stream is active for an authorized student.'],
    steps: [
      'End the lab and verify the stream closes.',
      'Repeat with lecturer/student permission revoked.',
      'Repeat with the student workspace disconnected.',
      'Inspect persisted workspace data for draft or keystroke history.',
    ],
    expectedResults: [
      'Streaming terminates for each lifecycle event and the view falls back to saved snapshots.',
      'No keystroke, delta, or replay history is stored.',
    ],
  },
];
