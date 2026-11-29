import {
  BarChart3,
  Bot,
  BrainCircuit,
  CheckCircle2,
  Clock3,
  Code2,
  Dices,
  ThumbsUp,
  Flame,
  Sigma,
  Sparkles,
} from 'lucide-react';
import { topics, topicById, questionById } from '../data/curriculum';
import { dueTopics, localDay, mastery, streak, topicProgress } from '../lib/progress';
import type { Progress as ProgressData } from '../lib/types';
import { ProgressBar, SectionTitle, Status } from './ui';
import { theoryLessons } from '../data/theory';
import {
  allTheoryLessonById,
  allTheoryQuestionById,
  backendTrack,
  dlTrack,
  llmTrack,
  rlTrack,
  rlhfTrack,
  mathTrack,
} from '../data/theory-tracks';
import { codeQuestionById, codeTopicById, mathCodeTrack } from '../data/code-tracks';
import { pyTopics } from '../data/python-curriculum';
import { buildChecklistIds } from '../data/build-project';
import { theoryDue, theoryMastery } from '../lib/theory-progress';
import { pyDue, pyMastery } from '../lib/python-progress';
export default function Progress({
  progress,
  start,
  startPython,
  startMath,
  navigate,
}: {
  progress: ProgressData;
  start: (focus?: string) => void;
  startPython: (focus?: string) => void;
  startMath: (focus?: string) => void;
  navigate: (page: string) => void;
}) {
  const backendLessons = backendTrack.lessons;
  const mathTopics = mathCodeTrack.topics;
  const mathMastered = mathTopics.filter((t) => pyMastery(progress, t.id) === 100).length;
  const mathTheoryMastered = mathTrack.lessons.filter(
    (l) => theoryMastery(progress, l.id) === 100,
  ).length;
  const dlInterview = dlTrack.lessons.flatMap((l) => l.interview ?? []);
  const dlReady = dlInterview.filter((q) => (progress.interview ?? []).includes(q.id)).length;
  const llmInterview = llmTrack.lessons.flatMap((l) => l.interview ?? []);
  const llmReady = llmInterview.filter((q) => (progress.interview ?? []).includes(q.id)).length;
  const rlInterview = rlTrack.lessons.flatMap((l) => l.interview ?? []);
  const rlReady = rlInterview.filter((q) => (progress.interview ?? []).includes(q.id)).length;
  const rlhfInterview = rlhfTrack.lessons.flatMap((l) => l.interview ?? []);
  const rlhfReady = rlhfInterview.filter((q) => (progress.interview ?? []).includes(q.id)).length;
  const pyMastered = pyTopics.filter((t) => pyMastery(progress, t.id) === 100).length;
  const independent = progress.attempts.filter((a) => a.correct && !a.assisted).length;
  const accuracy = progress.attempts.length
    ? Math.round((independent / progress.attempts.length) * 100)
    : 0;
  const due = dueTopics(progress);
  const days = Array.from({ length: 28 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 27 + i);
    return d;
  });
  const mastered = topics.filter((t) => mastery(progress, t.id) === 100).length;
  return (
    <div className="page-enter">
      <div className="page-heading">
        <div>
          <span className="eyebrow">EVIDENCE OF YOUR EFFORT</span>
          <h1>
            Look how <span>you’re growing.</span>
          </h1>
          <p>Real progress is understanding a little more than you did before.</p>
        </div>
      </div>
      <div className="stat-grid progress-stats">
        <div className="stat-card">
          <span className="stat-icon sage">
            <CheckCircle2 size={21} />
          </span>
          <div>
            <strong>
              {mastered}
              <small> / {topics.length}</small>
            </strong>
            <span>SQL concepts mastered</span>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon lavender">
            <BarChart3 size={21} />
          </span>
          <div>
            <strong>{accuracy}%</strong>
            <span>Independent success rate</span>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon peach">
            <Flame size={21} />
          </span>
          <div>
            <strong>
              {streak(progress)} <small>days</small>
            </strong>
            <span>Current streak</span>
          </div>
        </div>
      </div>
      <section className="theory-dashboard white-card">
        <span className="stat-icon lavender">
          <BarChart3 size={22} />
        </span>
        <div>
          <h2>Database theory progress</h2>
          <p>
            {theoryLessons.filter((l) => theoryMastery(progress, l.id) === 100).length} of{' '}
            {theoryLessons.length} lessons mastered · {theoryDue(progress).length} to revisit. Both
            tracks count toward your daily goal and activity history.
          </p>
        </div>
        <button className="button secondary" onClick={() => navigate('theory')}>
          Open theory progress
        </button>
      </section>
      <section className="theory-dashboard white-card">
        <span className="stat-icon sage">
          <Code2 size={22} />
        </span>
        <div>
          <h2>Python and backend progress</h2>
          <p>
            {pyMastered} of {pyTopics.length} Python concepts mastered · {pyDue(progress).length} to
            revisit · {backendLessons.filter((l) => theoryMastery(progress, l.id) === 100).length}{' '}
            of {backendLessons.length} backend theory lessons mastered ·{' '}
            {(progress.checklist ?? []).length} of {buildChecklistIds.length} build project checks
            ticked.
          </p>
        </div>
        <button className="button secondary" onClick={() => navigate('python')}>
          Open the Python path
        </button>
      </section>
      <section className="theory-dashboard white-card">
        <span className="stat-icon peach">
          <Sigma size={22} />
        </span>
        <div>
          <h2>Math for ML progress</h2>
          <p>
            {mathMastered} of {mathTopics.length} math concepts mastered ·{' '}
            {pyDue(progress, Date.now(), mathTopics).length} to revisit · {mathTheoryMastered} of{' '}
            {mathTrack.lessons.length} math theory lessons mastered ·{' '}
            {theoryDue(progress, Date.now(), mathTrack.lessons).length} theory lessons to revisit.
          </p>
        </div>
        <button className="button secondary" onClick={() => navigate('math')}>
          Open the math path
        </button>
      </section>
      <section className="theory-dashboard white-card">
        <span className="stat-icon dl-icon">
          <BrainCircuit size={22} />
        </span>
        <div>
          <h2>Deep learning progress</h2>
          <p>
            {dlTrack.lessons.filter((l) => theoryMastery(progress, l.id) === 100).length} of{' '}
            {dlTrack.lessons.length} lessons mastered ·{' '}
            {theoryDue(progress, Date.now(), dlTrack.lessons).length} to revisit · {dlReady} of{' '}
            {dlInterview.length} interview questions you rated ready.
          </p>
        </div>
        <button className="button secondary" onClick={() => navigate('dl-interview')}>
          Open interview prep
        </button>
      </section>
      <section className="theory-dashboard white-card">
        <span className="stat-icon llm-icon">
          <Bot size={22} />
        </span>
        <div>
          <h2>LLM progress</h2>
          <p>
            {llmTrack.lessons.filter((l) => theoryMastery(progress, l.id) === 100).length} of{' '}
            {llmTrack.lessons.length} lessons mastered ·{' '}
            {theoryDue(progress, Date.now(), llmTrack.lessons).length} to revisit · {llmReady} of{' '}
            {llmInterview.length} interview questions you rated ready.
          </p>
        </div>
        <button className="button secondary" onClick={() => navigate('llm-interview')}>
          Open LLM interview prep
        </button>
      </section>
      <section className="theory-dashboard white-card">
        <span className="stat-icon rl-icon">
          <Dices size={22} />
        </span>
        <div>
          <h2>Reinforcement learning progress</h2>
          <p>
            {rlTrack.lessons.filter((l) => theoryMastery(progress, l.id) === 100).length} of{' '}
            {rlTrack.lessons.length} lessons mastered ·{' '}
            {theoryDue(progress, Date.now(), rlTrack.lessons).length} to revisit · {rlReady} of{' '}
            {rlInterview.length} interview questions you rated ready.
          </p>
        </div>
        <button className="button secondary" onClick={() => navigate('rl-interview')}>
          Open RL interview prep
        </button>
      </section>
      <section className="theory-dashboard white-card">
        <span className="stat-icon rlhf-icon">
          <ThumbsUp size={22} />
        </span>
        <div>
          <h2>RLHF progress</h2>
          <p>
            {rlhfTrack.lessons.filter((l) => theoryMastery(progress, l.id) === 100).length} of{' '}
            {rlhfTrack.lessons.length} lessons mastered ·{' '}
            {theoryDue(progress, Date.now(), rlhfTrack.lessons).length} to revisit · {rlhfReady} of{' '}
            {rlhfInterview.length} interview questions you rated ready.
          </p>
        </div>
        <button className="button secondary" onClick={() => navigate('rlhf-interview')}>
          Open RLHF interview prep
        </button>
      </section>
      <div className="progress-layout">
        <section className="white-card activity-card">
          <SectionTitle title="Showing up matters" />
          <p>Your last 28 days of practice. Every attempt counts.</p>
          <div className="activity-grid">
            {days.map((d) => {
              const n = progress.attempts.filter(
                (a) => localDay(a.at) === localDay(d.getTime()),
              ).length;
              return (
                <div
                  key={d.getTime()}
                  className={`activity-cell intensity-${Math.min(3, n)}`}
                  title={`${d.toLocaleDateString()}: ${n} attempts`}
                >
                  <span>{d.getDate()}</span>
                </div>
              );
            })}
          </div>
          <div className="activity-legend">
            <span>Less</span>
            {[0, 1, 2, 3].map((n) => (
              <i key={n} className={`intensity-${n}`} />
            ))}
            <span>More</span>
          </div>
        </section>
        <section className="white-card review-card">
          <span className="stat-icon sage">
            <Clock3 size={22} />
          </span>
          <h2>{due.length ? `${due.length} concepts to revisit` : 'Room for your next step'}</h2>
          <p>
            {due.length
              ? 'Spaced review helps the ideas stick. Your next session prioritizes the concepts that need attention.'
              : 'Keep practicing. Concepts return when they need a refresh, so understanding lasts.'}
          </p>
          <button className="button primary" onClick={() => start(due[0])}>
            {due.length ? 'Start a review' : 'Start practicing'}
          </button>
        </section>
      </div>
      <SectionTitle eyebrow="KNOW WHAT YOU KNOW" title="Your concept map" />
      <div className="concept-map">
        {topics.map((t) => {
          const p = topicProgress(progress, t.id);
          return (
            <button className="concept-map-row" key={t.id} onClick={() => start(t.id)}>
              <div>
                <strong>{t.title}</strong>
                <span>
                  {t.level}
                  {p.needsReview ? ' · Review recommended' : ''}
                </span>
              </div>
              <ProgressBar value={mastery(progress, t.id)} />
              <Status value={mastery(progress, t.id)} />
            </button>
          );
        })}
      </div>
      <SectionTitle eyebrow="PYTHON AND BACKEND" title="Your Python concept map" />
      <div className="concept-map">
        {pyTopics.map((t) => {
          const p = topicProgress(progress, t.id);
          return (
            <button className="concept-map-row" key={t.id} onClick={() => startPython(t.id)}>
              <div>
                <strong>{t.title}</strong>
                <span>
                  {t.level}
                  {p.needsReview ? ' · Review recommended' : ''}
                </span>
              </div>
              <ProgressBar value={pyMastery(progress, t.id)} />
              <Status value={pyMastery(progress, t.id)} />
            </button>
          );
        })}
      </div>
      <SectionTitle eyebrow="MATH FOR MACHINE LEARNING" title="Your math concept map" />
      <div className="concept-map">
        {mathTopics.map((t) => {
          const p = topicProgress(progress, t.id);
          return (
            <button className="concept-map-row" key={t.id} onClick={() => startMath(t.id)}>
              <div>
                <strong>{t.title}</strong>
                <span>
                  {t.level}
                  {p.needsReview ? ' · Review recommended' : ''}
                </span>
              </div>
              <ProgressBar value={pyMastery(progress, t.id)} />
              <Status value={pyMastery(progress, t.id)} />
            </button>
          );
        })}
      </div>
      <SectionTitle title="Recent practice" />
      {progress.attempts.length ? (
        <div className="history-list">
          {[...progress.attempts]
            .reverse()
            .slice(0, 12)
            .map((a, i) => (
              <div className="history-row" key={`${a.at}-${i}`}>
                <span className={`history-dot ${a.correct && !a.assisted ? 'success' : ''}`}>
                  {a.correct && !a.assisted ? <CheckCircle2 size={17} /> : <Sparkles size={17} />}
                </span>
                <div>
                  <strong>
                    {questionById[a.questionId]?.title ??
                      codeQuestionById[a.questionId]?.title ??
                      allTheoryQuestionById[a.questionId]?.prompt}
                  </strong>
                  <span>
                    {topicById[a.topicId]?.title ??
                      codeTopicById[a.topicId]?.title ??
                      allTheoryLessonById[a.topicId]?.title}{' '}
                    ·{' '}
                    {a.correct
                      ? a.assisted
                        ? 'Guided success'
                        : 'Independent success'
                      : 'Learning opportunity'}
                  </span>
                </div>
                <time>
                  {new Date(a.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                </time>
              </div>
            ))}
        </div>
      ) : (
        <div className="empty-state compact">
          <BarChart3 size={28} />
          <h3>Your story starts with one question.</h3>
          <p>Complete a practice question to see your progress here.</p>
        </div>
      )}
      <p className="metric-note">
        Mastery means solving all three questions in a concept without help. Build project checks
        and interview ratings are your own record and do not count as mastery. This is a practice
        signal, not a guarantee of interview readiness.
      </p>
    </div>
  );
}
