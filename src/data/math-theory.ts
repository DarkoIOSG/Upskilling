import { algebraTheoryLessons } from './math-theory-algebra';
import { learningTheoryLessons } from './math-theory-learning';
import { probabilityTheoryLessons } from './math-theory-probability';

export const mathModules = [
  'Linear algebra',
  'Analytic geometry',
  'Matrix decompositions',
  'Vector calculus',
  'Probability',
  'Information theory',
  'Optimization',
  'Models meet data',
] as const;
export const mathTheoryLessons = [
  ...algebraTheoryLessons,
  ...probabilityTheoryLessons,
  ...learningTheoryLessons,
];
export const mathTheoryLessonById = Object.fromEntries(mathTheoryLessons.map((l) => [l.id, l]));
export const mathTheoryQuestions = mathTheoryLessons.flatMap((l) => l.checks);
