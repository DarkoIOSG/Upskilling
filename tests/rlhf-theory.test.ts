import { describe, expect, it } from 'vitest';
import {
  rlhfInterviewQuestions,
  rlhfLessons,
  rlhfModules,
  rlhfQuestions,
} from '../src/data/rlhf-theory';
import {
  keyArxivIds,
  RLHF_BOOK,
  rlhfBooks,
  rlhfFurtherReading,
  rlhfReadings,
} from '../src/data/rlhf-theory-sources';
import {
  allInterviewQuestions,
  allTheoryLessons,
  allTheoryQuestions,
  interviewIds,
  rlhfTrack,
  rlTrack,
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
    topicId: rlhfQuestions.find((q) => q.id === id)!.lessonId,
    correct: true,
    assisted: false,
    at: now,
    ...overrides,
  });
const lesson = (id: string) => rlhfLessons.find((l) => l.id === id)!;
const of = (book: string) => rlhfReadings.filter((r) => r.book === book);
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

describe('RLHF sources', () => {
  it('maps every listed source unit to a lesson, and every lesson reading to a unit', () => {
    const units = rlhfReadings.map((r) => r.id).sort();
    const used = [...new Set(rlhfLessons.flatMap((l) => l.readings))].sort();
    expect(used).toEqual(units);
    expect(new Set(units).size).toBe(units.length);
    for (const book of rlhfBooks) expect(of(book.id).length).toBeGreaterThan(0);
    for (const r of rlhfReadings) {
      expect(new URL(r.url).protocol).toBe('https:');
      expect(rlhfBooks.some((b) => b.id === r.book)).toBe(true);
    }
  });
  it('links Lambert’s book by chapter section, without chapter numbers', () => {
    const units = of('lambert');
    expect(units).toHaveLength(46);
    for (const r of units) {
      expect(r.url).toMatch(new RegExp(`^${RLHF_BOOK}c/\\d\\d-[a-z-]+#.+`));
      expect(r.label).toMatch(/^[A-Z][^·]+ · .+/);
      expect(r.label).not.toMatch(/^Chapter \d/);
    }
    expect(rlhfReadings.find((r) => r.id === 'lambert:bradley-terry')!.url).toBe(
      `${RLHF_BOOK}c/05-reward-models#training-a-bradley-terry-reward-model`,
    );
  });
  it('links the six requested papers section by section to their PDF pages', () => {
    expect(Object.keys(keyArxivIds).sort()).toEqual(
      ['cai', 'dpo', 'instructgpt', 'lora', 'qlora', 'tulu3'].sort(),
    );
    for (const [book, arxiv] of Object.entries(keyArxivIds)) {
      const units = of(book);
      expect(units.length).toBeGreaterThanOrEqual(3);
      expect(rlhfBooks.find((b) => b.id === book)!.eyebrow).toMatch(/KEY PAPER/);
      for (const r of units) {
        const page = Number(r.label.match(/p\. (\d+)$/)![1]);
        expect(r.url).toBe(`https://arxiv.org/pdf/${arxiv}#page=${page}`);
      }
    }
    expect(rlhfBooks.find((b) => b.id === 'lora')!.short).toBe('LoRA');
    expect(rlhfBooks.find((b) => b.id === 'instructgpt')!.short).toBe('InstructGPT');
    expect(rlhfTrack.further!.eyebrow).toBe('OPTIONAL · FREE');
    expect(rlhfFurtherReading.length).toBeGreaterThanOrEqual(3);
  });
});

