import { theoryLessons } from '../data/theory';
import { allTheoryLessonById } from '../data/theory-tracks';
import { topicProgress } from './progress';
import type { Progress } from './types';
import type { TheoryCheck, TheoryLesson } from './theory-types';

// Lesson ids are unique across tracks, so mastery can be computed for any lesson.
export function theoryMastery(progress: Progress, id: string): number {
  const questions = allTheoryLessonById[id]?.checks ?? [];
  const evidence = new Set(topicProgress(progress, id).masteredQuestions);
  return questions.length
    ? Math.round((100 * questions.filter((q) => evidence.has(q.id)).length) / questions.length)
    : 0;
}

// The lesson list defaults to the database track for existing callers.
export function theoryDue(
  progress: Progress,
  now = Date.now(),
  lessons: TheoryLesson[] = theoryLessons,
): string[] {
  return lessons
    .filter((l) => {
      const p = topicProgress(progress, l.id);
      return p.needsReview || (p.dueAt > 0 && p.dueAt <= now);
    })
    .map((l) => l.id);
}

// A focused quiz remains inside its lesson. Mixed review prioritizes gaps, due
// lessons, and unfinished questions before moving through the curriculum.
export function nextTheoryQuestion(
  progress: Progress,
  excluded: string[] = [],
  focus?: string,
  now = Date.now(),
  lessons: TheoryLesson[] = theoryLessons,
): TheoryCheck {
  const trackQuestions = lessons.flatMap((l) => l.checks);
  const trackIds = new Set(trackQuestions.map((q) => q.id));
  const pool = trackQuestions.filter((q) => !focus || q.lessonId === focus);
  const available = pool.filter((q) => !excluded.includes(q.id));
  const candidates = available.length ? available : pool;
  const last = progress.attempts.filter((a) => trackIds.has(a.questionId)).at(-1);
  const score = (q: TheoryCheck) => {
    const p = topicProgress(progress, q.lessonId);
    const learned = p.masteredQuestions.includes(q.id);
    const due = p.dueAt > 0 && p.dueAt <= now;
    let value = -lessons.findIndex((l) => l.id === q.lessonId) * 4;
    if (p.needsReview) value += 4000;
    else if (due) value += 3000;
    else if (theoryMastery(progress, q.lessonId) === 100) value -= 5000;
    if (!learned) value += 500;
    if (q.id === last?.questionId) value -= 300;
    return value;
  };
  return [...candidates].sort((a, b) => score(b) - score(a))[0];
}
