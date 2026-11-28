import { foundationLessons } from './dl-theory-foundations';
import { generalizationLessons } from './dl-theory-generalization';
import { regularizationLessons } from './dl-theory-regularization';

export const dlModules = [
  'Networks and training',
  'Backpropagation',
  'Initialization',
  'Normalization',
  'Regularization',
  'Generalization',
  'Scaling laws',
] as const;
export const dlLessons = [...foundationLessons, ...regularizationLessons, ...generalizationLessons];
export const dlQuestions = dlLessons.flatMap((l) => l.checks);
export const dlInterviewQuestions = dlLessons.flatMap((l) => l.interview ?? []);