describe('RLHF lessons', () => {
  it('has 27 lessons across the 8 requested modules, in order, each with three checks', () => {
    expect(rlhfLessons).toHaveLength(27);
    expect(rlhfQuestions).toHaveLength(81);
    expect(rlhfModules).toEqual([
      'Instruction tuning',
      'Reward models',
      'PPO for LLMs',
      'KL penalties',
      'Rejection sampling',
      'Direct alignment',
      'Reward hacking',
      'LoRA and QLoRA',
    ]);
    for (const module of rlhfModules)
      expect(rlhfLessons.filter((l) => l.module === module).length).toBeGreaterThanOrEqual(2);
    const order = rlhfLessons.map((l) => rlhfModules.indexOf(l.module as never));
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    for (const l of rlhfLessons) {
      expect(l.id).toMatch(/^rlhf-/);
      expect(l.objectives).toHaveLength(3);
      expect(l.body.length).toBeGreaterThan(300);
      expect(l.body.split('\n\n')).toHaveLength(2);
      expect(new Set([l.simple, l.example, l.steps.join(' ')])).toHaveLength(3);
      expect(l.pitfall.length).toBeGreaterThan(60);
      for (const q of l.checks) {
        expect(q.lessonId).toBe(l.id);
        expect(new Set(q.options).size).toBe(3);
        expect(q.options[q.answer]).toBeTruthy();
        expect(q.explanation.length).toBeGreaterThan(40);
      }
    }
    expect(new Set(rlhfQuestions.map((q) => q.prompt)).size).toBe(81);
  });
  it('does not always put the correct answer in the same position', () => {
    const positions = [0, 1, 2].map((i) => rlhfQuestions.filter((q) => q.answer === i).length);
    for (const n of positions) expect(n).toBeGreaterThanOrEqual(18);
    const patterns = new Set(rlhfLessons.map((l) => l.checks.map((q) => q.answer).join('')));
    expect(patterns.size).toBeGreaterThan(8);
  });
  it('does not make the correct answer stand out by length', () => {
    const longestWrong = (q: (typeof rlhfQuestions)[number]) =>
      Math.max(...q.options.filter((_, i) => i !== q.answer).map((o) => o.length));
    const longest = rlhfQuestions.filter((q) => q.options[q.answer].length > longestWrong(q));
    expect(longest.length / rlhfQuestions.length).toBeLessThanOrEqual(0.6);
    for (const q of rlhfQuestions)
      expect(q.options[q.answer].length / longestWrong(q), q.id).toBeLessThanOrEqual(1.3);
  });
  it('gives every lesson two interview questions with model points and a follow-up', () => {
    expect(rlhfInterviewQuestions).toHaveLength(54);
    for (const l of rlhfLessons) {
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
    expect(new Set(rlhfInterviewQuestions.map((q) => q.question)).size).toBe(54);
  });
  it('keeps the worked numbers consistent with the arithmetic', () => {
    // Bradley–Terry: rewards 2.0 and 0.5.
    expect(sigmoid(1.5)).toBeCloseTo(0.82, 2);
    expect(-Math.log(sigmoid(1.5))).toBeCloseTo(0.2, 2);
    expect(-Math.log(sigmoid(-1.5))).toBeCloseTo(1.7, 1);
    // A ranking of K = 4 responses gives K(K − 1)/2 pairs.
    expect((4 * 3) / 2).toBe(6);
    // RLOO and GRPO advantages for rewards 1, 0, 0, 1.
    const r = [1, 0, 0, 1];
    const loo = r.map((x, i) => x - (r.reduce((a, b) => a + b) - r[i]) / 3);
    expect(loo[0]).toBeCloseTo(2 / 3, 10);
    expect(loo[1]).toBeCloseTo(-2 / 3, 10);
    const mean = r.reduce((a, b) => a + b) / 4;
    const std = Math.sqrt(r.reduce((a, b) => a + (b - mean) ** 2, 0) / 4);
    expect((1 - mean) / std).toBeCloseTo(1, 10);
    // Per-token KL penalty: probabilities 0.4 and 0.2, β = 0.05.
    expect(0.05 * Math.log(2)).toBeCloseTo(0.035, 3);
    // Best-of-n KL = log n − (n − 1)/n.
    const kl = (n: number) => Math.log(n) - (n - 1) / n;
    expect(kl(4)).toBeCloseTo(0.64, 2);
    expect(kl(16)).toBeCloseTo(1.84, 2);
    expect(kl(64)).toBeCloseTo(3.17, 2);
    expect(lesson('rlhf-best-of-n').body).toContain('log n − (n − 1)/n');
    // DPO: log-ratios +0.5 and −0.5, β = 0.1.
    expect(-Math.log(sigmoid(0.1 * (0.5 - -0.5)))).toBeCloseTo(0.64, 2);
    // IPO target margin 1/(2τ) with τ = 0.1, and DPO loss at a gap of 2.
    expect(1 / (2 * 0.1)).toBeCloseTo(5, 10);
    expect(-Math.log(sigmoid(0.1 * 2))).toBeCloseTo(0.6, 2);
    // LoRA parameters for a 4,096 × 4,096 matrix at rank 8.
    expect(8 * (4096 + 4096)).toBe(65536);
    expect((4096 * 4096) / 65536).toBe(256);
    // QLoRA: a 65B model in 16-bit and in 4-bit.
    expect((65e9 * 2) / 1e9).toBe(130);
    expect((65e9 * 0.5) / 1e9).toBe(32.5);
  });
  it('keeps interview questions unique across tracks and every identity unique', () => {
    expect(allInterviewQuestions.filter((q) => q.id.startsWith('rlhf-'))).toEqual(
      rlhfInterviewQuestions,
    );
    const topicIds = [...topics, ...allTheoryLessons, ...codeTopics].map((t) => t.id);
    const ids = [...questions, ...allTheoryQuestions, ...codeQuestions].map((q) => q.id);
    expect(new Set(topicIds).size).toBe(topicIds.length);
    expect(new Set([...ids, ...interviewIds]).size).toBe(ids.length + interviewIds.length);
    const texts = allInterviewQuestions.map((q) => q.question);
    expect(new Set(texts).size).toBe(texts.length);
  });
});

describe('RLHF review stays separate', () => {
  it('starts at the first lesson and leaves the RL track untouched', () => {
    expect(nextTheoryQuestion(emptyProgress(), [], undefined, now, rlhfTrack.lessons).id).toBe(
      'rlhf-post-training-1',
    );
    const p = answer(emptyProgress(), 'rlhf-dpo-2', { correct: false });
    expect(theoryDue(p, now, rlhfTrack.lessons)).toEqual(['rlhf-dpo']);
    expect(theoryDue(p, now, rlTrack.lessons)).toEqual([]);
    expect(theoryDue(p, now)).toEqual([]);
  });
  it('keeps a missed check due until it is later answered independently', () => {
    let p = answer(emptyProgress(), 'rlhf-lora-1', { correct: false });
    p = answer(p, 'rlhf-lora-2');
    expect(topicProgress(p, 'rlhf-lora').needsReview).toBe(true);
    p = answer(p, 'rlhf-lora-1');
    p = answer(p, 'rlhf-lora-3');
    expect(topicProgress(p, 'rlhf-lora').needsReview).toBe(false);
    expect(theoryMastery(p, 'rlhf-lora')).toBe(100);
  });
  it('saves interview ratings with the other tracks in curriculum order and round-trips them', () => {
    let p = setInterviewReady(emptyProgress(), 'rlhf-peft-practice-iq2', true);
    p = setInterviewReady(p, 'rl-rl-problem-iq1', true);
    p = setInterviewReady(p, 'rlhf-post-training-iq1', true);
    expect(p.interview).toEqual([
      'rl-rl-problem-iq1',
      'rlhf-post-training-iq1',
      'rlhf-peft-practice-iq2',
    ]);
    expect(p.attempts).toEqual([]);
    expect(parseProgress(JSON.stringify(p))).toEqual(p);
    expect(() =>
      parseProgress(JSON.stringify({ ...emptyProgress(), interview: ['rlhf-nope-iq1'] })),
    ).toThrow(/interview/);
  });
});
