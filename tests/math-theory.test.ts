import { describe, expect, it } from 'vitest';
import { mathModules, mathTheoryLessons, mathTheoryQuestions } from '../src/data/math-theory';
import { mathBooks, mathReadings } from '../src/data/math-theory-sources';
import { mathCodeTrack, pythonCodeTrack } from '../src/data/code-tracks';
import { backendTrack, mathTrack } from '../src/data/theory-tracks';
import { mathQuestions } from '../src/data/math-curriculum';
import {
  emptyProgress,
  nextQuestion,
  parseProgress,
  recordAttempt,
  topicProgress,
} from '../src/lib/progress';
import { nextTheoryQuestion, theoryDue, theoryMastery } from '../src/lib/theory-progress';
import { nextPyQuestion, pyDue, pyMastery } from '../src/lib/python-progress';
import type { Attempt, Progress } from '../src/lib/types';

const now = new Date('2026-11-28T12:00:00Z').getTime();
const lessonOf = (id: string) =>
  mathTheoryQuestions.find((q) => q.id === id)?.lessonId ??
  mathQuestions.find((q) => q.id === id)!.topic;
const answer = (p: Progress, id: string, overrides: Partial<Attempt> = {}) =>
  recordAttempt(p, {
    questionId: id,
    topicId: lessonOf(id),
    correct: true,
    assisted: false,
    at: now,
    ...overrides,
  });
const lessons = mathTrack.lessons;

