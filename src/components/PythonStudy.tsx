import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bug,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Code2,
  FileCode2,
  FlaskConical,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { pythonCodeTrack } from '../data/code-tracks';
import { nextPyQuestion } from '../lib/python-progress';
import { runPython, startPython, subscribeEngine, type EngineStatus } from '../lib/python-runner';
import type { CodeTrack, PyEvaluation, PyQuestion, PyTestResult } from '../lib/python-types';
import type { Attempt, Progress } from '../lib/types';
import { ProgressBar } from './ui';
import Lesson from './Lesson';

export function useEngineStatus(): EngineStatus {
  const [status, setStatus] = useState<EngineStatus>('idle');
  useEffect(() => subscribeEngine(setStatus), []);
  return status;
}

export function EngineNote({
  status,
  onRetry,
  copy = pythonCodeTrack.copy,
}: {
  status: EngineStatus;
  onRetry?: () => void;
  copy?: Pick<CodeTrack['copy'], 'loading' | 'ready'>;
}) {
  return (
    <p className={`engine-note engine-${status}`} role="status">
      <span className="engine-dot" />
      {status === 'ready'
        ? copy.ready
        : status === 'loading'
          ? copy.loading
          : status === 'failed'
            ? 'Python could not start. Check your connection.'
            : 'Python starts when you open practice.'}
      {status === 'failed' && onRetry && (
        <button className="text-button" onClick={onRetry}>
          Try again
        </button>
      )}
    </p>
  );
}

function CodeEditor({
  value,
  filename,
  disabled,
  onChange,
  onRun,
  onReset,
}: {
  value: string;
  filename: string;
  disabled: boolean;
  onChange: (value: string) => void;
  onRun: () => void;
  onReset: () => void;
}) {
  const python = filename.endsWith('.py');
  const insert = (el: HTMLTextAreaElement, text: string) => {
    const start = el.selectionStart;
    onChange(value.slice(0, start) + text + value.slice(el.selectionEnd));
    requestAnimationFrame(() => {
      el.selectionStart = el.selectionEnd = start + text.length;
    });
  };
  return (
    <div className="editor-card">
      <div className="editor-toolbar">
        <span>
          <span className="editor-dot" /> {filename}
        </span>
        <span>
          {python ? 'Python 3.14' : 'Checked by rules'} <span className="editor-divider">|</span> In
          your browser
        </span>
      </div>
      <div className="editor-body">
        <div className="line-numbers" aria-hidden="true">
          {value.split('\n').map((_, i) => (
            <span key={i}>{i + 1}</span>
          ))}
        </div>
        <textarea
          aria-label={`Code editor for ${filename}`}
          // Grow with the code so line numbers stay aligned with each line.
          style={{ height: `${Math.max(200, value.split('\n').length * 21 + 24)}px` }}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            const el = e.currentTarget;
            if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
              e.preventDefault();
              onRun();
            } else if (e.key === 'Tab' && !e.shiftKey) {
              e.preventDefault();
              insert(el, '    ');
            } else if (e.key === 'Enter' && !e.shiftKey && !e.altKey) {
              // Keep the current indentation, and indent after a colon in Python.
              const line = value.slice(
                value.lastIndexOf('\n', el.selectionStart - 1) + 1,
                el.selectionStart,
              );
              const indent =
                line.match(/^[ \t]*/)![0] + (python && /:\s*$/.test(line) ? '    ' : '');
              e.preventDefault();
              insert(el, '\n' + indent);
            }
          }}
        />
      </div>
      <div className="editor-bottom">
        <button className="text-button" disabled={disabled} onClick={onReset}>
          <RotateCcw size={13} />
          Reset code
        </button>
        <span>Ctrl / ⌘ + Enter to run tests</span>
      </div>
    </div>
  );
}

function TestRow({ test }: { test: PyTestResult }) {
  const passed = test.outcome === 'passed';
  return (
    <li className={`py-test ${passed ? 'passed' : 'failed'}`}>
      <span className="py-test-icon">{passed ? <Check size={14} /> : <XCircle size={14} />}</span>
      <div>
        <strong>{test.doc || test.name}</strong>
        <small>
          {test.visible ? 'Example test' : 'Extra check'} · {test.name}
          {test.outcome === 'error' ? ' · error during setup' : ''}
        </small>
        {!passed && test.message && <pre>{test.message}</pre>}
      </div>
    </li>
  );
}

