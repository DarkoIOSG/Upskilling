import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  MessagesSquare,
  RotateCcw,
} from 'lucide-react';
import type { InterviewQuestion, TheoryTrackConfig } from '../lib/theory-types';
import type { Progress } from '../lib/types';
import { ProgressBar } from './ui';

// One open question. The learner answers aloud first, then reveals what a
// strong answer covers and a likely follow-up. Nothing here is graded.
export function InterviewCard({
  question,
  context,
  headingId,
}: {
  question: InterviewQuestion;
  context?: string;
  headingId?: string;
}) {
  const [shown, setShown] = useState(false);
  const [followUp, setFollowUp] = useState(false);
  return (
    <div className="interview-card">
      {context && <span className="eyebrow">{context}</span>}
      <h3 id={headingId} tabIndex={-1}>
        {question.question}
      </h3>
      {!shown ? (
        <>
          <p className="interview-hint">
            Answer out loud, as you would in an interview, before you look.
          </p>
          <button className="button secondary" onClick={() => setShown(true)}>
            Show what a strong answer covers
          </button>
        </>
      ) : (
        <div className="interview-answer" role="status">
          <strong>A strong answer covers</strong>
          <ul className="interview-points">
            {question.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <div className="interview-followup">
            <strong>Likely follow-up</strong>
            <p>{question.followUp.question}</p>
            {followUp ? (
              <p className="interview-followup-answer">{question.followUp.answer}</p>
            ) : (
              <button className="text-button" onClick={() => setFollowUp(true)}>
                Show a good answer to the follow-up
                <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function InterviewPrep({
  track,
  progress,
  onRate,
  onLessons,
  onReadLesson,
}: {
  track: TheoryTrackConfig;
  progress: Progress;
  onRate: (id: string, ready: boolean) => void;
  onLessons: () => void;
  onReadLesson: (lessonId: string) => void;
}) {
  const [module, setModule] = useState('All modules');
  const [session, setSession] = useState(0);
  const [index, setIndex] = useState(0);
  const lessonById = useMemo(
    () => Object.fromEntries(track.lessons.map((l) => [l.id, l])),
    [track.lessons],
  );
  const all = useMemo(() => track.lessons.flatMap((l) => l.interview ?? []), [track.lessons]);
  const ready = new Set(progress.interview ?? []);
  const readyCount = all.filter((q) => ready.has(q.id)).length;
  // The order is fixed when a round starts, so rating a question never
  // reshuffles the deck: questions not yet rated ready come first.
  const deck = useMemo(() => {
    const inModule = all.filter(
      (q) => module === 'All modules' || lessonById[q.lessonId].module === module,
    );
    const marked = new Set(progress.interview ?? []);
    return [
      ...inModule.filter((q) => !marked.has(q.id)),
      ...inModule.filter((q) => marked.has(q.id)),
    ];
    // A new round (session) or module rebuilds the order; ratings alone do not,
    // so progress is deliberately left out of the dependencies.
  }, [all, module, session, lessonById]);
  const focusQuestion = () =>
    requestAnimationFrame(() => document.getElementById('interview-question')?.focus());
  const go = (i: number) => {
    setIndex(i);
    focusQuestion();
  };
  const rate = (isReady: boolean) => {
    onRate(deck[index].id, isReady);
    go(index + 1);
  };
  const restart = () => {
    setSession((s) => s + 1);
    go(0);
  };
  const current = deck[index];
  const lesson = current && lessonById[current.lessonId];
  return (
    <div className="page-enter theory-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">PRACTISE SAYING IT OUT LOUD</span>
          <h1>
            Interview <span>prep.</span>
          </h1>
          <p>
            {all.length} open questions from the {track.lessons.length} lessons. Answer each one
            aloud, then compare with what a strong answer covers and try the follow-up.
          </p>
        </div>
        <span className="track-pill">
          <MessagesSquare size={18} /> {readyCount} of {all.length} ready
        </span>
      </div>
      <div className="theory-mode-tabs" role="group" aria-label={`${track.title[0]} sections`}>
        <button aria-pressed={false} onClick={onLessons}>
          <BookOpen size={16} /> Lessons
        </button>
        <button aria-pressed>
          <MessagesSquare size={16} /> Interview prep
        </button>
      </div>
      <div className="path-toolbar theory-toolbar interview-toolbar">
        <label className="theory-module-filter">
          Module
          <select
            aria-label="Filter interview questions by module"
            value={module}
            onChange={(e) => {
              setModule(e.target.value);
              setSession((s) => s + 1);
              setIndex(0);
            }}
          >
            {['All modules', ...track.modules].map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        <p className="metric-note">
          Ratings are your own record. They stay on this device and in backups, and do not change
          lesson mastery.
        </p>
      </div>
      {current ? (
        <section className="white-card theory-question interview-session" aria-live="polite">
          <div className="theory-session-bar">
            <span>
              Question {index + 1} of {deck.length}
              {ready.has(current.id) ? ' · Marked ready' : ''}
            </span>
            <button className="text-button" onClick={() => onReadLesson(lesson.id)}>
              Read the lesson <BookOpen size={14} />
            </button>
          </div>
          <ProgressBar value={(index / deck.length) * 100} />
          <InterviewCard
            key={`${session}-${current.id}`}
            question={current}
            context={`${lesson.module} · ${lesson.title}`}
            headingId="interview-question"
          />
          <div className="interview-rate" role="group" aria-label="Rate your answer">
            <button className="button primary" onClick={() => rate(true)}>
              <Check size={15} /> I could answer this
            </button>
            <button className="button secondary" onClick={() => rate(false)}>
              <RotateCcw size={15} /> Practise again
            </button>
            <button className="text-button" disabled={index === 0} onClick={() => go(index - 1)}>
              <ArrowLeft size={14} /> Previous
            </button>
            <button className="text-button" onClick={() => go(index + 1)}>
              Skip <ArrowRight size={14} />
            </button>
          </div>
        </section>
      ) : (
        <section className="white-card theory-complete" aria-live="polite">
          <CheckCircle2 size={36} />
          <span className="eyebrow">ROUND COMPLETE</span>
          <h2>You went through every question in this set.</h2>
          <p>
            {deck.filter((q) => ready.has(q.id)).length} of {deck.length} are marked ready. A new
            round starts with the ones you want to practise again.
          </p>
          <div className="theory-session-actions">
            <button className="button primary" onClick={restart}>
              Start another round <RotateCcw size={15} />
            </button>
            <button className="button secondary" onClick={onLessons}>
              Back to the lessons
            </button>
          </div>
        </section>
      )}
      <details className="white-card interview-list">
        <summary>All questions in this set · {deck.length}</summary>
        <ol>
          {deck.map((q, i) => (
            <li key={q.id}>
              <button className="text-button" onClick={() => go(i)}>
                {q.question}
              </button>
              <span className={`status ${ready.has(q.id) ? 'mastered' : 'new'}`}>
                {ready.has(q.id) ? 'Ready' : 'Not yet'}
              </span>
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}
