import { describe, expect, it } from 'vitest';
import {
  systemsInterviewQuestions,
  systemsLessons,
  systemsModules,
  systemsQuestions,
} from '../src/data/systems-theory';
import {
  PLAYBOOK,
  systemsArxivIds,
  systemsBooks,
  systemsFurtherReading,
  systemsReadings,
} from '../src/data/systems-theory-sources';
import { interviewTracks } from '../src/data/interview-tracks';
import { evalsTrack, systemsTrack } from '../src/data/theory-tracks';
import {
  emptyProgress,
  parseProgress,
  recordAttempt,
  setInterviewReady,
} from '../src/lib/progress';
import { nextTheoryQuestion, theoryDue } from '../src/lib/theory-progress';

const now = new Date('2026-11-29T12:00:00Z').getTime();
const of = (book: string) => systemsReadings.filter((r) => r.book === book);

describe('LLM systems sources', () => {
  it('maps every listed source unit to a lesson, and every lesson reading to a unit', () => {
    const units = systemsReadings.map((r) => r.id).sort();
    expect([...new Set(systemsLessons.flatMap((l) => l.readings))].sort()).toEqual(units);
    expect(new Set(units).size).toBe(units.length);
    for (const book of systemsBooks) expect(of(book.id).length).toBeGreaterThan(0);
    for (const r of systemsReadings) expect(new URL(r.url).protocol).toBe('https:');
  });
  it('maps the playbook by section and the papers by PDF page', () => {
    expect(of('playbook')).toHaveLength(22);
    for (const r of of('playbook')) {
      expect(r.url).toBe(PLAYBOOK);
      expect(r.label).toMatch(/^Section · /);
    }
    expect(Object.keys(systemsArxivIds)).toHaveLength(7);
    for (const [book, arxiv] of Object.entries(systemsArxivIds)) {
      expect(of(book).length).toBeGreaterThanOrEqual(3);
      for (const r of of(book)) {
        const page = Number(r.label.match(/p\. (\d+)$/)![1]);
        expect(r.url).toBe(`https://arxiv.org/pdf/${arxiv}#page=${page}`);
      }
    }
    expect(systemsFurtherReading.length).toBeGreaterThanOrEqual(3);
  });
  it('is marked optional, for senior roles', () => {
    const entry = interviewTracks.find((t) => t.id === 'systems')!;
    expect(entry.optional).toBe('OPTIONAL · FOR SENIOR ROLES');
    expect(entry.tagline).toBe('Optional · senior roles');
    expect(systemsTrack.eyebrow).toBe('OPTIONAL · FOR SENIOR ROLES');
    expect(interviewTracks.filter((t) => t.optional).map((t) => t.id)).toEqual(['systems']);
  });
});