function PyResults({ result, question }: { result: PyEvaluation; question: PyQuestion }) {
  const passed = result.tests.filter((t) => t.outcome === 'passed').length;
  return (
    <section className="result-panel py-results" aria-label="Test results">
      <div className="result-heading">
        <div className="result-tabs">
          <span className="selected">
            {question.type === 'tests' ? 'Your tests on the real code' : 'Test results'}
          </span>
        </div>
        {!!result.tests.length && (
          <span>
            {passed} of {result.tests.length} passed
          </span>
        )}
      </div>
      {result.error && (
        <pre className="query-error py-error" role="alert">
          {result.error}
        </pre>
      )}
      {!!result.tests.length && (
        <ul className="py-tests">
          {result.tests.map((t) => (
            <TestRow key={`${t.file}-${t.name}`} test={t} />
          ))}
        </ul>
      )}
      {result.stdout && (
        <div className="py-output">
          <strong>Printed output</strong>
          <pre>{result.stdout}</pre>
        </div>
      )}
      {result.requirements?.some((r) => !r.met) && (
        <ul className="py-requirements">
          {result.requirements.map((r) => (
            <li key={r.message} className={r.met ? 'met' : ''}>
              {r.met ? <Check size={14} /> : <CircleHelp size={14} />} {r.message}
            </li>
          ))}
        </ul>
      )}
      {result.mutants && (
        <div className="py-mutants">
          <strong>
            <Bug size={15} /> Planted bugs caught: {result.mutants.filter((m) => m.caught).length}{' '}
            of {result.mutants.length}
          </strong>
          <ul>
            {result.mutants.map((m) => (
              <li key={m.description} className={m.caught ? 'caught' : 'missed'}>
                {m.caught ? <Check size={14} /> : <XCircle size={14} />}
                <span>
                  A version that {m.description}{' '}
                  {m.caught ? 'fails your tests.' : 'still passes your tests.'}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function feedbackMessage(q: PyQuestion, e: PyEvaluation): string {
  if (e.correct) return q.explanation;
  if (e.timedOut || (e.error && !e.tests.length)) return e.error ?? '';
  if (q.type === 'tests') {
    if (!e.passesCorrect)
      return 'A test fails on the real, correct code, so it expects the wrong thing. Fix that test first.';
    if (e.requirements?.some((r) => !r.met))
      return 'Your tests also need to use the pytest feature this exercise practises.';
    return 'Your tests pass on the real code but miss a planted bug. Add a case that would fail for it.';
  }
  const failed = e.tests.filter((t) => t.outcome !== 'passed');
  if (failed.length && failed.every((t) => !t.visible))
    return 'Your code passes the examples, but not every extra check. Read which case failed below.';
  return 'Some tests fail. Compare the expected and actual values below, fix the code, and check again.';
}

interface Props {
  progress: Progress;
  // The code track to practise; Python unless the math track is chosen.
  track?: CodeTrack;
  focus?: string;
  onRecord: (a: Attempt) => void;
  onExit: () => void;
  onRestart: () => void;
}

export default function PythonStudy({
  progress,
  track = pythonCodeTrack,
  focus,
  onRecord,
  onExit,
  onRestart,
}: Props) {
  const packages = track.questions[0]?.packages ?? [];
  const [question, setQuestion] = useState(() =>
    nextPyQuestion(progress, [], focus, Date.now(), track),
  );
  const [code, setCode] = useState(question.starter);
  const [hint, setHint] = useState(false),
    [notes, setNotes] = useState(false),
    [solution, setSolution] = useState(false);
  const [assisted, setAssisted] = useState(false);
  const [evaluation, setEvaluation] = useState<PyEvaluation | null>(null);
  const [runResult, setRunResult] = useState<PyEvaluation | null>(null);
  const [busy, setBusy] = useState<'run' | 'check' | null>(null);
  const [sideFile, setSideFile] = useState(0);
  const [completed, setCompleted] = useState<{ id: string; independent: boolean }[]>([]);
  const [finished, setFinished] = useState(false);
  const engine = useEngineStatus();
  const busyRef = useRef(false);
  const goal = focus ? track.questions.filter((q) => q.topic === focus).length : 5;
  const topic = track.topics.find((t) => t.id === question.topic)!;
  useEffect(() => {
    // A session keeps one track, so its packages never change while mounted.
    void startPython(packages).catch(() => {});
  }, []);
  const solved = !!evaluation?.correct;
  const submit = async (mode: 'run' | 'check') => {
    if (busyRef.current || solved) return;
    busyRef.current = true;
    setBusy(mode);
    const value = await runPython(question, code, mode);
    if (mode === 'check' && !value.engineError) {
      setEvaluation(value);
      setRunResult(null);
      onRecord({
        questionId: question.id,
        topicId: question.topic,
        correct: !!value.correct,
        assisted,
        at: Date.now(),
      });
      if (!value.correct) {
        setAssisted(true);
        setNotes(true);
      }
    } else setRunResult(value);
    busyRef.current = false;
    setBusy(null);
  };
  const next = () => {
    const done = [...completed, { id: question.id, independent: solved && !assisted }];
    setCompleted(done);
    if (done.length >= goal) {
      setFinished(true);
      return;
    }
    const q = nextPyQuestion(
      progress,
      done.map((x) => x.id),
      focus,
      Date.now(),
      track,
    );
    setQuestion(q);
    setCode(q.starter);
    setHint(false);
    setNotes(false);
    setSolution(false);
    setAssisted(false);
    setEvaluation(null);
    setRunResult(null);
    setSideFile(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  if (finished) {
    const independent = completed.filter((x) => x.independent).length;
    const review = completed.length - independent;
    return (
      <div className="session-complete page-enter">
        <span className="complete-icon">
          <CheckCircle2 size={38} />
        </span>
        <span className="eyebrow">ANOTHER STEP FORWARD</span>
        <h1>That’s working code.</h1>
        <p>
          Every passing test is proof you can build on. Every failing one showed you where to look.
        </p>
        <div className="complete-stats">
          <div>
            <strong>{completed.length}</strong>
            <span>Exercises practiced</span>
          </div>
          <div>
            <strong>{independent}</strong>
            <span>Solved independently</span>
          </div>
          <div>
            <strong>{review}</strong>
            <span>Ready for another look</span>
          </div>
        </div>
        <div className="session-note">
          <Sparkles size={20} />
          <p>
            {review
              ? 'The concepts you found tricky come back first next time, with a different exercise.'
              : 'Great work. Your next session builds on this and makes room for spaced review.'}
          </p>
        </div>
        <button className="button primary" onClick={onRestart}>
          Keep practising
          <ArrowRight size={17} />
        </button>
        <button className="text-button" onClick={onExit}>
          {track.copy.back}
        </button>
      </div>
    );
  }
  const result = runResult ?? evaluation;
  const sideFiles: [string, string][] =
    question.type === 'tests'
      ? [...Object.entries(question.implementation), ...Object.entries(question.support ?? {})]
      : [...Object.entries(question.visible), ...Object.entries(question.support ?? {})];
  const [sideName, sideCode] = sideFiles[Math.min(sideFile, sideFiles.length - 1)];
  const filename = question.type === 'tests' ? 'test_solution.py' : question.filename;
  return (
    <div className="study page-enter python-study">
      <div className="study-topbar">
        <button className="text-button" onClick={onExit}>
          <ArrowLeft size={17} />
          Leave session
        </button>
        <span className="session-counter">
          Exercise <strong>{completed.length + 1}</strong> of {goal}
        </span>
        <span className="adaptive-badge">
          <Sparkles size={14} />
          Adaptive practice
        </span>
      </div>
      <ProgressBar value={(completed.length / goal) * 100} />
      <div className="study-layout">
        <div className="exercise-column">
          <div className="exercise-heading">
            <span className="eyebrow">
              {topic.level} <ChevronRight size={12} /> {topic.title}
            </span>
            <span className="exercise-type">
              {question.type === 'tests' ? <FlaskConical size={13} /> : <Code2 size={13} />}{' '}
              {question.type === 'tests'
                ? 'Write the tests'
                : question.type === 'code' && question.ruleChecked
                  ? 'Write the file'
                  : 'Write the code'}
            </span>
            <h1>{question.title}</h1>
            <p>{question.prompt}</p>
          </div>
          <CodeEditor
            value={code}
            filename={filename}
            disabled={solved}
            onChange={(value) => {
              setCode(value);
              setRunResult(null);
            }}
            onRun={() => void submit('run')}
            onReset={() => {
              setCode(question.starter);
              setRunResult(null);
            }}
          />
          <div className="exercise-actions">
            <button
              className="text-button hint-button"
              onClick={() => {
                setHint(true);
                setAssisted(true);
              }}
              disabled={solved}
            >
              <Lightbulb size={17} />I need a hint
            </button>
            <div>
              <button
                className="button secondary"
                disabled={!!busy || !code.trim() || solved}
                onClick={() => void submit('run')}
              >
                <Play size={15} />
                {busy === 'run' ? 'Running…' : 'Run tests'}
              </button>
              <button
                className="button primary"
                disabled={!!busy || !code.trim() || solved}
                onClick={() => void submit('check')}
              >
                {busy === 'check' ? 'Checking…' : solved ? 'Correct!' : 'Check answer'}
                {solved ? <Check size={16} /> : <ArrowRight size={16} />}
              </button>
            </div>
          </div>
          {busy && engine === 'loading' && <EngineNote status={engine} copy={track.copy} />}
          {hint && (
            <div className="hint-panel">
              <Lightbulb size={18} />
              <div>
                <strong>A little nudge</strong>
                <p>{question.hint}</p>
                <small>This attempt counts as guided practice.</small>
              </div>
            </div>
          )}
          {evaluation && (
            <div className={`feedback ${evaluation.correct ? 'success' : 'retry'}`} role="status">
              <span>{evaluation.correct ? <CheckCircle2 size={22} /> : <XCircle size={22} />}</span>
              <div>
                <h3>
                  {evaluation.correct
                    ? assisted
                      ? 'Nice work. Now you know the way.'
                      : 'You’ve got it.'
                    : 'Let’s work through this.'}
                </h3>
                <p>{feedbackMessage(question, evaluation)}</p>
                {evaluation.correct && (
                  <small>
                    {assisted
                      ? 'Guided success. Solve a fresh attempt without help to build mastery.'
                      : 'Independent success. This counts toward concept mastery.'}
                  </small>
                )}
              </div>
            </div>
          )}
          {result && <PyResults result={result} question={question} />}
          <div className="concept-help">
            <button
              className="concept-help-toggle"
              aria-expanded={notes}
              onClick={() => {
                if (!notes && !solved) setAssisted(true);
                setNotes(!notes);
              }}
            >
              <span>
                <BookOpen size={17} />
                Understand the concept
              </span>
              <ChevronDown size={17} className={notes ? 'rotate' : ''} />
            </button>
            {notes && (
              <div className="inline-lesson">
                <Lesson topic={topic} content={track.lessons[topic.id]} />
                {evaluation && !evaluation.correct && (
                  <>
                    <button
                      className="text-button"
                      onClick={() => {
                        setSolution(!solution);
                        setAssisted(true);
                      }}
                    >
                      {solution ? 'Hide solution' : 'Walk me through the solution'}
                      <ChevronDown size={14} />
                    </button>
                    {solution && (
                      <div className="solution">
                        <p>{question.explanation}</p>
                        <pre>
                          <code>{question.solution}</code>
                        </pre>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
          {evaluation && (
            <div className="next-question">
              <span>
                {evaluation.correct
                  ? 'Ready for another step?'
                  : 'You can fix it above, or revisit this idea with another exercise.'}
              </span>
              <button className="button primary" onClick={next}>
                {completed.length === goal - 1
                  ? 'Finish session'
                  : evaluation.correct
                    ? 'Next exercise'
                    : 'Practice a related exercise'}
                <ArrowRight size={16} />
              </button>
            </div>
          )}
        </div>
        <aside className="data-column">
          <section className="data-card py-side">
            <div className="card-heading">
              <h3>
                <FileCode2 size={17} />
                {question.type === 'tests' ? 'Code under test' : 'Tests that check your code'}
              </h3>
              <span className="status practicing">pytest</span>
            </div>
            <p>
              {question.type === 'tests'
                ? `Your tests must pass on this code and fail on ${question.mutants.length} hidden versions with planted bugs.`
                : question.ruleChecked
                  ? 'The browser cannot build images, so these tests check your file against Docker’s rules. Build one for real in the project tab.'
                  : 'Run tests uses these examples. Check answer also runs extra checks for edge cases.'}
            </p>
            {sideFiles.length > 1 && (
              <div className="filter-tabs data-tabs py-file-tabs">
                {sideFiles.map(([name], i) => (
                  <button
                    key={name}
                    className={i === sideFile ? 'selected' : ''}
                    onClick={() => setSideFile(i)}
                  >
                    {name}
                  </button>
                ))}
              </div>
            )}
            <pre className="py-file" aria-label={`${sideName} (read only)`} tabIndex={0}>
              <code>{sideCode}</code>
            </pre>
          </section>
          <EngineNote
            status={engine}
            copy={track.copy}
            onRetry={() => void startPython(packages).catch(() => {})}
          />
          <div className="practice-note">
            <Sparkles size={18} />
            <p>
              {track.copy.sideNote[0]}
              <br />
              {track.copy.sideNote[1]}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
