import { describe, expect, it } from 'vitest';
import { backendLessons, backendModules, backendQuestions } from '../src/data/backend-theory';
import { backendBooks, backendReadings } from '../src/data/backend-theory-sources';
import { theoryQuestions } from '../src/data/theory';
import { backendTrack, databaseTrack } from '../src/data/theory-tracks';
import { pyQuestions } from '../src/data/python-curriculum';
import { buildChecklistIds } from '../src/data/build-project';
import {
  emptyProgress,
  nextQuestion,
  parseProgress,
  recordAttempt,
  toggleChecklist,
  topicProgress,
} from '../src/lib/progress';
import { nextTheoryQuestion, theoryDue, theoryMastery } from '../src/lib/theory-progress';
import { nextPyQuestion, pyDue, pyMastery } from '../src/lib/python-progress';
import type { Attempt, Progress } from '../src/lib/types';

const now = new Date('2026-11-27T12:00:00Z').getTime();
const lessonOf = (id: string) =>
  backendQuestions.find((q) => q.id === id)?.lessonId ??
  pyQuestions.find((q) => q.id === id)!.topic;
const answer = (p: Progress, id: string, overrides: Partial<Attempt> = {}) =>
  recordAttempt(p, {
    questionId: id,
    topicId: lessonOf(id),
    correct: true,
    assisted: false,
    at: now,
    ...overrides,
  });
const backend = backendTrack.lessons;

describe('backend theory sources', () => {
  it('maps every listed source unit to a lesson, and every lesson reading to a unit', () => {
    const units = backendReadings.map((r) => r.id).sort();
    const used = [...new Set(backendLessons.flatMap((l) => l.readings))].sort();
    expect(used).toEqual(units);
    for (const r of backendReadings) {
      expect(new URL(r.url).protocol).toBe('https:');
      expect(backendBooks.some((b) => b.id === r.book)).toBe(true);
    }
  });
  it('covers all of Think Python and the Twelve-Factor App, and the chosen parts of the other books', () => {
    const count = (book: string) => backendReadings.filter((r) => r.book === book).length;
    expect(count('thinkpython')).toBe(19);
    expect(count('twelve')).toBe(12);
    expect(count('cosmic')).toBe(13);
    expect(count('progit')).toBe(11);
    expect(backendReadings).toHaveLength(117);
    expect(backendBooks.filter((b) => b.kind === 'book').map((b) => b.id)).toEqual([
      'thinkpython',
      'cosmic',
      'progit',
      'twelve',
    ]);
  });
});

