import { describe, expect, it } from 'vitest';
import {
  evalsInterviewQuestions,
  evalsLessons,
  evalsModules,
  evalsQuestions,
} from '../src/data/evals-theory';
import {
  AIE_TOC,
  evalsArxivIds,
  evalsBooks,
  evalsFurtherReading,
  evalsReadings,
} from '../src/data/evals-theory-sources';
import { interviewTracks } from '../src/data/interview-tracks';
import {
  allInterviewQuestions,
  allTheoryLessons,
  allTheoryQuestions,
  evalsTrack,
  interviewIds,
  rlhfTrack,
} from '../src/data/theory-tracks';
import { codeQuestions, codeTopics } from '../src/data/code-tracks';
import { questions, topics } from '../src/data/curriculum';
import { emptyProgress, parseProgress, setInterviewReady } from '../src/lib/progress';
import { nextTheoryQuestion, theoryDue } from '../src/lib/theory-progress';
import { recordAttempt } from '../src/lib/progress';

const now = new Date('2026-11-29T12:00:00Z').getTime();
const of = (book: string) => evalsReadings.filter((r) => r.book === book);
const lesson = (id: string) => evalsLessons.find((l) => l.id === `evals-${id}`)!;

describe('evals sources', () => {
  it('maps every listed source unit to a lesson, and every lesson reading to a unit', () => {
    const units = evalsReadings.map((r) => r.id).sort();
    expect([...new Set(evalsLessons.flatMap((l) => l.readings))].sort()).toEqual(units);
    expect(new Set(units).size).toBe(units.length);
    for (const book of evalsBooks) expect(of(book.id).length).toBeGreaterThan(0);
    for (const r of evalsReadings) {
      expect(new URL(r.url).protocol).toBe('https:');
      expect(evalsBooks.some((b) => b.id === r.book)).toBe(true);
    }
  });
  it('maps the paid book by printed page from its public contents', () => {
    expect(of('huyen')).toHaveLength(23);
    for (const r of of('huyen')) {
      expect(r.url).toBe(AIE_TOC);
      const page = Number(r.label.match(/ · p\. (\d+)$/)![1]);
      const [from, to] = r.label.startsWith('Dataset Engineering')
        ? [363, 404]
        : r.label.startsWith('Evaluate AI Systems')
          ? [159, 210]
          : [113, 158];
      expect(page).toBeGreaterThanOrEqual(from);
      expect(page).toBeLessThanOrEqual(to);
    }
    expect(evalsBooks.find((b) => b.id === 'huyen')!.eyebrow).toMatch(/PAID BOOK/);
    expect(evalsTrack.libraryText).toMatch(/only what the author’s public chapter summaries say/);
  });
  it('links the key papers section by section to their PDF pages', () => {
    expect(Object.keys(evalsArxivIds)).toHaveLength(6);
    for (const [book, arxiv] of Object.entries(evalsArxivIds)) {
      expect(of(book).length).toBeGreaterThanOrEqual(4);
      for (const r of of(book)) {
        const page = Number(r.label.match(/p\. (\d+)$/)![1]);
        expect(r.url).toBe(`https://arxiv.org/pdf/${arxiv}#page=${page}`);
      }
    }
    expect(evalsFurtherReading.length).toBeGreaterThanOrEqual(3);
  });
});

