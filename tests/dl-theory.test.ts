import { describe, expect, it } from 'vitest';
import { dlInterviewQuestions, dlLessons, dlModules, dlQuestions } from '../src/data/dl-theory';
import { dlBooks, dlReadings, UDL_PDF, UDL_SITE } from '../src/data/dl-theory-sources';
import {
  allInterviewQuestions,
  allTheoryLessons,
  allTheoryQuestions,
  backendTrack,
  dlTrack,
  interviewIds,
  mathTrack,
} from '../src/data/theory-tracks';
import { codeQuestions, codeTopics } from '../src/data/code-tracks';
import { questions, topics } from '../src/data/curriculum';
import {
  emptyProgress,
  nextQuestion,
  parseProgress,
  recordAttempt,
  setInterviewReady,
  topicProgress,
} from '../src/lib/progress';
import { nextTheoryQuestion, theoryDue, theoryMastery } from '../src/lib/theory-progress';
import type { Attempt, Progress } from '../src/lib/types';

const now = new Date('2026-11-28T12:00:00Z').getTime();
const answer = (p: Progress, id: string, overrides: Partial<Attempt> = {}) =>
  recordAttempt(p, {
    questionId: id,
    topicId: dlQuestions.find((q) => q.id === id)!.lessonId,
    correct: true,
    assisted: false,
    at: now,
    ...overrides,
  });
const lessons = dlTrack.lessons;

describe('deep learning sources', () => {
  it('maps every listed source unit to a lesson, and every lesson reading to a unit', () => {
    const units = dlReadings.map((r) => r.id).sort();
    const used = [...new Set(dlLessons.flatMap((l) => l.readings))].sort();
    expect(used).toEqual(units);
    for (const r of dlReadings) {
      expect(new URL(r.url).protocol).toBe('https:');
      expect(dlBooks.some((b) => b.id === r.book)).toBe(true);
    }
  });
  it('maps the relevant UDL sections by printed page, Bishop by chapter, Goodfellow as reference', () => {
    const of = (book: string) => dlReadings.filter((r) => r.book === book);
    expect(of('udl')).toHaveLength(32);
    expect(of('bishop').map((r) => r.id)).toEqual([
      'bishop:6',
      'bishop:7',
      'bishop:8',
      'bishop:9',
      'bishop:12',
    ]);
    expect(of('goodfellow')).toHaveLength(4);
    expect(dlReadings).toHaveLength(67);
    // UDL's PDF downloads rather than opening at a page, so units name the page.
    const pages = of('udl').map((r) => Number(r.label.match(/p\. (\d+)$/)![1]));
    expect([...pages].sort((a, b) => a - b)).toEqual(pages);
    for (const r of of('udl')) expect(r.url).toBe(UDL_SITE);
    for (const r of of('bishop'))
      expect(r.url).toMatch(/^https:\/\/doi\.org\/10\.1007\/978-3-031-45468-4_\d+$/);
    expect(dlBooks.find((b) => b.id === 'udl')!.url).toBe(UDL_PDF);
  });
  it('labels the paid book and the reference-only classic', () => {
    const book = (id: string) => dlBooks.find((b) => b.id === id)!;
    expect(book('bishop').eyebrow).toMatch(/PAID/);
    expect(book('goodfellow').eyebrow).toMatch(/REFERENCE ONLY/);
    expect(book('udl').eyebrow).toBeUndefined();
    expect(dlReadings.filter((r) => r.book === 'scaling-papers')).toHaveLength(7);
  });
});

