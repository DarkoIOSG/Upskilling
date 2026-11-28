import type { MiniLesson } from './types';

export type PyLevel = 'Python basics' | 'Data and HTTP' | 'Building APIs' | 'Testing and delivery';
export type MathLevel =
  'Linear algebra' | 'Matrix calculus' | 'Probability' | 'Information theory' | 'Optimization';

export interface PyTopic {
  id: string;
  title: string;
  level: PyLevel | MathLevel;
  description: string;
  lesson: string;
  example: string;
  takeaway: string;
}

export type PyFiles = Record<string, string>;

interface BasePyQuestion {
  id: string;
  topic: string;
  title: string;
  prompt: string;
  hint: string;
  explanation: string;
  starter: string;
  solution: string;
  // Read-only helper files that tests rely on, such as conftest.py fixtures.
  support?: PyFiles;
  // Pyodide packages beyond the base set, such as numpy, loaded on first use.
  packages?: string[];
}

// Learner writes code; visible and additional pytest files grade it.
export interface PyCodeQuestion extends BasePyQuestion {
  type: 'code';
  filename: string;
  exports: string[];
  visible: PyFiles;
  hidden: PyFiles;
  // Checked by static rules rather than by executing the file (Dockerfiles).
  ruleChecked?: boolean;
}

// Learner writes tests; they must pass on the real code and fail on each bug.
export interface PyTestsQuestion extends BasePyQuestion {
  type: 'tests';
  implementation: PyFiles;
  mutants: { description: string; files: PyFiles }[];
  requires?: { name: string; message: string }[];
}

export type PyQuestion = PyCodeQuestion | PyTestsQuestion;

export interface PyTestResult {
  name: string;
  file: string;
  doc: string;
  outcome: 'passed' | 'failed' | 'error' | 'skipped' | 'not run';
  message: string;
  visible: boolean;
}

export interface PyEvaluation {
  // null for an ungraded run.
  correct: boolean | null;
  error?: string;
  stdout?: string;
  tests: PyTestResult[];
  passesCorrect?: boolean;
  mutants?: { description: string; caught: boolean }[];
  requirements?: { message: string; met: boolean }[];
  timedOut?: boolean;
  ms?: number;
}

export type PyLessons = Record<string, MiniLesson>;

// A set of code exercises graded by pytest in the browser. The Python and the
// math tracks share the practice screen, scheduling and grading through this.
export interface CodeTrack {
  id: 'python' | 'math';
  topics: PyTopic[];
  questions: PyQuestion[];
  lessons: PyLessons;
  levels: readonly (PyLevel | MathLevel)[];
  levelIntro: Partial<Record<PyLevel | MathLevel, string>>;
  copy: {
    // Shown while the runtime starts, and once it is ready.
    loading: string;
    ready: string;
    // The practice screen's side note and the way back after a session.
    sideNote: [string, string];
    back: string;
    // The start card and search on the learning path.
    startEyebrow: string;
    startTitle: string;
    startText: string;
    startAction: string;
    reviewAction: string;
    searchLabel: string;
    searchPlaceholder: string;
    emptyHint: string;
  };
}