describe('evals lessons', () => {
  it('has 28 lessons across the requested modules, in order, each with three checks', () => {
    expect(evalsLessons).toHaveLength(28);
    expect(evalsQuestions).toHaveLength(84);
    expect(evalsModules).toEqual([
      'Evaluation design',
      'Benchmark contamination',
      'LLM judges',
      'Statistics of eval deltas',
      'Overfitting the eval',
      'Synthetic data',
      'Deduplication and filtering',
    ]);
    for (const module of evalsModules)
      expect(evalsLessons.filter((l) => l.module === module).length).toBeGreaterThanOrEqual(3);
    const order = evalsLessons.map((l) => evalsModules.indexOf(l.module as never));
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    for (const l of evalsLessons) {
      expect(l.id).toMatch(/^evals-/);
      expect(l.objectives).toHaveLength(3);
      expect(l.body.length).toBeGreaterThan(300);
      expect(l.body.split('\n\n')).toHaveLength(2);
      expect(l.pitfall.length).toBeGreaterThan(60);
      for (const q of l.checks) {
        expect(new Set(q.options).size).toBe(3);
        expect(q.options[q.answer]).toBeTruthy();
        expect(q.explanation.length).toBeGreaterThan(40);
      }
    }
    expect(new Set(evalsQuestions.map((q) => q.prompt)).size).toBe(84);
  });
  it('gives no hint through the position or the length of the correct answer', () => {
    for (const i of [0, 1, 2])
      expect(evalsQuestions.filter((q) => q.answer === i).length).toBeGreaterThanOrEqual(19);
    const wrong = (q: (typeof evalsQuestions)[number]) =>
      q.options.filter((_, i) => i !== q.answer).map((o) => o.length);
    const right = (q: (typeof evalsQuestions)[number]) => q.options[q.answer].length;
    const share = (test: (q: (typeof evalsQuestions)[number]) => boolean) =>
      evalsQuestions.filter(test).length / evalsQuestions.length;
    expect(share((q) => right(q) > Math.max(...wrong(q)))).toBeLessThanOrEqual(0.6);
    expect(share((q) => right(q) < Math.min(...wrong(q)))).toBeLessThanOrEqual(0.6);
    for (const q of evalsQuestions)
      expect(right(q) / Math.max(...wrong(q)), q.id).toBeLessThanOrEqual(1.3);
  });
  it('gives every lesson two interview questions with model points and a follow-up', () => {
    expect(evalsInterviewQuestions).toHaveLength(56);
    for (const l of evalsLessons) {
      expect(l.interview!.map((q) => q.id)).toEqual([`${l.id}-iq1`, `${l.id}-iq2`]);
      for (const q of l.interview!) {
        expect(q.question).toMatch(/[?.]$/);
        expect(q.points.length).toBeGreaterThanOrEqual(3);
        expect(q.points.length).toBeLessThanOrEqual(4);
        for (const point of q.points) expect(point.length).toBeGreaterThan(20);
        expect(q.followUp.question).toMatch(/\?$/);
        expect(q.followUp.answer.length).toBeGreaterThan(80);
      }
    }
  });
  it('keeps the worked numbers consistent with the arithmetic', () => {
    const se = (p: number, n: number) => Math.sqrt((p * (1 - p)) / n);
    // Standard errors, and a cluster design effect of 1 + (5 − 1) × 0.5 = 3.
    expect(se(0.8, 500)).toBeCloseTo(0.0179, 4);
    expect(se(0.8, 2000)).toBeCloseTo(0.0089, 4);
    expect(Math.sqrt(3) * se(0.7, 500)).toBeCloseTo(0.0355, 4);
    // Unpaired against paired: 72 and 70 percent, 60 and 40 discordant pairs.
    const unpaired = Math.hypot(se(0.72, 1000), se(0.7, 1000));
    const paired = Math.sqrt((0.1 - 0.02 ** 2) / 1000);
    expect(0.02 / unpaired).toBeCloseTo(0.99, 2);
    expect(0.02 / paired).toBeCloseTo(2.0, 1);
    expect((60 - 40) ** 2 / (60 + 40)).toBe(4);
    // Resampling: Var(x) = 1/12 and E[σ²] = 1/6, limit two thirds.
    const variance = (k: number) => 1 / 12 + 1 / 6 / k;
    expect(1 - variance(2) / variance(1)).toBeCloseTo(1 / 3, 10);
    expect(1 - variance(4) / variance(1)).toBeCloseTo(1 / 2, 10);
    expect(1 - variance(6) / variance(1)).toBeCloseTo(5 / 9, 10);
    expect(1 - 1 / 12 / variance(1)).toBeCloseTo(2 / 3, 10);
    // Power: questions needed and the minimum detectable effect.
    const z = 1.96 + 0.8416;
    expect((z ** 2 * (1 / 9)) / 0.03 ** 2).toBeCloseTo(969, 0);
    expect((z ** 2 * (1 / 9)) / 0.01 ** 2).toBeCloseTo(8721, 0);
    expect(z * Math.sqrt(1 / 9 / 200)).toBeCloseTo(0.066, 3);
    // Multiple testing: 20 null tests, and the expected best of 20.
    expect(1 - 0.95 ** 20).toBeCloseTo(0.64, 2);
    expect(0.7 + 1.867 * se(0.7, 500)).toBeCloseTo(0.738, 3);
    expect(lesson('multiple-testing').body).toContain('1.87 for 20');
    // Contamination mixture, Cohen’s kappa and Elo-style win rates.
    expect(0.8 * 0.6 + 0.2 * 0.95).toBeCloseTo(0.67, 10);
    expect((0.85 - 0.82) / (1 - 0.82)).toBeCloseTo(0.17, 2);
    expect((170 + 8) / 200).toBe(0.89);
    const win = (gap: number) => 1 / (1 + 10 ** (-gap / 400));
    expect(win(100)).toBeCloseTo(0.64, 2);
    expect(win(15)).toBeCloseTo(0.52, 2);
    // MinHash with 14 bands of 8 hashes.
    const found = (s: number) => 1 - (1 - s ** 8) ** 14;
    expect(found(0.5)).toBeCloseTo(0.05, 2);
    expect(found(0.75)).toBeCloseTo(0.77, 2);
    expect(found(0.8)).toBeCloseTo(0.92, 2);
    expect(found(0.9)).toBeGreaterThan(0.999);
  });
  it('computes the expected maximum of standard normals it quotes', () => {
    const expectedMax = (n: number) => {
      let total = 0;
      let cdf = 0;
      const dx = 0.001;
      for (let x = -8; x < 8; x += dx) {
        const pdf = Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI);
        cdf += pdf * dx;
        total += x * n * pdf * cdf ** (n - 1) * dx;
      }
      return total;
    };
    expect(expectedMax(10)).toBeCloseTo(1.54, 1);
    expect(expectedMax(20)).toBeCloseTo(1.87, 1);
    expect(expectedMax(50)).toBeCloseTo(2.25, 1);
    expect(expectedMax(100)).toBeCloseTo(2.51, 1);
  });
});

