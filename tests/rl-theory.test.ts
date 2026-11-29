import { describe, expect, it } from 'vitest';
import { rlInterviewQuestions, rlLessons, rlModules, rlQuestions } from '../src/data/rl-theory';
import {
  rlBooks,
  rlFurtherReading,
  rlReadings,
  SB_PAGE_OFFSET,
  SB_PDF,
  SPINNING_UP,
} from '../src/data/rl-theory-sources';
import {
  allInterviewQuestions,
  allTheoryLessons,
  allTheoryQuestions,
  backendTrack,
  databaseTrack,
  dlTrack,
  evalsTrack,
  interviewIds,
  llmTrack,
  mathTrack,
  rlTrack,
  rlhfTrack,
  systemsTrack,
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
    topicId: rlQuestions.find((q) => q.id === id)!.lessonId,
    correct: true,
    assisted: false,
    at: now,
    ...overrides,
  });
const lesson = (id: string) => rlLessons.find((l) => l.id === id)!;
const of = (book: string) => rlReadings.filter((r) => r.book === book);

describe('RL sources', () => {
  it('maps every listed source unit to a lesson, and every lesson reading to a unit', () => {
    const units = rlReadings.map((r) => r.id).sort();
    const used = [...new Set(rlLessons.flatMap((l) => l.readings))].sort();
    expect(used).toEqual(units);
    expect(new Set(units).size).toBe(units.length);
    for (const book of rlBooks) expect(of(book.id).length).toBeGreaterThan(0);
    for (const r of rlReadings) {
      expect(rlBooks.some((b) => b.id === r.book)).toBe(true);
      // Only the authors’ site for Sutton and Barto is plain HTTP; its HTTPS
      // certificate does not validate.
      const url = new URL(r.url);
      if (r.book === 'sutton-barto') expect(url.origin).toBe('http://incompleteideas.net');
      else expect(url.protocol).toBe('https:');
    }
  });
  it('maps Sutton and Barto chapters 1 to 6 and 9 to 13 by section, with PDF and printed pages', () => {
    const sb = of('sutton-barto');
    expect(sb).toHaveLength(46);
    const chapters = new Set(sb.map((r) => Number(r.id.slice(3).split('.')[0])));
    for (const c of [1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13]) expect(chapters.has(c)).toBe(true);
    for (const c of [7, 8]) expect(chapters.has(c)).toBe(false);
    const pdfPages = sb.map((r) => Number(r.url.split('#page=')[1]));
    expect([...pdfPages].sort((a, b) => a - b)).toEqual(pdfPages);
    for (const r of sb) {
      const pdf = Number(r.url.split('#page=')[1]);
      expect(r.url).toBe(`${SB_PDF}#page=${pdf}`);
      expect(r.label).toMatch(new RegExp(`· p\\. ${pdf - SB_PAGE_OFFSET}$`));
      expect(r.label.startsWith(`${r.id.slice(3)} · `)).toBe(true);
    }
    // Spot checks against the PDF: 13.5 starts on PDF page 353, printed 331.
    expect(rlReadings.find((r) => r.id === 'sb:13.5')!.label).toBe(
      '13.5 · Actor–Critic Methods · p. 331',
    );
  });
  it('never repeats a source’s name in a lesson’s reading link, in any track', () => {
    // Lessons show “short · label”, so a label must not start with the short name.
    for (const track of [
      databaseTrack,
      backendTrack,
      mathTrack,
      dlTrack,
      llmTrack,
      rlTrack,
      rlhfTrack,
      evalsTrack,
      systemsTrack,
    ])
      for (const r of track.readings) {
        const short = track.books.find((b) => b.id === r.book)!.short;
        expect(r.label.startsWith(`${short} ·`), `${track.id} ${r.id}`).toBe(false);
      }
  });
  it('links Spinning Up by section and the PPO and GAE papers by page', () => {
    for (const r of of('spinning-up')) expect(r.url.startsWith(SPINNING_UP)).toBe(true);
    expect(rlReadings.find((r) => r.id === 'su:baselines')!.url).toBe(
      `${SPINNING_UP}spinningup/rl_intro3.html#baselines-in-policy-gradients`,
    );
    for (const [book, arxiv] of [
      ['ppo', '1707.06347'],
      ['gae', '1506.02438'],
    ]) {
      for (const r of of(book)) {
        const page = Number(r.label.match(/p\. (\d+)$/)![1]);
        expect(r.url).toBe(`https://arxiv.org/pdf/${arxiv}#page=${page}`);
      }
    }
    expect(rlReadings.find((r) => r.id === 'ppo:3')!.url).toMatch(/#page=3$/);
    expect(rlTrack.libraryTitle).toBeUndefined();
    expect(rlTrack.further!.eyebrow).toBe('OPTIONAL · FREE');
    expect(rlFurtherReading.length).toBeGreaterThanOrEqual(3);
  });
});

describe('RL lessons', () => {
  it('has 30 lessons across the 8 requested modules, in order, each with three checks', () => {
    expect(rlLessons).toHaveLength(30);
    expect(rlQuestions).toHaveLength(90);
    expect(rlModules).toEqual([
      'MDPs',
      'Bellman equations',
      'Policy gradients',
      'Baselines and variance',
      'Actor-critic',
      'TRPO and PPO',
      'On- and off-policy',
      'Exploration',
    ]);
    for (const module of rlModules)
      expect(rlLessons.filter((l) => l.module === module).length).toBeGreaterThanOrEqual(3);
    const order = rlLessons.map((l) => rlModules.indexOf(l.module as never));
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    for (const l of rlLessons) {
      expect(l.id).toMatch(/^rl-/);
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
    expect(new Set(rlQuestions.map((q) => q.prompt)).size).toBe(90);
  });
  it('does not always put the correct answer in the same position', () => {
    const positions = [0, 1, 2].map((i) => rlQuestions.filter((q) => q.answer === i).length);
    for (const n of positions) expect(n).toBeGreaterThanOrEqual(20);
    const patterns = new Set(rlLessons.map((l) => l.checks.map((q) => q.answer).join('')));
    expect(patterns.size).toBeGreaterThan(8);
  });
  it('does not make the correct answer stand out by length', () => {
    const longestWrong = (q: (typeof rlQuestions)[number]) =>
      Math.max(...q.options.filter((_, i) => i !== q.answer).map((o) => o.length));
    const longest = rlQuestions.filter((q) => q.options[q.answer].length > longestWrong(q));
    expect(longest.length / rlQuestions.length).toBeLessThanOrEqual(0.6);
    for (const q of rlQuestions)
      expect(q.options[q.answer].length / longestWrong(q), q.id).toBeLessThanOrEqual(1.3);
  });
  it('gives every lesson two interview questions with model points and a follow-up', () => {
    expect(rlInterviewQuestions).toHaveLength(60);
    for (const l of rlLessons) {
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
    expect(new Set(rlInterviewQuestions.map((q) => q.question)).size).toBe(60);
  });
  it('keeps the worked numbers consistent with the arithmetic', () => {
    // Discounted return: rewards 2, 2, 2 with γ = 0.5.
    expect(2 + 0.5 * 2 + 0.25 * 2).toBe(3.5);
    // Two-state loop with γ = 0.9: v(A) = 1 / (1 − 0.81).
    expect(1 / (1 - 0.81)).toBeCloseTo(5.26, 2);
    expect(lesson('rl-bellman-expectation').example).toContain('≈ 5.26');
    // GAE backward recursion with γ = 1, λ = 0.5 and TD errors 2, −1, 4.
    const deltas = [2, -1, 4];
    let next = 0;
    const adv = deltas.map(() => 0);
    for (let t = deltas.length - 1; t >= 0; t--) next = adv[t] = deltas[t] + 0.5 * next;
    expect(adv).toEqual([2.5, 1, 4]);
    // UCB with c = 1 at t = 105.
    expect(1 + Math.sqrt(Math.log(105) / 100)).toBeCloseTo(1.22, 2);
    expect(0.8 + Math.sqrt(Math.log(105) / 5)).toBeCloseTo(1.76, 1);
    // Entropy of (0.97, 0.01, 0.01, 0.01) in nats.
    const h = -[0.97, 0.01, 0.01, 0.01].reduce((s, p) => s + p * Math.log(p), 0);
    expect(h).toBeCloseTo(0.17, 2);
    // Importance ratio over two steps and its growth over 50.
    expect((0.9 / 0.5) * (0.8 / 0.5)).toBeCloseTo(2.88, 10);
    expect(2.88 ** 25).toBeGreaterThan(1e11);
    // Gaussian policy: ∂ log π / ∂μ = (a − μ) / σ².
    expect((0.7 - 0.2) / 0.5 ** 2).toBeCloseTo(2, 10);
    // PPO clipping with ε = 0.2.
    const clip = (r: number, a: number) => Math.min(r * a, Math.min(Math.max(r, 0.8), 1.2) * a);
    expect(clip(1.3, 2)).toBeCloseTo(2.4, 10);
    expect(clip(1.3, -2)).toBeCloseTo(-2.6, 10);
  });
  it('keeps interview questions unique across tracks and every identity unique', () => {
    expect(allInterviewQuestions.filter((q) => q.id.startsWith('rl-'))).toEqual(
      rlInterviewQuestions,
    );
    const topicIds = [...topics, ...allTheoryLessons, ...codeTopics].map((t) => t.id);
    const ids = [...questions, ...allTheoryQuestions, ...codeQuestions].map((q) => q.id);
    expect(new Set(topicIds).size).toBe(topicIds.length);
    expect(new Set([...ids, ...interviewIds]).size).toBe(ids.length + interviewIds.length);
    const texts = allInterviewQuestions.map((q) => q.question);
    expect(new Set(texts).size).toBe(texts.length);
  });
});

describe('RL review stays separate', () => {
  it('starts at the first lesson and leaves the other tracks untouched', () => {
    expect(nextTheoryQuestion(emptyProgress(), [], undefined, now, rlTrack.lessons).id).toBe(
      'rl-rl-problem-1',
    );
    const p = answer(emptyProgress(), 'rl-gae-2', { correct: false });
    expect(theoryDue(p, now, rlTrack.lessons)).toEqual(['rl-gae']);
    expect(theoryDue(p, now, llmTrack.lessons)).toEqual([]);
    expect(theoryDue(p, now)).toEqual([]);
  });
  it('keeps a missed check due until it is later answered independently', () => {
    let p = answer(emptyProgress(), 'rl-ppo-clip-1', { correct: false });
    p = answer(p, 'rl-ppo-clip-2');
    expect(topicProgress(p, 'rl-ppo-clip').needsReview).toBe(true);
    p = answer(p, 'rl-ppo-clip-1');
    p = answer(p, 'rl-ppo-clip-3');
    expect(topicProgress(p, 'rl-ppo-clip').needsReview).toBe(false);
    expect(theoryMastery(p, 'rl-ppo-clip')).toBe(100);
  });
  it('saves interview ratings with the other tracks in curriculum order and round-trips them', () => {
    let p = setInterviewReady(emptyProgress(), 'rl-intrinsic-iq2', true);
    p = setInterviewReady(p, 'llm-attention-idea-iq1', true);
    p = setInterviewReady(p, 'rl-rl-problem-iq1', true);
    expect(p.interview).toEqual([
      'llm-attention-idea-iq1',
      'rl-rl-problem-iq1',
      'rl-intrinsic-iq2',
    ]);
    expect(p.attempts).toEqual([]);
    expect(parseProgress(JSON.stringify(p))).toEqual(p);
    expect(() =>
      parseProgress(JSON.stringify({ ...emptyProgress(), interview: ['rl-nope-iq1'] })),
    ).toThrow(/interview/);
  });
});
