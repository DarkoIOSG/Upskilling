import { describe, expect, it } from 'vitest';
import {
  llmInterviewQuestions,
  llmLessons,
  llmModules,
  llmQuestions,
} from '../src/data/llm-theory';
import {
  HOLM_REPO,
  llmBooks,
  llmFurtherReading,
  llmReadings,
  RASCHKA_REPO,
} from '../src/data/llm-theory-sources';
import { dlInterviewQuestions } from '../src/data/dl-theory';
import {
  allInterviewQuestions,
  allTheoryLessons,
  allTheoryQuestions,
  dlTrack,
  interviewIds,
  llmTrack,
} from '../src/data/theory-tracks';
import { codeQuestions, codeTopics } from '../src/data/code-tracks';
import { questions, topics } from '../src/data/curriculum';
import {
  emptyProgress,
  parseProgress,
  recordAttempt,
  setInterviewReady,
  topicProgress,
} from '../src/lib/progress';
import { nextTheoryQuestion, theoryDue, theoryMastery } from '../src/lib/theory-progress';
import type { Attempt, Progress } from '../src/lib/types';

const now = new Date('2026-11-29T12:00:00Z').getTime();
const answer = (p: Progress, id: string, overrides: Partial<Attempt> = {}) =>
  recordAttempt(p, {
    questionId: id,
    topicId: llmQuestions.find((q) => q.id === id)!.lessonId,
    correct: true,
    assisted: false,
    at: now,
    ...overrides,
  });
const lessons = llmTrack.lessons;
const lesson = (id: string) => llmLessons.find((l) => l.id === id)!;

