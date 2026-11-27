import { useState } from 'react';
import { ArrowRight, BookOpen, Code2, Hammer, Search } from 'lucide-react';
import { pyLevelIntro, pyLevels, pyQuestions, pyTopics } from '../data/python-curriculum';
import { pyLessons } from '../data/python-lessons';
import { pyDue, pyMastery } from '../lib/python-progress';
import { topicProgress } from '../lib/progress';
import { PYODIDE_VERSION, PYTHON_VERSION } from '../lib/python-request';
import type { PyTopic } from '../lib/python-types';
import type { Progress } from '../lib/types';
import BuildProject from './BuildProject';
import Lesson from './Lesson';
import { Modal, ProgressBar, Status } from './ui';

export default function PythonPath({
  progress,
  tab,
  onTab,
  start,
  onToggle,
  onTheory,
}: {
  progress: Progress;
  tab: 'concepts' | 'build';
  onTab: (tab: 'concepts' | 'build') => void;
  start: (focus?: string) => void;
  onToggle: (id: string) => void;
  onTheory: (lesson?: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [lesson, setLesson] = useState<PyTopic | null>(null);
  const due = pyDue(progress);
  const mastered = pyTopics.filter((t) => pyMastery(progress, t.id) === 100).length;
  const filtered = pyTopics.filter((t) =>
    `${t.title} ${t.description} ${t.level}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <div className="page-enter">
      <div className="page-heading">
        <div>
          <span className="eyebrow">BUILD IT, BREAK IT, TEST IT, SHIP IT</span>
          <h1>
            Python & <span>backend.</span>
          </h1>
          <p>
            Write real Python, FastAPI and pytest in your browser, checked by real tests. Then build
            and ship a project on your own machine.
          </p>
        </div>
        <div className="track-pill">
          <Code2 size={18} /> Python track · {pyQuestions.length} exercises
        </div>
      </div>
      <div className="theory-mode-tabs" role="group" aria-label="Python sections">
        <button aria-pressed={tab === 'concepts'} onClick={() => onTab('concepts')}>
          <Code2 size={16} /> Concepts & practice
        </button>
        <button aria-pressed={tab === 'build'} onClick={() => onTab('build')}>
          <Hammer size={16} /> Build project
        </button>
        <button aria-pressed={false} onClick={() => onTheory()}>
          <BookOpen size={16} /> Backend theory
        </button>
      </div>
      {tab === 'build' ? (
        <BuildProject
          progress={progress}
          onToggle={onToggle}
          onPractice={(id) => start(id)}
          onTheory={(id) => onTheory(id)}
        />
      ) : (
        <>
          <section className="theory-start white-card">
            <div>
              <span className="eyebrow">REAL CODE, REAL TESTS</span>
              <h2>
                {due.length
                  ? `${due.length} concepts ready to revisit`
                  : 'Write code that proves itself.'}
              </h2>
              <p>
                {mastered} of {pyTopics.length} concepts mastered · Python {PYTHON_VERSION} runs in
                your browser through Pyodide {PYODIDE_VERSION}, with FastAPI, Pydantic and pytest.
                The first start downloads it once; after that it also works offline.
              </p>
            </div>
            <button className="button primary" onClick={() => start(due[0])}>
              {due.length ? 'Review Python' : 'Start Python practice'}
              <ArrowRight size={16} />
            </button>
          </section>
          <div className="path-toolbar">
            <label className="search-input">
              <Search size={17} />
              <input
                aria-label="Search Python concepts"
                placeholder="Find exceptions, Pydantic, fixtures…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
          </div>
          {pyLevels.map((level, index) => {
            const rows = filtered.filter((t) => t.level === level);
            return (
              rows.length > 0 && (
                <section key={level} className="path-section">
                  <div className="path-level-heading">
                    <span className="level-number">0{index + 1}</span>
                    <div>
                      <h2>{level}</h2>
                      <p>{pyLevelIntro[level]}</p>
                    </div>
                    <span className="path-level-count">
                      {
                        pyTopics.filter(
                          (t) => t.level === level && pyMastery(progress, t.id) === 100,
                        ).length
                      }{' '}
                      / 4 mastered
                    </span>
                  </div>
                  <div className="topic-grid">
                    {rows.map((t) => {
                      const m = pyMastery(progress, t.id),
                        p = topicProgress(progress, t.id);
                      return (
                        <article className="topic-card" key={t.id}>
                          <div className="topic-card-top">
                            <span className="topic-symbol">
                              <Code2 size={21} />
                            </span>
                            <Status value={m} />
                          </div>
                          <h3>{t.title}</h3>
                          <p>{t.description}</p>
                          <div className="topic-mastery">
                            <span>
                              {p.needsReview
                                ? 'Practice recommended'
                                : `${p.masteredQuestions.length} of 3 independently solved`}
                            </span>
                            <strong>{m}%</strong>
                          </div>
                          <ProgressBar value={m} />
                          <div className="topic-actions">
                            <button className="text-button" onClick={() => setLesson(t)}>
                              <BookOpen size={15} />
                              Short lesson
                            </button>
                            <button className="small-button" onClick={() => start(t.id)}>
                              Practice
                              <ArrowRight size={14} />
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              )
            );
          })}
          {!filtered.length && (
            <div className="empty-state">
              <Search size={28} />
              <h2>No concepts found</h2>
              <p>Try searching for JSON, dependencies or Docker.</p>
              <button className="button secondary" onClick={() => setSearch('')}>
                Clear search
              </button>
            </div>
          )}
        </>
      )}
      {lesson && (
        <Modal title={lesson.title} onClose={() => setLesson(null)}>
          <Lesson topic={lesson} content={pyLessons[lesson.id]} />
          <button className="button primary full" onClick={() => start(lesson.id)}>
            Put it into practice
            <ArrowRight size={16} />
          </button>
        </Modal>
      )}
    </div>
  );
}
