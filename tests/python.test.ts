import { beforeAll, describe, expect, it } from 'vitest';
import { fileURLToPath } from 'node:url';
import { loadPyodide, type PyodideInterface } from 'pyodide';
import harness from '../src/lib/python/harness.py?raw';
import { pyLevels, pyQuestions, pyTopics } from '../src/data/python-curriculum';
import { pyLessons } from '../src/data/python-lessons';
import { buildChecklistIds, buildFiles, buildMilestones } from '../src/data/build-project';
import { backendLessonById } from '../src/data/backend-theory';
import { questions, topics } from '../src/data/curriculum';
import { theoryLessons, theoryQuestions } from '../src/data/theory';
import { PYTHON_PACKAGES, pythonRequest } from '../src/lib/python-request';
import type { PyEvaluation, PyQuestion } from '../src/lib/python-types';

// The real browser runtime, run in Node. In Node, Pyodide downloads wheels for
// its own version from the jsDelivr CDN once and caches them in node_modules.
const cache = fileURLToPath(new URL('../node_modules/.cache/pyodide', import.meta.url));
let python: PyodideInterface;
beforeAll(async () => {
  python = await loadPyodide({ packageCacheDir: cache });
  await python.loadPackage(PYTHON_PACKAGES, { messageCallback: () => {} });
  python.runPython(harness);
}, 180_000);

const grade = (q: PyQuestion, code: string, mode: 'run' | 'check' = 'check'): PyEvaluation =>
  JSON.parse(python.globals.get('run_exercise')(JSON.stringify(pythonRequest(q, code, mode))));
const byId = (id: string) => pyQuestions.find((q) => q.id === id)!;

