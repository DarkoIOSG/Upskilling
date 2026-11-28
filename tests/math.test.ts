import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadPyodide, type PyodideInterface } from 'pyodide';
import harness from '../src/lib/python/harness.py?raw';
import { MATH_PACKAGES, mathLevels, mathQuestions, mathTopics } from '../src/data/math-curriculum';
import { mathLessons } from '../src/data/math-lessons';
import { codeQuestions, codeTopics } from '../src/data/code-tracks';
import { questions, topics } from '../src/data/curriculum';
import { allTheoryLessons, allTheoryQuestions } from '../src/data/theory-tracks';
import { NUMPY_VERSION, PYTHON_PACKAGES, pythonRequest } from '../src/lib/python-request';
import type { PyEvaluation, PyQuestion } from '../src/lib/python-types';

// The same Pyodide release and NumPy wheel the browser uses, run in Node.
const cache = fileURLToPath(new URL('../node_modules/.cache/pyodide', import.meta.url));
let python: PyodideInterface;
beforeAll(async () => {
  python = await loadPyodide({ packageCacheDir: cache });
  await python.loadPackage([...PYTHON_PACKAGES, ...MATH_PACKAGES], { messageCallback: () => {} });
  python.runPython(harness);
}, 180_000);

const grade = (q: PyQuestion, code: string, mode: 'run' | 'check' = 'check'): PyEvaluation =>
  JSON.parse(python.globals.get('run_exercise')(JSON.stringify(pythonRequest(q, code, mode))));
const byId = (id: string) => mathQuestions.find((q) => q.id === id)!;
// Replace part of a reference solution, failing loudly if the text has moved.
const edit = (id: string, from: string, to: string) => {
  const q = byId(id);
  expect(q.solution).toContain(from);
  return grade(q, q.solution.replace(from, to));
};

