import { useState } from 'react';
import { ArrowRight, BookOpen, Check, Code2, Copy, Laptop } from 'lucide-react';
import { buildChecklistIds, buildMilestones } from '../data/build-project';
import { pyTopicById } from '../data/python-curriculum';
import { backendLessonById } from '../data/backend-theory';
import type { Progress } from '../lib/types';
import { ProgressBar } from './ui';

function CodeBlock({ code, file }: { code: string; file?: string }) {
  const [copied, setCopied] = useState('');
  return (
    <div className="build-code">
      <div className="build-code-bar">
        <span>{file ?? 'Terminal'}</span>
        <button
          className="text-button"
          aria-label={`Copy ${file ?? 'commands'}`}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code);
              setCopied('Copied');
            } catch {
              setCopied('Select the text to copy');
            }
            setTimeout(() => setCopied(''), 2000);
          }}
        >
          <Copy size={13} /> {copied || 'Copy'}
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
}

export default function BuildProject({
  progress,
  onToggle,
  onPractice,
  onTheory,
}: {
  progress: Progress;
  onToggle: (id: string) => void;
  onPractice: (topic: string) => void;
  onTheory: (lesson: string) => void;
}) {
  const done = new Set(progress.checklist ?? []);
  const firstOpen = buildMilestones.find((m) => m.done.some((d) => !done.has(d.id)))?.id;
  return (
    <div className="build-project">
      <section className="white-card build-intro">
        <span className="stat-icon sage">
          <Laptop size={22} />
        </span>
        <div>
          <span className="eyebrow">ON YOUR OWN MACHINE</span>
          <h2>Build and ship a Tasks API.</h2>
          <p>
            Seven milestones take one project from an empty folder to a tested, containerized API on
            GitHub, using uv, FastAPI, pytest, SQLite, Git and Docker. Every command and file here
            was run end to end. Tick each check when you have done it: ticks are saved with your
            progress and backups, but they are your own record, not mastery evidence.
          </p>
          <div className="topic-mastery">
            <span>
              {done.size} of {buildChecklistIds.length} checks done
            </span>
            <strong>{Math.round((done.size / buildChecklistIds.length) * 100)}%</strong>
          </div>
          <ProgressBar value={(done.size / buildChecklistIds.length) * 100} />
        </div>
      </section>
      {buildMilestones.map((m, index) => {
        const finished = m.done.filter((d) => done.has(d.id)).length;
        return (
          <details className="white-card build-milestone" key={m.id} open={m.id === firstOpen}>
            <summary>
              <span className={`level-number ${finished === m.done.length ? 'complete' : ''}`}>
                {finished === m.done.length ? (
                  <Check size={16} />
                ) : (
                  String(index + 1).padStart(2, '0')
                )}
              </span>
              <span>
                <strong>{m.title}</strong>
                <small>
                  {m.goal} · {finished} of {m.done.length} checks
                </small>
              </span>
            </summary>
            <p className="build-why">{m.why}</p>
            <ol className="build-steps">
              {m.steps.map((step) => (
                <li key={step.text}>
                  <p>{step.text}</p>
                  {step.code && <CodeBlock code={step.code} file={step.file} />}
                </li>
              ))}
            </ol>
            <fieldset className="build-done">
              <legend>Done when</legend>
              {m.done.map((d) => (
                <label key={d.id} className={`check-option ${done.has(d.id) ? 'chosen' : ''}`}>
                  <input type="checkbox" checked={done.has(d.id)} onChange={() => onToggle(d.id)} />
                  <span>{d.text}</span>
                </label>
              ))}
            </fieldset>
            {(m.practice.length > 0 || m.theory.length > 0) && (
              <div className="build-links">
                {m.practice.map((id) => (
                  <button className="small-button" key={id} onClick={() => onPractice(id)}>
                    <Code2 size={14} /> Practise {pyTopicById[id].title}
                  </button>
                ))}
                {m.theory.map((id) => (
                  <button className="text-button" key={id} onClick={() => onTheory(id)}>
                    <BookOpen size={14} /> {backendLessonById[id].title}
                    <ArrowRight size={13} />
                  </button>
                ))}
              </div>
            )}
          </details>
        );
      })}
    </div>
  );
}
