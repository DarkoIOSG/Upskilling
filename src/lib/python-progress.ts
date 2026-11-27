import { pyQuestionById, pyQuestions, pyTopics } from '../data/python-curriculum';
import { topicProgress } from './progress';
import type { PyQuestion } from './python-types';
import type { Progress } from './types';

export function pyMastery(p: Progress, id: string): number {
  const total = pyQuestions.filter((q) => q.topic === id).length;
  const solved = new Set(topicProgress(p, id).masteredQuestions).size;
  return total ? Math.round((solved / total) * 100) : 0;
}

export function pyDue(p: Progress, now = Date.now()): string[] {
  return pyTopics
    .filter((t) => {
      const s = topicProgress(p, t.id);
      return s.needsReview || (s.dueAt > 0 && s.dueAt <= now);
    })
    .map((t) => t.id);
}

// Same priorities as SQL practice: gaps first, then due reviews, then
// unfinished exercises in curriculum order, avoiding an immediate repeat.
export function nextPyQuestion(
  p: Progress,
  excluded: string[] = [],
  focus?: string,
  now = Date.now(),
): PyQuestion {
  const pool = focus ? pyQuestions.filter((q) => q.topic === focus) : pyQuestions;
  const available = pool.filter((q) => !excluded.includes(q.id));
  const candidates = available.length ? available : pool;
  const last = p.attempts.filter((a) => pyQuestionById[a.questionId]).at(-1);
  const score = (q: PyQuestion) => {
    const t = topicProgress(p, q.topic);
    const attempted = p.attempts.some((a) => a.questionId === q.id);
    let value = -pyTopics.findIndex((topic) => topic.id === q.topic) * 20;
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
