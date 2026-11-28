import { NUMPY_VERSION, PYODIDE_VERSION, PYTHON_VERSION } from '../lib/python-request';
import type { CodeTrack } from '../lib/python-types';
import { mathLessons } from './math-lessons';
import { mathLevelIntro, mathLevels, mathQuestions, mathTopics } from './math-curriculum';
import { pyLessons } from './python-lessons';
import { pyLevelIntro, pyLevels, pyQuestions, pyTopics } from './python-curriculum';

// Both code tracks run in the same Pyodide worker and share the practice screen.
export const pythonCodeTrack: CodeTrack = {
  id: 'python',
  topics: pyTopics,
  questions: pyQuestions,
  lessons: pyLessons,
  levels: pyLevels,
  levelIntro: pyLevelIntro,
  copy: {
    loading: 'Starting Python… The first start downloads the runtime once (about 11 MB).',
    ready: `Python ${PYTHON_VERSION} is ready in your browser.`,
    sideNote: ['Real Python, real pytest.', 'Ask for a hint anytime.'],
    back: 'Back to the Python path',
    startEyebrow: 'REAL CODE, REAL TESTS',
    startTitle: 'Write code that proves itself.',
    startText: `Python ${PYTHON_VERSION} runs in your browser through Pyodide ${PYODIDE_VERSION}, with FastAPI, Pydantic and pytest. The first start downloads it once; after that it also works offline.`,
    startAction: 'Start Python practice',
    reviewAction: 'Review Python',
    searchLabel: 'Search Python concepts',
    searchPlaceholder: 'Find exceptions, Pydantic, fixtures…',
    emptyHint: 'Try searching for JSON, dependencies or Docker.',
  },
};

export const mathCodeTrack: CodeTrack = {
  id: 'math',
  topics: mathTopics,
  questions: mathQuestions,
  lessons: mathLessons,
  levels: mathLevels,
  levelIntro: mathLevelIntro,
  copy: {
    loading:
      'Starting Python and NumPy… The first start downloads them once (about 14 MB, or 3 MB if Python practice has run before).',
    ready: `Python ${PYTHON_VERSION} and NumPy are ready in your browser.`,
    sideNote: ['Real NumPy, real pytest.', 'Ask for a hint anytime.'],
    back: 'Back to the math path',
    startEyebrow: 'COMPUTE IT TO UNDERSTAND IT',
    startTitle: 'Turn every formula into working code.',
    startText: `NumPy ${NUMPY_VERSION} runs in your browser on Python ${PYTHON_VERSION}. Each answer is checked by real tests, including finite-difference gradient checks. The first start downloads it once; after that it also works offline.`,
    startAction: 'Start math practice',
    reviewAction: 'Review math',
    searchLabel: 'Search math concepts',
    searchPlaceholder: 'Find projections, KL divergence, Adam…',
    emptyHint: 'Try searching for eigenvalues, entropy or momentum.',
  },
};

export const codeTracks = [pythonCodeTrack, mathCodeTrack];
export const codeTopics = codeTracks.flatMap((t) => t.topics);
export const codeQuestions = codeTracks.flatMap((t) => t.questions);
export const codeTopicById = Object.fromEntries(codeTopics.map((t) => [t.id, t]));
export const codeQuestionById = Object.fromEntries(codeQuestions.map((q) => [q.id, q]));