describe('math curriculum structure', () => {
  it('has five levels of three concepts with three exercises and a lesson each', () => {
    expect(mathTopics).toHaveLength(15);
    expect(mathQuestions).toHaveLength(45);
    for (const level of mathLevels)
      expect(mathTopics.filter((t) => t.level === level)).toHaveLength(3);
    for (const t of mathTopics) {
      expect(t.id).toMatch(/^math-/);
      expect(mathQuestions.filter((q) => q.topic === t.id).map((q) => q.id)).toEqual([
        `${t.id}-1`,
        `${t.id}-2`,
        `${t.id}-3`,
      ]);
      const lesson = mathLessons[t.id];
      expect(lesson.checks).toHaveLength(2);
      for (const check of lesson.checks) {
        expect(new Set(check.options).size).toBe(3);
        expect(check.options[check.answer]).toBeTruthy();
      }
      expect(new URL(lesson.reference.url).protocol).toBe('https:');
    }
    expect(new Set(Object.keys(mathLessons))).toEqual(new Set(mathTopics.map((t) => t.id)));
  });
  it('loads NumPy for every exercise, pinned to the release in this Pyodide', () => {
    for (const q of mathQuestions) expect(q.packages).toEqual(['numpy']);
    const lock = JSON.parse(
      readFileSync(new URL('../node_modules/pyodide/pyodide-lock.json', import.meta.url), 'utf8'),
    );
    expect(lock.packages.numpy.version).toBe(NUMPY_VERSION);
    expect(PYTHON_PACKAGES).not.toContain('numpy');
  });
  it('keeps every identity unique across SQL, theory, Python and math', () => {
    const topicIds = [...topics, ...allTheoryLessons, ...codeTopics].map((t) => t.id);
    const questionIds = [...questions, ...allTheoryQuestions, ...codeQuestions].map((q) => q.id);
    expect(new Set(topicIds).size).toBe(topicIds.length);
    expect(new Set(questionIds).size).toBe(questionIds.length);
  });
  it('gives every exercise a hint, an explanation, and tests or planted bugs', () => {
    for (const q of mathQuestions) {
      expect(q.hint.length).toBeGreaterThan(30);
      expect(q.explanation.length).toBeGreaterThan(60);
      if (q.type === 'code') {
        expect(Object.keys(q.visible).length).toBeGreaterThan(0);
        expect(Object.keys(q.hidden).length).toBeGreaterThan(0);
      } else expect(q.mutants.length).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('real NumPy grading of every math exercise', () => {
  for (const q of mathQuestions) {
    it(`accepts the reference answer and rejects the starter for ${q.id}`, () => {
      const solved = grade(q, q.solution);
      expect(solved.error ?? '').toBe('');
      expect(solved.correct, JSON.stringify(solved).slice(0, 900)).toBe(true);
      if (q.type === 'tests') expect(solved.mutants!.every((m) => m.caught)).toBe(true);
      else {
        expect(solved.tests.filter((t) => t.visible).length).toBeGreaterThan(0);
        expect(solved.tests.filter((t) => !t.visible).length).toBeGreaterThan(0);
        expect(solved.tests.every((t) => t.outcome === 'passed')).toBe(true);
      }
      expect(grade(q, q.starter).correct).toBe(false);
    });
  }
});

describe('math grading catches realistic mistakes', () => {
  it('rejects a projection that assumes orthonormal columns', () => {
    const result = edit(
      'math-vectors-2',
      'coef = np.linalg.solve(A.T @ A, A.T @ x)',
      'coef = A.T @ x',
    );
    expect(result.correct).toBe(false);
    expect(result.tests.filter((t) => t.visible).every((t) => t.outcome === 'passed')).toBe(true);
  });
  it('rejects 2Ax as the gradient of a quadratic form with a non-symmetric A', () => {
    expect(edit('math-gradients-2', '(A + A.T) @ x + b', '2 * A @ x + b').correct).toBe(false);
  });
  it('rejects one-sided finite differences', () => {
    const result = edit(
      'math-gradients-1',
      '(f(x + step) - f(x - step)) / (2 * h)',
      '(f(x + step) - f(x)) / h',
    );
    expect(result.correct).toBe(false);
    expect(result.tests.find((t) => t.name === 'test_uses_central_differences')?.outcome).toBe(
      'failed',
    );
  });
  it('rejects a softmax that overflows without the max shift', () => {
    expect(edit('math-jacobians-1', 'np.exp(z - np.max(z))', 'np.exp(z)').correct).toBe(false);
  });
  it('rejects PCA on data that was not centred', () => {
    expect(edit('math-eigen-2', 'centred = X - X.mean(axis=0)', 'centred = X').correct).toBe(false);
  });
  it('rejects a logistic loss that takes the log of the sigmoid', () => {
    const result = edit(
      'math-backprop-1',
      'loss = np.mean(np.logaddexp(0, z) - y * z)',
      'p = sigmoid(z)\n    loss = -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))',
    );
    expect(result.correct).toBe(false);
    expect(
      result.tests.find((t) => t.name === 'test_confident_and_wrong_stays_finite')?.outcome,
    ).toBe('failed');
  });
  it('rejects the E[X²] − E[X]² shortcut, which cancels for large values', () => {
    const result = edit(
      'math-moments-1',
      'float(probs @ (values - mean) ** 2)',
      'float(probs @ values**2 - mean**2)',
    );
    expect(result.tests.find((t) => t.name === 'test_large_values_stay_accurate')?.outcome).toBe(
      'failed',
    );
  });
  it('rejects np.cov with its default row convention', () => {
    const q = byId('math-moments-2');
    const code = 'import numpy as np\n\n\ndef covariance(X):\n    return np.cov(X)\n';
    expect(grade(q, code).correct).toBe(false);
    expect(grade(q, code.replace('np.cov(X)', 'np.cov(X, rowvar=False)')).correct).toBe(true);
  });
  it('rejects a log-density built from det and inv, which underflows in high dimensions', () => {
    const q = byId('math-gaussian-2');
    const code = [
      'import numpy as np',
      '',
      '',
      'def mvn_logpdf(x, mu, Sigma):',
      '    d = x - mu',
      '    quad = d @ np.linalg.inv(Sigma) @ d',
      '    return float(-0.5 * (len(x) * np.log(2 * np.pi) + np.log(np.linalg.det(Sigma)) + quad))',
      '',
    ].join('\n');
    const result = grade(q, code);
    expect(result.correct).toBe(false);
    expect(
      result.tests.find((t) => t.name === 'test_high_dimension_does_not_underflow')?.outcome,
    ).toBe('failed');
  });
  it('rejects an entropy that lets 0 log 0 become NaN', () => {
    expect(edit('math-entropy-1', 'nonzero = p[p > 0]', 'nonzero = p').correct).toBe(false);
  });
  it('rejects mutual information computed with the wrong marginals', () => {
    const result = edit(
      'math-entropy-3',
      'np.outer(joint.sum(axis=1), joint.sum(axis=0))',
      'np.outer(joint.sum(axis=0), joint.sum(axis=1))',
    );
    expect(result.correct).toBe(false);
  });
  it('rejects Adam without bias correction', () => {
    const result = edit('math-adam-1', 'm_hat = m / (1 - beta1**t)', 'm_hat = m');
    expect(result.correct).toBe(false);
  });
  it('rejects AdamW written as Adam with an L2 penalty in the gradient', () => {
    const q = byId('math-adam-3');
    const code = q.solution
      .replace(
        'm = beta1 * m + (1 - beta1) * grad',
        'grad = grad + weight_decay * param\n    m = beta1 * m + (1 - beta1) * grad',
      )
      .replace(' + weight_decay * param\n    return', '\n    return');
    expect(code).not.toBe(q.solution);
    expect(grade(q, code).correct).toBe(false);
  });
  it('rejects clipping each gradient separately', () => {
    const q = byId('math-sgd-3');
    const code = [
      'import numpy as np',
      '',
      '',
      'def clip_by_global_norm(grads, max_norm):',
      '    norm = float(np.sqrt(sum(np.sum(np.square(g)) for g in grads)))',
      '    clipped = []',
      '    for g in grads:',
      '        n = np.linalg.norm(g)',
      '        clipped.append(g * min(1.0, max_norm / n) if n > 0 else g * 1.0)',
      '    return clipped, norm',
      '',
    ].join('\n');
    expect(grade(q, code).correct).toBe(false);
  });
  it('rejects SGD that sums the batch gradient instead of averaging it', () => {
    expect(edit('math-sgd-2', 'X[idx].T @ r / len(idx)', 'X[idx].T @ r').correct).toBe(false);
  });
  it('rejects shuffling with the global random state', () => {
    expect(
      edit('math-sgd-1', 'order = rng.permutation(n)', 'order = np.random.permutation(n)').correct,
    ).toBe(false);
  });
  it('requires gradient-check tests that catch every planted backward-pass bug', () => {
    const q = byId('math-backprop-3');
    const shapesOnly = [
      'import numpy as np',
      'from tanh_layer import backward',
      '',
      '',
      'def test_shapes():',
      '    X, W, b, G = np.ones((4, 3)), np.ones((3, 2)), np.ones(2), np.ones((4, 2))',
      '    dX, dW, db = backward(X, W, b, G)',
      '    assert dX.shape == X.shape and dW.shape == W.shape and db.shape == b.shape',
      '',
    ].join('\n');
    const result = grade(q, shapesOnly);
    expect(result).toMatchObject({ correct: false, passesCorrect: true });
    expect(result.mutants!.filter((m) => m.caught)).toHaveLength(0);
  });
  it('requires softmax tests that use a batch, not only one vector', () => {
    const q = byId('math-softmax-2');
    const singleVector = [
      'import numpy as np',
      'from activations import softmax',
      '',
      '',
      'def test_adds_up_to_one():',
      '    assert np.isclose(softmax(np.array([1.0, 2.0, 3.0])).sum(), 1.0)',
      '',
      '',
      'def test_large_inputs():',
      '    assert np.allclose(softmax(np.array([1000.0, 1000.0])), [0.5, 0.5])',
      '',
    ].join('\n');
    const result = grade(q, singleVector);
    expect(result.correct).toBe(false);
    expect(result.mutants!.map((m) => m.caught)).toEqual([true, false, false, true]);
  });
  it('shows that Adam tests with gradients of exactly 1 miss the square-root bug', () => {
    const q = byId('math-adam-2');
    // The first step is still lr against each gradient, so the test stays valid.
    const unitGradients = q.solution.replace('np.array([0.5, -4.0])', 'np.array([1.0, -1.0])');
    expect(unitGradients).not.toBe(q.solution);
    const result = grade(q, unitGradients);
    expect(result.correct).toBe(false);
    expect(result.mutants!.find((m) => m.description.includes('square root'))?.caught).toBe(false);
  });
});

describe('math runner feedback', () => {
  it('runs only visible tests without grading', () => {
    const q = byId('math-vectors-1');
    const result = grade(q, q.solution, 'run');
    expect(result.correct).toBeNull();
    expect(result.tests.every((t) => t.visible)).toBe(true);
  });
  it('shows NumPy’s comparison details when an array is wrong', () => {
    const q = byId('math-vectors-2');
    const result = grade(q, q.solution.replace('return A @ coef', 'return 2 * A @ coef'), 'run');
    const failure = result.tests.find((t) => t.outcome === 'failed')!;
    expect(failure.message).toMatch(/Not equal to tolerance|Mismatched elements/);
  });
});
