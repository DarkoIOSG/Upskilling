import type { PyQuestion } from './python-types';

// One pinned Pyodide release supplies CPython and the wheels below. Keep the
// version, the CDN path, and the service worker cache name in step.
export const PYODIDE_VERSION = '314.0.8';
export const PYTHON_VERSION = '3.14';
export const PYODIDE_INDEX_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
export const PYTHON_PACKAGES = ['pytest', 'pydantic', 'fastapi', 'httpx'];
// The NumPy release bundled with this Pyodide version, used by the math track.
export const NUMPY_VERSION = '2.4.6';

export type RunMode = 'run' | 'check';

// "run" executes the learner code against visible tests only and is not graded.
// "check" adds the additional tests, or the planted bugs for test-writing tasks.
export function pythonRequest(question: PyQuestion, code: string, mode: RunMode) {
  if (question.type === 'code')
    return {
      kind: 'code' as const,
      mode,
      code,
      filename: question.filename,
      exports: question.exports,
      support: question.support ?? {},
      visible: question.visible,
      hidden: mode === 'check' ? question.hidden : {},
    };
  return {
    kind: 'tests' as const,
    mode,
    code,
    support: question.support ?? {},
    implementation: question.implementation,
    mutants: mode === 'check' ? question.mutants : [],
    requires: question.requires ?? [],
  };
}
