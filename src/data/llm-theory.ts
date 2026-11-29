import { architectureLessons } from './llm-theory-architecture';
import { inferenceLessons } from './llm-theory-inference';
import { trainingLessons } from './llm-theory-training';

export const llmModules = [
  'Attention',
  'Positional encodings',
  'Tokenization',
  'Pretraining objective',
  'Sampling',
  'KV cache',
  'Log-probs',
] as const;
export const llmLessons = [...architectureLessons, ...trainingLessons, ...inferenceLessons];
export const llmQuestions = llmLessons.flatMap((l) => l.checks);
export const llmInterviewQuestions = llmLessons.flatMap((l) => l.interview ?? []);