describe('LLM systems lessons', () => {
  it('has 17 lessons across the requested modules, in order, each with three checks', () => {
    expect(systemsLessons).toHaveLength(17);
    expect(systemsQuestions).toHaveLength(51);
    expect(systemsModules).toEqual([
      'Training memory',
      'ZeRO and FSDP',
      'Model parallelism',
      'Mixed precision',
      'vLLM serving',
      'Throughput and latency',
    ]);
    for (const module of systemsModules)
      expect(systemsLessons.filter((l) => l.module === module).length).toBeGreaterThanOrEqual(2);
    const order = systemsLessons.map((l) => systemsModules.indexOf(l.module as never));
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    for (const l of systemsLessons) {
      expect(l.id).toMatch(/^systems-/);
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
    expect(new Set(systemsQuestions.map((q) => q.prompt)).size).toBe(51);
  });
  it('gives no hint through the position or the length of the correct answer', () => {
    for (const i of [0, 1, 2])
      expect(systemsQuestions.filter((q) => q.answer === i).length).toBeGreaterThanOrEqual(11);
    const wrong = (q: (typeof systemsQuestions)[number]) =>
      q.options.filter((_, i) => i !== q.answer).map((o) => o.length);
    const right = (q: (typeof systemsQuestions)[number]) => q.options[q.answer].length;
    const share = (test: (q: (typeof systemsQuestions)[number]) => boolean) =>
      systemsQuestions.filter(test).length / systemsQuestions.length;
    expect(share((q) => right(q) > Math.max(...wrong(q)))).toBeLessThanOrEqual(0.6);
    expect(share((q) => right(q) < Math.min(...wrong(q)))).toBeLessThanOrEqual(0.6);
    for (const q of systemsQuestions)
      expect(right(q) / Math.max(...wrong(q)), q.id).toBeLessThanOrEqual(1.3);
  });
  it('gives every lesson two interview questions with model points and a follow-up', () => {
    expect(systemsInterviewQuestions).toHaveLength(34);
    for (const l of systemsLessons) {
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
    // Model states: 16 bytes per parameter, for 7B and 70B over 64 GPUs.
    expect(7 * 16).toBe(112);
    expect((70 * 16) / 64).toBe(17.5);
    // ZeRO for 7.5B parameters over 64 GPUs.
    const [psi, n] = [7.5, 64];
    expect(16 * psi).toBe(120);
    expect(4 * psi + (12 * psi) / n).toBeCloseTo(31.4, 1);
    expect(2 * psi + (14 * psi) / n).toBeCloseTo(16.6, 1);
    expect((16 * psi) / n).toBeCloseTo(1.9, 1);
    // Pipeline bubble (p − 1)/m.
    expect((4 - 1) / 8).toBe(0.375);
    expect((4 - 1) / 32).toBeCloseTo(0.094, 3);
    expect((8 - 1) / 128).toBeCloseTo(0.055, 3);
    // FP16: 11 significant bits, so half a spacing above 1 is 2⁻¹¹.
    expect(0.0003).toBeLessThan(2 ** -11);
    expect(2e-8).toBeLessThan(2 ** -24 / 2);
    expect(2e-8 * 1024).toBeGreaterThan(2 ** -24);
    // KV cache of OPT-13B, and 300 of 2,048 reserved tokens in use.
    expect(2 * 5120 * 40 * 2).toBe(819200);
    expect((819200 * 2048) / 1e9).toBeCloseTo(1.68, 2);
    expect(1 - 300 / 2048).toBeCloseTo(0.85, 2);
    expect(Math.ceil(300 / 16)).toBe(19);
    // Latency, Little’s law, chunked prefill, DistServe’s rates, speculation.
    expect(0.4 + 0.03 * 300).toBeCloseTo(9.4, 10);
    expect(8 * 9.4).toBeCloseTo(75.2, 10);
    expect(Math.ceil(3000 / (512 - 60))).toBe(7);
    expect(Math.min(2 * 5.6, 10) / 3).toBeCloseTo(3.3, 1);
    expect(10 / 3 / 1.6).toBeCloseTo(2.1, 1);
    expect((1 - 0.8 ** 5) / (1 - 0.8)).toBeCloseTo(3.36, 2);
  });
});

describe('LLM systems track in the app', () => {
  it('keeps its review and interview ratings separate from other tracks', () => {
    expect(nextTheoryQuestion(emptyProgress(), [], undefined, now, systemsTrack.lessons).id).toBe(
      'systems-training-memory-1',
    );
    const p = recordAttempt(emptyProgress(), {
      questionId: 'systems-zero-1',
      topicId: 'systems-zero',
      correct: false,
      assisted: false,
      at: now,
    });
    expect(theoryDue(p, now, systemsTrack.lessons)).toEqual(['systems-zero']);
    expect(theoryDue(p, now, evalsTrack.lessons)).toEqual([]);
    let rated = setInterviewReady(emptyProgress(), 'systems-zero-iq1', true);
    rated = setInterviewReady(rated, 'evals-power-iq1', true);
    expect(rated.interview).toEqual(['evals-power-iq1', 'systems-zero-iq1']);
    expect(parseProgress(JSON.stringify(rated))).toEqual(rated);
  });
});
