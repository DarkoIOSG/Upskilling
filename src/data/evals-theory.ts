import { datasetLessons } from './evals-theory-data';
import { designLessons } from './evals-theory-design';
import { statisticsLessons } from './evals-theory-statistics';

export const evalsModules = [
  'Evaluation design',
  'Benchmark contamination',
  'LLM judges',
  'Statistics of eval deltas',
  'Overfitting the eval',
  'Synthetic data',
  'Deduplication and filtering',
] as const;
export const evalsLessons = [...designLessons, ...statisticsLessons, ...datasetLessons];
export const evalsQuestions = evalsLessons.flatMap((l) => l.checks);
export const evalsInterviewQuestions = evalsLessons.flatMap((l) => l.interview ?? []);