describe('math theory sources', () => {
  it('maps every listed source unit to a lesson, and every lesson reading to a unit', () => {
    const units = mathReadings.map((r) => r.id).sort();
    const used = [...new Set(mathTheoryLessons.flatMap((l) => l.readings))].sort();
    expect(used).toEqual(units);
    for (const r of mathReadings) {
      expect(new URL(r.url).protocol).toBe('https:');
      expect(mathBooks.some((b) => b.id === r.book)).toBe(true);
    }
  });
  it('covers every section of MML Part I, every chapter of Part II, and the MacKay chapters', () => {
    const count = (book: string) => mathReadings.filter((r) => r.book === book).length;
    expect(count('mml')).toBe(48);
    expect(count('mackay')).toBe(17);
    expect(count('papers')).toBe(3);
    expect(mathReadings).toHaveLength(73);
    expect(mathBooks.filter((b) => b.kind === 'book').map((b) => b.id)).toEqual(['mml', 'mackay']);
    const chapters = new Set(
      mathReadings.filter((r) => r.book === 'mml').map((r) => r.id.split(':')[1].split('.')[0]),
    );
    expect([...chapters].map(Number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });
  it('opens each PDF at increasing pages in reading order', () => {
    for (const book of ['mml', 'mackay']) {
      const pages = mathReadings
        .filter((r) => r.book === book)
        .map((r) => Number(new URL(r.url).hash.replace('#page=', '')));
      expect(pages.every((p) => Number.isInteger(p) && p > 0)).toBe(true);
      expect([...pages].sort((a, b) => a - b)).toEqual(pages);
      expect(new Set(pages).size).toBe(pages.length);
    }
  });
  it('lists free next books, not paid ones', () => {
    expect(mathTrack.further?.eyebrow).toBe('OPTIONAL · FREE');
    for (const item of mathTrack.further!.items) expect(new URL(item.url).protocol).toBe('https:');
  });
});

describe('math theory lessons', () => {
  it('has 40 lessons across 8 modules, with distinct explanations and three checks each', () => {
    expect(mathTheoryLessons).toHaveLength(40);
    expect(mathTheoryQuestions).toHaveLength(120);
    for (const module of mathModules)
      expect(mathTheoryLessons.filter((l) => l.module === module).length).toBeGreaterThanOrEqual(3);
    for (const lesson of mathTheoryLessons) {
      expect(lesson.id).toMatch(/^mt-/);
      expect(mathModules).toContain(lesson.module);
      expect(lesson.objectives).toHaveLength(3);
      expect(lesson.body.length).toBeGreaterThan(300);
      expect(lesson.body.split('\n\n')).toHaveLength(2);
      expect(new Set([lesson.simple, lesson.example, lesson.steps.join(' ')])).toHaveLength(3);
      for (const q of lesson.checks) {
        expect(q.lessonId).toBe(lesson.id);
        expect(new Set(q.options).size).toBe(3);
        expect(q.options[q.answer]).toBeTruthy();
        expect(q.explanation.length).toBeGreaterThan(50);
      }
    }
  });
  it('does not always put the correct answer in the same position', () => {
    const positions = [0, 1, 2].map(
      (i) => mathTheoryQuestions.filter((q) => q.answer === i).length,
    );
    for (const n of positions) expect(n).toBeGreaterThanOrEqual(30);
    const patterns = new Set(mathTheoryLessons.map((l) => l.checks.map((q) => q.answer).join('')));
    expect(patterns.size).toBeGreaterThan(10);
  });
});

describe('math review stays separate from the other tracks', () => {
  it('starts theory review at the first math lesson and leaves other theory untouched', () => {
    expect(nextTheoryQuestion(emptyProgress(), [], undefined, now, lessons).id).toBe(
      'mt-systems-1',
    );
    const p = answer(emptyProgress(), 'mt-kl-2', { correct: false });
    expect(theoryDue(p, now, lessons)).toEqual(['mt-kl']);
    expect(theoryDue(p, now, backendTrack.lessons)).toEqual([]);
    expect(theoryDue(p, now)).toEqual([]);
    expect(nextTheoryQuestion(p, ['mt-kl-2'], undefined, now, lessons).lessonId).toBe('mt-kl');
  });
  it('keeps a missed theory check due until it is later answered independently', () => {
    let p = answer(emptyProgress(), 'mt-svd-1', { correct: false });
    p = answer(p, 'mt-svd-2');
    expect(topicProgress(p, 'mt-svd').needsReview).toBe(true);
    p = answer(p, 'mt-svd-1');
    p = answer(p, 'mt-svd-3');
    expect(topicProgress(p, 'mt-svd').needsReview).toBe(false);
    expect(theoryMastery(p, 'mt-svd')).toBe(100);
  });
  it('starts math practice at the first concept and returns to a gap with a different exercise', () => {
    expect(nextPyQuestion(emptyProgress(), [], undefined, now, mathCodeTrack).id).toBe(
      'math-vectors-1',
    );
    const p = answer(emptyProgress(), 'math-kl-2', { correct: false });
    expect(pyDue(p, now, mathCodeTrack.topics)).toEqual(['math-kl']);
    expect(pyDue(p, now)).toEqual([]);
    const next = nextPyQuestion(p, ['math-kl-2'], undefined, now, mathCodeTrack);
    expect(next.topic).toBe('math-kl');
    expect(next.id).not.toBe('math-kl-2');
  });
  it('does not let math attempts change the Python or SQL queues', () => {
    const p = answer(emptyProgress(), 'math-adam-1', { correct: false });
    expect(nextPyQuestion(p, [], undefined, now, pythonCodeTrack).id).toBe('py-functions-1');
    expect(nextPyQuestion(p, [], undefined, now).id).toBe('py-functions-1');
    expect(nextQuestion(p).id).toBe('select-1');
  });
  it('counts only independent math answers as mastery and keeps guided answers due', () => {
    let p = answer(emptyProgress(), 'math-entropy-1', { assisted: true });
    expect(pyMastery(p, 'math-entropy')).toBe(0);
    expect(topicProgress(p, 'math-entropy').needsReview).toBe(true);
    for (const id of ['math-entropy-1', 'math-entropy-2', 'math-entropy-3']) p = answer(p, id);
    expect(pyMastery(p, 'math-entropy')).toBe(100);
    expect(topicProgress(p, 'math-entropy').needsReview).toBe(false);
  });
});

describe('backups with the math track', () => {
  it('round-trips math practice and math theory alongside the other tracks', () => {
    let p = answer(emptyProgress(), 'math-gd-2');
    p = answer(p, 'mt-gaussian-3', { correct: false });
    p = recordAttempt(p, {
      questionId: 'py-json-1',
      topicId: 'py-json',
      correct: true,
      assisted: false,
      at: now,
    });
    expect(parseProgress(JSON.stringify(p))).toEqual(p);
  });
  it('rejects a math attempt filed under the wrong concept', () => {
    const p = answer(emptyProgress(), 'math-softmax-1');
    const bad = { ...p, attempts: [{ ...p.attempts[0], topicId: 'math-kl' }] };
    expect(() => parseProgress(JSON.stringify(bad))).toThrow(/invalid attempt/);
  });
});
