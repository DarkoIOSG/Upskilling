import { useState } from 'react';
import { ArrowRight, BookOpen, Code2, Search, Sigma } from 'lucide-react';
import { pyDue, pyMastery } from '../lib/python-progress';
import { topicProgress } from '../lib/progress';
import type { CodeTrack, PyTopic } from '../lib/python-types';
import type { Progress } from '../lib/types';
import Lesson from './Lesson';
import { Modal, ProgressBar, Status } from './ui';

// The concept list of a code track: a start card, search, and one section of
// concept cards per level, each with a short lesson and focused practice.
export default function ConceptPath({
  track,
  progress,
  start,
}: {
  track: CodeTrack;
  progress: Progress;
  start: (focus?: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [lesson, setLesson] = useState<PyTopic | null>(null);
  const { topics, copy } = track;
  const due = pyDue(progress, Date.now(), topics);
  const mastered = topics.filter((t) => pyMastery(progress, t.id) === 100).length;
  const filtered = topics.filter((t) =>
    `${t.title} ${t.description} ${t.level}`.toLowerCase().includes(search.toLowerCase()),
  );
  const Icon = track.id === 'math' ? Sigma : Code2;
  return (
    <>
      <section className="theory-start white-card">
        <div>
          <span className="eyebrow">{copy.startEyebrow}</span>
          <h2>{due.length ? `${due.length} concepts ready to revisit` : copy.startTitle}</h2>
          <p>
            {mastered} of {topics.length} concepts mastered · {copy.startText}
          </p>
        </div>
        <button className="button primary" onClick={() => start(due[0])}>
          {due.length ? copy.reviewAction : copy.startAction}
          <ArrowRight size={16} />
        </button>
      </section>
      <div className="path-toolbar">
        <label className="search-input">
          <Search size={17} />
          <input
            aria-label={copy.searchLabel}
            placeholder={copy.searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      </div>
      {track.levels.map((level, index) => {
        const rows = filtered.filter((t) => t.level === level);
        const inLevel = topics.filter((t) => t.level === level);
        return (
          rows.length > 0 && (
            <section key={level} className="path-section">
              <div className="path-level-heading">
                <span className="level-number">0{index + 1}</span>
                <div>
                  <h2>{level}</h2>
                  <p>{track.levelIntro[level]}</p>
                </div>
                <span className="path-level-count">
                  {inLevel.filter((t) => pyMastery(progress, t.id) === 100).length} /{' '}
                  {inLevel.length} mastered
                </span>
              </div>
              <div className="topic-grid">
                {rows.map((t) => {
                  const m = pyMastery(progress, t.id),
                    p = topicProgress(progress, t.id);
                  const total = track.questions.filter((q) => q.topic === t.id).length;
                  return (
                    <article className="topic-card" key={t.id}>
                      <div className="topic-card-top">
                        <span className="topic-symbol">
                          <Icon size={21} />
                        </span>
                        <Status value={m} />
                      </div>
                      <h3>{t.title}</h3>
                      <p>{t.description}</p>
                      <div className="topic-mastery">
                        <span>
                          {p.needsReview
                            ? 'Practice recommended'
                            : `${p.masteredQuestions.length} of ${total} independently solved`}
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
          <p>{copy.emptyHint}</p>
          <button className="button secondary" onClick={() => setSearch('')}>
            Clear search
          </button>
        </div>
      )}
      {lesson && (
        <Modal title={lesson.title} onClose={() => setLesson(null)}>
          <Lesson topic={lesson} content={track.lessons[lesson.id]} />
          <button className="button primary full" onClick={() => start(lesson.id)}>
            Put it into practice
            <ArrowRight size={16} />
          </button>
        </Modal>
      )}
    </>
  );
}