describe('deep learning lessons', () => {
  it('has 30 lessons across 7 modules, with distinct explanations and three checks each', () => {
    expect(dlLessons).toHaveLength(30);
    expect(dlQuestions).toHaveLength(90);
    for (const module of dlModules)
      expect(dlLessons.filter((l) => l.module === module).length).toBeGreaterThanOrEqual(3);
    for (const lesson of dlLessons) {
      expect(lesson.id).toMatch(/^dl-/);
      expect(dlModules).toContain(lesson.module);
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
    const positions = [0, 1, 2].map((i) => dlQuestions.filter((q) => q.answer === i).length);
    for (const n of positions) expect(n).toBeGreaterThanOrEqual(20);
    const patterns = new Set(dlLessons.map((l) => l.checks.map((q) => q.answer).join('')));
    expect(patterns.size).toBeGreaterThan(8);
  });
  it('does not make the correct answer stand out by length', () => {
    const longestWrong = (q: (typeof dlQuestions)[number]) =>
      Math.max(...q.options.filter((_, i) => i !== q.answer).map((o) => o.length));
    const longest = dlQuestions.filter((q) => q.options[q.answer].length > longestWrong(q));
    expect(longest.length / dlQuestions.length).toBeLessThanOrEqual(0.6);
    for (const q of dlQuestions)
      expect(q.options[q.answer].length / longestWrong(q), q.id).toBeLessThanOrEqual(1.3);
  });
  it('gives every lesson two interview questions with model points and a follow-up', () => {
    expect(dlInterviewQuestions).toHaveLength(60);
    for (const lesson of dlLessons) {
      expect(lesson.interview!.map((q) => q.id)).toEqual([`${lesson.id}-iq1`, `${lesson.id}-iq2`]);
      for (const q of lesson.interview!) {
        expect(q.lessonId).toBe(lesson.id);
        expect(q.question).toMatch(/[?.]$/);
        expect(q.points.length).toBeGreaterThanOrEqual(3);
        expect(q.points.length).toBeLessThanOrEqual(4);
        for (const point of q.points) expect(point.length).toBeGreaterThan(20);
        expect(q.followUp.question).toMatch(/\?$/);
        expect(q.followUp.answer.length).toBeGreaterThan(80);
      }
    }
    expect(new Set(dlInterviewQuestions.map((q) => q.question)).size).toBe(60);
  });
  it('keeps interview questions to this track and every identity unique', () => {
    expect(allInterviewQuestions.filter((q) => q.id.startsWith('dl-'))).toEqual(
      dlInterviewQuestions,
    );
    expect(mathTrack.lessons.some((l) => l.interview)).toBe(false);
    const topicIds = [...topics, ...allTheoryLessons, ...codeTopics].map((t) => t.id);
    const ids = [...questions, ...allTheoryQuestions, ...codeQuestions].map((q) => q.id);
    expect(new Set(topicIds).size).toBe(topicIds.length);
    expect(new Set([...ids, ...interviewIds]).size).toBe(ids.length + interviewIds.length);
  });
});

describe('deep learning review stays separate', () => {
  it('starts at the first lesson and leaves the other theory tracks untouched', () => {
    expect(nextTheoryQuestion(emptyProgress(), [], undefined, now, lessons).id).toBe(
      'dl-networks-1',
    );
    const p = answer(emptyProgress(), 'dl-batchnorm-2', { correct: false });
    expect(theoryDue(p, now, lessons)).toEqual(['dl-batchnorm']);
    expect(theoryDue(p, now, backendTrack.lessons)).toEqual([]);
    expect(theoryDue(p, now)).toEqual([]);
    expect(nextTheoryQuestion(p, ['dl-batchnorm-2'], undefined, now, lessons).lessonId).toBe(
      'dl-batchnorm',
    );
    expect(nextQuestion(p).id).toBe('select-1');
  });
  it('keeps a missed check due until it is later answered independently', () => {
    let p = answer(emptyProgress(), 'dl-dropout-1', { correct: false });
    p = answer(p, 'dl-dropout-2');
    expect(topicProgress(p, 'dl-dropout').needsReview).toBe(true);
    p = answer(p, 'dl-dropout-1');
    p = answer(p, 'dl-dropout-3');
    expect(topicProgress(p, 'dl-dropout').needsReview).toBe(false);
    expect(theoryMastery(p, 'dl-dropout')).toBe(100);
  });
});

describe('interview ratings', () => {
  it('are kept in curriculum order and can be withdrawn', () => {
    let p = setInterviewReady(emptyProgress(), 'dl-emergence-iq2', true);
    p = setInterviewReady(p, 'dl-networks-iq1', true);
    p = setInterviewReady(p, 'dl-networks-iq1', true);
    expect(p.interview).toEqual(['dl-networks-iq1', 'dl-emergence-iq2']);
    expect(setInterviewReady(p, 'dl-networks-iq1', false).interview).toEqual(['dl-emergence-iq2']);
  });
  it('do not change attempts, mastery or the daily goal', () => {
    const p = setInterviewReady(emptyProgress(), 'dl-backprop-iq1', true);
    expect(p.attempts).toEqual([]);
    expect(theoryMastery(p, 'dl-backprop')).toBe(0);
  });
  it('round-trip through backups, and invalid ratings are rejected', () => {
    let p = answer(emptyProgress(), 'dl-compute-optimal-1');
    p = setInterviewReady(p, 'dl-compute-optimal-iq1', true);
    expect(parseProgress(JSON.stringify(p))).toEqual(p);
    expect(parseProgress(JSON.stringify(emptyProgress())).interview).toBeUndefined();
    for (const interview of [['dl-nope-iq1'], ['dl-networks-iq1', 'dl-networks-iq1'], 'x'])
      expect(() => parseProgress(JSON.stringify({ ...emptyProgress(), interview }))).toThrow(
        /interview/,
      );
  });
});
