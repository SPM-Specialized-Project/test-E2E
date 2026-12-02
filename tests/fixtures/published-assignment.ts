import { isRemoteHost } from './target-host';

// Dedicated fixture: manual demo assignments can be drafts, deleted, or archived.
export const publishedFixtureAssignmentId = isRemoteHost ? 'e2e-published-echo' : 'problem-1';
export const publishedFixtureTitle = '[E2E fixture] Echo one line';

export const publishedFixtureInput = {
  id: publishedFixtureAssignmentId,
  title: publishedFixtureTitle,
  description: 'Read one line and print it unchanged.',
  constraints: 'Input contains a single non-empty line.',
  inputFormat: 'One line of text.',
  outputFormat: 'Print the same line.',
  cpuTimeLimitMs: 1000,
  memoryLimitMb: 128,
  runtime: 'PYTHON',
  referenceSolution: 'print(input())',
  testCases: [
    { id: 'public-1', input: 'Hello', expectedOutput: 'Hello', hidden: false },
    { id: 'hidden-1', input: 'secret input', expectedOutput: 'secret input', hidden: true },
  ],
};