describe('LLM sources', () => {
  it('maps every listed source unit to a lesson, and every lesson reading to a unit', () => {
    const units = llmReadings.map((r) => r.id).sort();
    const used = [...new Set(llmLessons.flatMap((l) => l.readings))].sort();
    expect(used).toEqual(units);
    expect(new Set(units).size).toBe(units.length);
    for (const r of llmReadings) {
      expect(new URL(r.url).protocol).toBe('https:');
      expect(llmBooks.some((b) => b.id === r.book)).toBe(true);
    }
    for (const book of llmBooks) expect(llmReadings.some((r) => r.book === book.id)).toBe(true);
  });
  it('maps Raschka by section to his chapter notebooks and Hands-On by chapter', () => {
    const of = (book: string) => llmReadings.filter((r) => r.book === book);
    const sections = of('raschka').filter((r) => /^raschka:\d\.\d$/.test(r.id));
    expect(sections).toHaveLength(24);
    for (const r of sections) {
      const chapter = r.id.slice(8, 9);
      expect(r.url).toBe(
        `${RASCHKA_REPO}/blob/main/ch0${chapter}/01_main-chapter-code/ch0${chapter}.ipynb`,
      );
      expect(r.label.startsWith(`${r.id.slice(8)} · `)).toBe(true);
    }
    expect(of('raschka').filter((r) => r.label.startsWith('Bonus'))).toHaveLength(10);
    for (const r of of('holm')) {
      expect(r.url.startsWith(`${HOLM_REPO}/blob/main/chapter`)).toBe(true);
      expect(r.label).toMatch(/^Chapter \d+ · /);
      // No page numbers are claimed for either paid book.
      expect(r.label).not.toMatch(/p\. \d/);
    }
  });
  it('links the three key papers section by section to their PDF pages', () => {
    const ids = { transformer: '1706.03762', chinchilla: '2203.15556', llama3: '2407.21783' };
    for (const [book, arxiv] of Object.entries(ids)) {
      const units = llmReadings.filter((r) => r.book === book);
      expect(units.length).toBeGreaterThanOrEqual(2);
      for (const r of units) {
        const page = Number(r.label.match(/p\. (\d+)$/)![1]);
        expect(r.url).toBe(`https://arxiv.org/pdf/${arxiv}#page=${page}`);
      }
    }
    expect(llmReadings.find((r) => r.id === 'transformer:3.2.1')!.url).toMatch(/#page=4$/);
    expect(llmReadings.find((r) => r.id === 'llama3:3.2')!.url).toMatch(/#page=6$/);
  });
  it('labels both books as paid with free code, and keeps the free extras optional', () => {
    const book = (id: string) => llmBooks.find((b) => b.id === id)!;
    for (const id of ['raschka', 'holm']) {
      expect(book(id).eyebrow).toBe('PAID BOOK · FREE CODE NOTEBOOKS');
      expect(book(id).license).toMatch(/paid/i);
    }
    for (const id of ['transformer', 'chinchilla', 'llama3'])
      expect(book(id).eyebrow).toMatch(/KEY PAPER/);
    expect(llmTrack.libraryTitle).toBe('Your reading library');
    expect(llmTrack.further!.eyebrow).toBe('OPTIONAL · FREE');
    expect(llmFurtherReading.length).toBeGreaterThanOrEqual(3);
  });
});

describe('LLM lessons', () => {
  it('has 31 lessons across the 7 requested modules, each with three checks', () => {
    expect(llmLessons).toHaveLength(31);
    expect(llmQuestions).toHaveLength(93);
    expect(llmModules).toEqual([
      'Attention',
      'Positional encodings',
      'Tokenization',
      'Pretraining objective',
      'Sampling',
      'KV cache',
      'Log-probs',
    ]);
    for (const module of llmModules)
      expect(llmLessons.filter((l) => l.module === module).length).toBeGreaterThanOrEqual(3);
    // Lessons appear grouped in module order.
    const order = llmLessons.map((l) => llmModules.indexOf(l.module as never));
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    for (const l of llmLessons) {
      expect(l.id).toMatch(/^llm-/);
      expect(l.objectives).toHaveLength(3);
      expect(l.body.length).toBeGreaterThan(300);
      expect(l.body.split('\n\n')).toHaveLength(2);
      expect(new Set([l.simple, l.example, l.steps.join(' ')])).toHaveLength(3);
      expect(l.pitfall.length).toBeGreaterThan(60);
      for (const q of l.checks) {
        expect(q.lessonId).toBe(l.id);
        expect(new Set(q.options).size).toBe(3);
        expect(q.options[q.answer]).toBeTruthy();
        expect(q.explanation.length).toBeGreaterThan(50);
      }
    }
    expect(new Set(llmQuestions.map((q) => q.prompt)).size).toBe(93);
  });
  it('does not always put the correct answer in the same position', () => {
    const positions = [0, 1, 2].map((i) => llmQuestions.filter((q) => q.answer === i).length);
    for (const n of positions) expect(n).toBeGreaterThanOrEqual(20);
    const patterns = new Set(llmLessons.map((l) => l.checks.map((q) => q.answer).join('')));
    expect(patterns.size).toBeGreaterThan(8);
  });
  it('does not make the correct answer stand out by length', () => {
    const longestWrong = (q: (typeof llmQuestions)[number]) =>
      Math.max(...q.options.filter((_, i) => i !== q.answer).map((o) => o.length));
    const longest = llmQuestions.filter((q) => q.options[q.answer].length > longestWrong(q));
    expect(longest.length / llmQuestions.length).toBeLessThanOrEqual(0.6);
    for (const q of llmQuestions)
      expect(q.options[q.answer].length / longestWrong(q), q.id).toBeLessThanOrEqual(1.3);
  });
  it('gives every lesson two interview questions with model points and a follow-up', () => {
    expect(llmInterviewQuestions).toHaveLength(62);
    for (const l of llmLessons) {
      expect(l.interview!.map((q) => q.id)).toEqual([`${l.id}-iq1`, `${l.id}-iq2`]);
      for (const q of l.interview!) {
        expect(q.lessonId).toBe(l.id);
        expect(q.question).toMatch(/[?.]$/);
        expect(q.points.length).toBeGreaterThanOrEqual(3);
        expect(q.points.length).toBeLessThanOrEqual(4);
        for (const point of q.points) expect(point.length).toBeGreaterThan(20);
        expect(q.followUp.question).toMatch(/\?$/);
        expect(q.followUp.answer.length).toBeGreaterThan(80);
      }
    }
    expect(new Set(llmInterviewQuestions.map((q) => q.question)).size).toBe(62);
  });
  it('keeps the worked numbers consistent with the arithmetic', () => {
    // KV cache per token for Llama 3 8B and 70B, in 16-bit numbers.
    expect(2 * 32 * 8 * 128 * 2).toBe(128 * 1024);
    expect(2 * 80 * 8 * 128 * 2).toBe(320 * 1024);
    expect(lesson('llm-kv-memory').body).toContain('128 KiB per token');
    // Temperature example: logits 2, 1, 0 at T = 0.5.
    const softmax = (z: number[]) => {
      const e = z.map(Math.exp);
      const s = e.reduce((a, b) => a + b);
      return e.map((x) => x / s);
    };
    expect(softmax([4, 2, 0]).map((p) => p.toFixed(2))).toEqual(['0.87', '0.12', '0.02']);
    expect(softmax([2, 1, 0]).map((p) => p.toFixed(2))).toEqual(['0.67', '0.24', '0.09']);
    // RoPE example: the score depends only on the offset.
    expect(Math.cos(1.5 - 0.5)).toBeCloseTo(Math.cos(5.0 - 4.0));
    // Cross-entropy of a uniform guess over GPT-2's vocabulary.
    expect(Math.log(50257)).toBeCloseTo(10.82, 2);
    expect(lesson('llm-cross-entropy').body).toContain('ln 50,257 ≈ 10.8');
  });
  it('keeps interview questions unique across tracks and every identity unique', () => {
    expect(
      allInterviewQuestions.filter((q) => q.id.startsWith('dl-') || q.id.startsWith('llm-')),
    ).toEqual([...dlInterviewQuestions, ...llmInterviewQuestions]);
    const topicIds = [...topics, ...allTheoryLessons, ...codeTopics].map((t) => t.id);
    const ids = [...questions, ...allTheoryQuestions, ...codeQuestions].map((q) => q.id);
    expect(new Set(topicIds).size).toBe(topicIds.length);
    expect(new Set([...ids, ...interviewIds]).size).toBe(ids.length + interviewIds.length);
    const texts = allInterviewQuestions.map((q) => q.question);
    expect(new Set(texts).size).toBe(texts.length);
  });
});

describe('LLM review stays separate', () => {
  it('starts at the first lesson and leaves the deep learning track untouched', () => {
    expect(nextTheoryQuestion(emptyProgress(), [], undefined, now, lessons).id).toBe(
      'llm-attention-idea-1',
    );
    const p = answer(emptyProgress(), 'llm-rope-2', { correct: false });
    expect(theoryDue(p, now, lessons)).toEqual(['llm-rope']);
    expect(theoryDue(p, now, dlTrack.lessons)).toEqual([]);
    expect(theoryDue(p, now)).toEqual([]);
  });
  it('keeps a missed check due until it is later answered independently', () => {
    let p = answer(emptyProgress(), 'llm-kv-cache-1', { correct: false });
    p = answer(p, 'llm-kv-cache-2');
    expect(topicProgress(p, 'llm-kv-cache').needsReview).toBe(true);
    p = answer(p, 'llm-kv-cache-1');
    p = answer(p, 'llm-kv-cache-3');
    expect(topicProgress(p, 'llm-kv-cache').needsReview).toBe(false);
    expect(theoryMastery(p, 'llm-kv-cache')).toBe(100);
  });
  it('saves interview ratings for both tracks in curriculum order and round-trips them', () => {
    let p = setInterviewReady(emptyProgress(), 'llm-logprob-uses-iq2', true);
    p = setInterviewReady(p, 'dl-networks-iq1', true);
    p = setInterviewReady(p, 'llm-attention-idea-iq1', true);
    expect(p.interview).toEqual([
      'dl-networks-iq1',
      'llm-attention-idea-iq1',
      'llm-logprob-uses-iq2',
    ]);
    expect(p.attempts).toEqual([]);
    expect(parseProgress(JSON.stringify(p))).toEqual(p);
    expect(() =>
      parseProgress(JSON.stringify({ ...emptyProgress(), interview: ['llm-nope-iq1'] })),
    ).toThrow(/interview/);
  });
});
