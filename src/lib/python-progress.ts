import { codeQuestions, pythonCodeTrack } from '../data/code-tracks';
import { topicProgress } from './progress';
import type { CodeTrack, PyQuestion, PyTopic } from './python-types';
import type { Progress } from './types';

// Concept ids are unique across the Python and math tracks, so mastery can be
// computed for a concept from either track.
export function pyMastery(p: Progress, id: string): number {
  const total = codeQuestions.filter((q) => q.topic === id).length;
  const solved = new Set(topicProgress(p, id).masteredQuestions).size;
  return total ? Math.round((solved / total) * 100) : 0;
}

export function pyDue(p: Progress, now = Date.now(), topics: PyTopic[] = pythonCodeTrack.topics) {
  return topics
    .filter((t) => {
      const s = topicProgress(p, t.id);
      return s.needsReview || (s.dueAt > 0 && s.dueAt <= now);
    })
    .map((t) => t.id);
}

// Same priorities as SQL practice: gaps first, then due reviews, then
// unfinished exercises in curriculum order, avoiding an immediate repeat.
// Each track schedules only its own exercises.
export function nextPyQuestion(
  p: Progress,
  excluded: string[] = [],
  focus?: string,
  now = Date.now(),
  track: Pick<CodeTrack, 'topics' | 'questions'> = pythonCodeTrack,
): PyQuestion {
  const { topics, questions } = track;
  const pool = focus ? questions.filter((q) => q.topic === focus) : questions;
  const available = pool.filter((q) => !excluded.includes(q.id));
  const candidates = available.length ? available : pool;
  const ids = new Set(questions.map((q) => q.id));
  const last = p.attempts.filter((a) => ids.has(a.questionId)).at(-1);
  const score = (q: PyQuestion) => {
    const t = topicProgress(p, q.topic);
    const attempted = p.attempts.some((a) => a.questionId === q.id);
    let value = -topics.findIndex((topic) => topic.id === q.topic) * 20;
    if (t.needsReview) value += 2000;
    else if (t.dueAt > 0 && t.dueAt <= now) value += 1400;
    else if (pyMastery(p, q.topic) === 100) value -= 3000;
    if (!t.masteredQuestions.includes(q.id)) value += 500;
    if (!attempted) value += 100;
    if (q.id === last?.questionId) value -= 250;
    return value;
  };
  return [...candidates].sort((a, b) => score(b) - score(a))[0];
}