describe('python curriculum structure', () => {
  it('has four levels of four concepts with three exercises and a lesson each', () => {
    expect(pyTopics).toHaveLength(16);
    expect(pyQuestions).toHaveLength(48);
    for (const level of pyLevels) expect(pyTopics.filter((t) => t.level === level)).toHaveLength(4);
    for (const t of pyTopics) {
      expect(pyQuestions.filter((q) => q.topic === t.id).map((q) => q.id)).toEqual([
        `${t.id}-1`,
        `${t.id}-2`,
        `${t.id}-3`,
      ]);
      const lesson = pyLessons[t.id];
      expect(lesson.checks).toHaveLength(2);
      for (const check of lesson.checks) {
        expect(new Set(check.options).size).toBe(3);
        expect(check.options[check.answer]).toBeTruthy();
      }
      expect(new URL(lesson.reference.url).protocol).toBe('https:');
    }
  });
  it('keeps identities separate from SQL and database theory', () => {
    const topicIds = [...topics, ...theoryLessons, ...pyTopics].map((t) => t.id);
    const questionIds = [...questions, ...theoryQuestions, ...pyQuestions].map((q) => q.id);
    expect(new Set(topicIds).size).toBe(topicIds.length);
    expect(new Set(questionIds).size).toBe(questionIds.length);
  });
  it('gives every exercise a hint, an explanation, and tests or planted bugs', () => {
    for (const q of pyQuestions) {
      expect(q.hint.length).toBeGreaterThan(30);
      expect(q.explanation.length).toBeGreaterThan(60);
      if (q.type === 'code') {
        expect(Object.keys(q.visible).length).toBeGreaterThan(0);
        expect(Object.keys(q.hidden).length).toBeGreaterThan(0);
      } else expect(q.mutants.length).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('real Python grading of every exercise', () => {
  for (const q of pyQuestions) {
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
      const started = grade(q, q.starter);
      expect(started.correct).toBe(false);
    });
  }
});

describe('grading catches realistic mistakes', () => {
  it('rejects printing instead of returning', () => {
    const result = grade(
      byId('py-functions-1'),
      'def greeting(name):\n    print(f"Hello, {name}!")\n',
    );
    expect(result.correct).toBe(false);
  });
  it('rejects a dict comprehension that keeps the last duplicate', () => {
    const result = grade(
      byId('py-collections-2'),
      'def index_by_id(users):\n    return {u["id"]: u for u in users}\n',
    );
    expect(result.correct).toBe(false);
    expect(result.tests.find((t) => t.name === 'test_keeps_first_duplicate')).toMatchObject({
      outcome: 'failed',
      visible: false,
    });
  });
  it('rejects a bare except that hides a TypeError', () => {
    const result = grade(
      byId('py-exceptions-3'),
      'def safe_ratio(done, total):\n    try:\n        return round(done / total, 2)\n    except Exception:\n        return None\n',
    );
    expect(result.correct).toBe(false);
  });
  it('rejects a shared class-level cart', () => {
    const q = byId('py-classes-2');
    const code = q.solution.replace(
      '    def __init__(self) -> None:\n        self.items: dict[str, list[int]] = {}\n',
      '    items: dict[str, list[int]] = {}\n',
    );
    expect(code).not.toBe(q.solution);
    expect(grade(q, code).correct).toBe(false);
  });
  it('requires byte-accurate Content-Length', () => {
    const q = byId('py-http-3');
    const code = q.solution.replace('len(payload)', 'len(payload.decode())');
    expect(grade(q, code).correct).toBe(false);
  });
  it('rejects normalizing after the length check', () => {
    const q = byId('py-validators-1');
    expect(grade(q, q.solution.replace('mode="before"', 'mode="after"')).correct).toBe(false);
  });
  it('rejects 200 with null instead of 404', () => {
    const q = byId('py-api-errors-1');
    expect(grade(q, q.starter).tests.find((t) => t.name === 'test_missing')?.outcome).toBe(
      'failed',
    );
  });
  it('rejects a route that reads the clock directly', () => {
    const q = byId('py-depends-3');
    const code = q.solution.replace(
      'def greeting(now: Annotated[datetime, Depends(get_clock)]):',
      'def greeting():\n    now = datetime.now()',
    );
    expect(code).not.toBe(q.solution);
    expect(grade(q, code).correct).toBe(false);
  });
  it('rejects a Dockerfile that installs after copying the code, or binds localhost', () => {
    const q = byId('py-docker-1');
    const late =
      'FROM python:3.13-slim\nWORKDIR /app\nCOPY . .\nRUN pip install --no-cache-dir -r requirements.txt\nCMD ["uvicorn", "main:app", "--host", "0.0.0.0"]\n';
    expect(grade(q, late).correct).toBe(false);
    expect(grade(q, q.solution.replace('0.0.0.0', '127.0.0.1')).correct).toBe(false);
    expect(
      grade(q, q.solution.replace(/CMD .*/, 'CMD ["fastapi", "run", "main.py", "--port", "8000"]'))
        .correct,
    ).toBe(true);
  });
  it('follows Docker matching: a bare name does not match nested folders', () => {
    const q = byId('py-docker-2');
    expect(grade(q, '.git\n.venv\n.env\n.pytest_cache\n__pycache__\n').correct).toBe(false);
    expect(grade(q, '.git\n.venv\n.env*\n.pytest_cache\n**/__pycache__\n').correct).toBe(false);
    expect(grade(q, '.git\n.venv\n.env\n.pytest_cache\n**/*.pyc\n').correct).toBe(true);
  });
  it('requires tests that catch every planted bug, using the requested tools', () => {
    const q = byId('py-pytest-2');
    const weak =
      'from ages import parse_age\n\ndef test_parse():\n    assert parse_age("42") == 42\n';
    const result = grade(q, weak);
    expect(result.correct).toBe(false);
    expect(result.passesCorrect).toBe(true);
    expect(result.mutants!.filter((m) => m.caught)).toHaveLength(0);
    expect(result.requirements).toEqual([{ message: expect.any(String), met: false }]);
  });
  it('rejects tests that fail on the correct implementation', () => {
    const q = byId('py-pytest-1');
    const result = grade(
      q,
      'from usernames import is_valid_username\n\ndef test_x():\n    assert not is_valid_username("ada")\n',
    );
    expect(result).toMatchObject({ correct: false, passesCorrect: false });
    expect(result.mutants).toBeUndefined();
  });
});

describe('the local build project guide', () => {
  const run = (request: object): PyEvaluation =>
    JSON.parse(python.globals.get('run_exercise')(JSON.stringify(request)));
  const project = (code: string, support: Record<string, string>, tests: string) =>
    run({
      kind: 'code',
      mode: 'check',
      filename: 'main.py',
      code,
      exports: ['app'],
      support,
      visible: { 'tests/test_tasks.py': tests },
      hidden: {},
    });
  it('ships in-memory code whose tests pass, and fail for the deliberate 201 bug', () => {
    const support = { 'models.py': buildFiles.models };
    const passing = project(buildFiles.memoryMain, support, buildFiles.memoryTests);
    expect(passing.correct, JSON.stringify(passing).slice(0, 600)).toBe(true);
    expect(passing.tests).toHaveLength(5);
    const broken = buildFiles.memoryMain.replace('status_code=201', 'status_code=200');
    const failing = project(broken, support, buildFiles.memoryTests);
    expect(failing.tests.filter((t) => t.outcome === 'failed').map((t) => t.message)).toEqual([
      expect.stringContaining('assert 200 == 201'),
    ]);
  });
  it('ships layered SQLite code whose nine tests pass', () => {
    const result = project(
      buildFiles.main,
      {
        'models.py': buildFiles.models,
        'repository.py': buildFiles.repository,
        'settings.py': buildFiles.settings,
        'tests/conftest.py': buildFiles.conftest,
      },
      buildFiles.tests,
    );
    expect(result.correct, JSON.stringify(result).slice(0, 600)).toBe(true);
    expect(result.tests).toHaveLength(9);
  });
  it('uses container files that meet the practice rules', () => {
    expect(grade(byId('py-docker-3'), buildFiles.dockerfile).correct).toBe(true);
    expect(grade(byId('py-docker-1'), buildFiles.dockerfile).correct).toBe(true);
    expect(grade(byId('py-docker-2'), buildFiles.dockerignore).correct).toBe(true);
  });
  it('links every milestone to existing practice and theory', () => {
    for (const m of buildMilestones) {
      for (const id of m.practice) expect(pyTopics.some((t) => t.id === id)).toBe(true);
      for (const id of m.theory) expect(backendLessonById[id], id).toBeTruthy();
    }
    expect(new Set(buildChecklistIds).size).toBe(buildChecklistIds.length);
  });
});

describe('runner feedback', () => {
  it('runs only visible tests without grading', () => {
    const q = byId('py-functions-1');
    const result = grade(q, q.solution, 'run');
    expect(result.correct).toBeNull();
    expect(result.tests.every((t) => t.visible)).toBe(true);
  });
  it('explains syntax errors and missing names in the learner file', () => {
    const q = byId('py-functions-1');
    expect(grade(q, 'def greeting(name):\nreturn name\n').error).toMatch(
      /IndentationError|SyntaxError/,
    );
    expect(grade(q, 'def hello(name):\n    return name\n').error).toContain(
      'needs to define greeting',
    );
    expect(grade(q, 'import missing_module\n').error).toContain('ModuleNotFoundError');
  });
  it('captures printed output and readable assertion messages', () => {
    const q = byId('py-functions-1');
    const result = grade(q, 'print("loading")\ndef greeting(name):\n    return "Hi"\n', 'run');
    expect(result.stdout).toBe('loading');
    expect(result.tests[0].message).toContain("assert 'Hi' == 'Hello, Ada!'");
    expect(result.tests[0].message).not.toContain('object at 0x');
  });
  it('keeps runs isolated from each other', () => {
    const q = byId('py-bodies-1');
    expect(grade(q, q.solution).correct).toBe(true);
    expect(grade(q, q.solution).correct).toBe(true);
    expect(grade(byId('py-routes-1'), byId('py-routes-1').solution).correct).toBe(true);
  });
});
