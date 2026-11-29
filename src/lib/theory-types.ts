export interface TheoryCheck {
  id: string;
  lessonId: string;
  prompt: string;
  options: [string, string, string];
  answer: number;
  explanation: string;
}

// An open interview question: the learner answers aloud, then compares with the
// points a strong answer covers and a likely follow-up. Self-rated only.
export interface InterviewQuestion {
  id: string;
  lessonId: string;
  question: string;
  points: string[];
  followUp: { question: string; answer: string };
}

export interface TheoryLesson {
  id: string;
  title: string;
  module: string;
  readings: string[];
  objectives: string[];
  body: string;
  simple: string;
  example: string;
  steps: [string, string, string];
  pitfall: string;
  checks: TheoryCheck[];
  interview?: InterviewQuestion[];
}

export interface TheoryReading {
  id: string;
  book: string;
  label: string;
  url: string;
}

export interface TheoryBook {
  id: string;
  title: string;
  authors: string;
  url: string;
  description: string;
  license: string;
  licenseUrl: string;
  licenseLabel: string;
  // Short name used in "Read the source" links, and the main link text.
  short: string;
  linkLabel: string;
  // Books carry the concepts; guides are official docs; references are papers
  // and notes that fill a gap.
  kind: 'book' | 'guide' | 'reference';
  // Replaces the default label above the title, for example for a paid book.
  eyebrow?: string;
}

// Everything a theory screen needs: lessons, sources and the track's wording.
export interface TheoryTrackConfig {
  id: 'database' | 'backend' | 'math' | 'dl' | 'llm' | 'rl' | 'rlhf' | 'evals' | 'systems';
  lessons: TheoryLesson[];
  modules: readonly string[];
  books: readonly TheoryBook[];
  readings: TheoryReading[];
  eyebrow: string;
  title: [string, string];
  searchPlaceholder: string;
  // Heading above libraryText; defaults to a free reading library.
  libraryTitle?: string;
  libraryText: string;
  references?: { title: string; text: string; links: { label: string; url: string }[] };
  further?: {
    eyebrow?: string;
    title: string;
    text: string;
    items: { title: string; authors: string; url: string; why: string }[];
  };
  bridge: { title: string; text: string; action: string };
}

export type CheckInput = [
  prompt: string,
  options: [string, string, string],
  answer: number,
  explanation: string,
];

export type InterviewInput = [
  question: string,
  points: string[],
  followUp: string,
  followUpAnswer: string,
];

// Questions are written with options in whatever order reads naturally. To keep
// the correct answer from settling in one position, balanced banks rotate each
// question's options by an amount derived from its stable id (FNV-1a hash), so
// the order never changes between visits and shows no repeating pattern.
export function balanceOptions<T extends { options: [string, string, string]; answer: number }>(
  id: string,
  check: T,
): T {
  let hash = 2166136261;
  for (const char of id) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  const shift = hash % 3;
  const options = [0, 1, 2].map((k) => check.options[(k + shift) % 3]) as [string, string, string];
  return { ...check, options, answer: (check.answer - shift + 3) % 3 };
}

export const lessonFactory =
  (prefix: string, balanced = false) =>
  (
    id: string,
    title: string,
    module: string,
    readings: string[],
    objectives: string[],
    body: string,
    simple: string,
    example: string,
    steps: TheoryLesson['steps'],
    pitfall: string,
    checks: [CheckInput, CheckInput, CheckInput],
    interview?: InterviewInput[],
  ): TheoryLesson => ({
    id: `${prefix}-${id}`,
    title,
    module,
    readings,
    objectives,
    body,
    simple,
    example,
    steps,
    pitfall,
    checks: checks.map(([prompt, options, answer, explanation], i) => {
      const check = {
        id: `${prefix}-${id}-${i + 1}`,
        lessonId: `${prefix}-${id}`,
        prompt,
        options,
        answer,
        explanation,
      };
      return balanced ? balanceOptions(check.id, check) : check;
    }),
    ...(interview && {
      interview: interview.map(([question, points, followUp, answer], i) => ({
        id: `${prefix}-${id}-iq${i + 1}`,
        lessonId: `${prefix}-${id}`,
        question,
        points,
        followUp: { question: followUp, answer },
      })),
    }),
  });

// Database lessons keep their original db- identities for saved progress.
export const defineLesson = lessonFactory('db');