describe('backend theory lessons', () => {
  it('has 41 lessons across 8 modules, with distinct explanations and three checks each', () => {
    expect(backendLessons).toHaveLength(41);
    expect(backendQuestions).toHaveLength(123);
    for (const module of backendModules)
      expect(backendLessons.filter((l) => l.module === module).length).toBeGreaterThanOrEqual(3);
    for (const lesson of backendLessons) {
      expect(lesson.id).toMatch(/^be-/);
      expect(backendModules).toContain(lesson.module);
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
    const positions = [0, 1, 2].map((i) => backendQuestions.filter((q) => q.answer === i).length);
    for (const n of positions) expect(n).toBeGreaterThanOrEqual(30);
    const patterns = new Set(backendLessons.map((l) => l.checks.map((q) => q.answer).join('')));
    expect(patterns.size).toBeGreaterThan(10);
  });
  it('keeps every identity unique across both theory tracks and Python practice', () => {
    const ids = [...theoryQuestions, ...backendQuestions, ...pyQuestions].map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(databaseTrack.lessons.every((l) => l.id.startsWith('db-'))).toBe(true);
  });
});

describe('backend review stays separate from database review', () => {
  it('starts at the first backend lesson and keeps database theory untouched', () => {
    expect(nextTheoryQuestion(emptyProgress(), [], undefined, now, backend).id).toBe('be-values-1');
    const p = answer(emptyProgress(), 'be-git-undo-1', { correct: false });
    expect(theoryDue(p, now, backend)).toEqual(['be-git-undo']);
    expect(theoryDue(p, now)).toEqual([]);
    expect(nextTheoryQuestion(p, ['be-git-undo-1'], undefined, now, backend).lessonId).toBe(
      'be-git-undo',
    );
    expect(nextTheoryQuestion(p, [], undefined, now).id).toBe('db-files-1');
  });
  it('keeps a missed check due until it is later answered independently', () => {
    let p = answer(emptyProgress(), 'be-json-1', { correct: false });
    p = answer(p, 'be-json-2');
    expect(topicProgress(p, 'be-json').needsReview).toBe(true);
    p = answer(p, 'be-json-1');
    p = answer(p, 'be-json-3');
    expect(topicProgress(p, 'be-json').needsReview).toBe(false);
    expect(theoryMastery(p, 'be-json')).toBe(100);
  });
});

describe('python practice scheduling', () => {
  it('starts with the first concept and returns to a gap with a different exercise', () => {
    expect(nextPyQuestion(emptyProgress(), [], undefined, now).id).toBe('py-functions-1');
    const p = answer(emptyProgress(), 'py-routes-2', { correct: false });
    expect(pyDue(p, now)).toEqual(['py-routes']);
    const next = nextPyQuestion(p, ['py-routes-2'], undefined, now);
    expect(next.topic).toBe('py-routes');
    expect(next.id).not.toBe('py-routes-2');
  });
  it('counts only independent answers as mastery and keeps guided answers due', () => {
    let p = answer(emptyProgress(), 'py-json-1', { assisted: true });
    expect(pyMastery(p, 'py-json')).toBe(0);
    expect(topicProgress(p, 'py-json').needsReview).toBe(true);
    for (const id of ['py-json-1', 'py-json-2', 'py-json-3']) p = answer(p, id);
    expect(pyMastery(p, 'py-json')).toBe(100);
    expect(topicProgress(p, 'py-json').needsReview).toBe(false);
  });
  it('does not let Python attempts change the SQL queue', () => {
    const p = answer(emptyProgress(), 'py-functions-1', { correct: false });
    expect(nextQuestion(p).id).toBe('select-1');
  });
});

describe('shared backups', () => {
  it('round-trips SQL, both theory tracks, Python practice and the build checklist', () => {
    let p = answer(emptyProgress(), 'be-status-codes-2');
    p = answer(p, 'py-docker-3', { correct: false });
    p = recordAttempt(p, {
      questionId: 'db-files-1',
      topicId: 'db-files',
      correct: true,
      assisted: false,
      at: now,
    });
    p = toggleChecklist(toggleChecklist(p, 'docker-user'), 'setup-commit');
    expect(p.checklist).toEqual(['setup-commit', 'docker-user']);
    expect(parseProgress(JSON.stringify(p))).toEqual(p);
    expect(toggleChecklist(p, 'docker-user').checklist).toEqual(['setup-commit']);
  });
  it('accepts older backups without a checklist and rejects unknown checklist items', () => {
    expect(parseProgress(JSON.stringify(emptyProgress())).checklist).toBeUndefined();
    expect(() =>
      parseProgress(JSON.stringify({ ...emptyProgress(), checklist: ['nope'] })),
    ).toThrow(/checklist/);
    expect(() =>
      parseProgress(
        JSON.stringify({
          ...emptyProgress(),
          checklist: [buildChecklistIds[0], buildChecklistIds[0]],
        }),
      ),
    ).toThrow(/checklist/);
  });
  it('rejects a Python attempt filed under the wrong concept', () => {
    const p = answer(emptyProgress(), 'py-routes-1');
    const bad = { ...p, attempts: [{ ...p.attempts[0], topicId: 'py-json' }] };
    expect(() => parseProgress(JSON.stringify(bad))).toThrow(/invalid attempt/);
  });
});