describe('evals track in the app', () => {
  it('is registered once, with unique identities and interview questions', () => {
    expect(interviewTracks.map((t) => t.id)).toEqual([
      'dl',
      'llm',
      'rl',
      'rlhf',
      'evals',
      'systems',
    ]);
    expect(interviewTracks.every((t) => t.track.id === t.id)).toBe(true);
    const topicIds = [...topics, ...allTheoryLessons, ...codeTopics].map((t) => t.id);
    const ids = [...questions, ...allTheoryQuestions, ...codeQuestions].map((q) => q.id);
    expect(new Set(topicIds).size).toBe(topicIds.length);
    expect(new Set([...ids, ...interviewIds]).size).toBe(ids.length + interviewIds.length);
    const texts = allInterviewQuestions.map((q) => q.question);
    expect(new Set(texts).size).toBe(texts.length);
  });
  it('keeps its review and interview ratings separate from other tracks', () => {
    expect(nextTheoryQuestion(emptyProgress(), [], undefined, now, evalsTrack.lessons).id).toBe(
      'evals-why-evals-1',
    );
    const p = recordAttempt(emptyProgress(), {
      questionId: 'evals-power-2',
      topicId: 'evals-power',
      correct: false,
      assisted: false,
      at: now,
    });
    expect(theoryDue(p, now, evalsTrack.lessons)).toEqual(['evals-power']);
    expect(theoryDue(p, now, rlhfTrack.lessons)).toEqual([]);
    let rated = setInterviewReady(emptyProgress(), 'evals-power-iq1', true);
    rated = setInterviewReady(rated, 'rlhf-dpo-iq1', true);
    expect(rated.interview).toEqual(['rlhf-dpo-iq1', 'evals-power-iq1']);
    expect(parseProgress(JSON.stringify(rated))).toEqual(rated);
  });
});
