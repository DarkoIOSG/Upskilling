import { deliveryTheoryLessons } from './backend-theory-delivery';
import { pythonTheoryLessons } from './backend-theory-python';
import { webTheoryLessons } from './backend-theory-web';

export const backendModules = [
  'Python foundations',
  'Python for backends',
  'HTTP and JSON',
  'APIs with FastAPI',
  'Testing',
  'Backend architecture',
  'Git',
  'Docker and delivery',
] as const;
export const backendLessons = [
  ...pythonTheoryLessons,
  ...webTheoryLessons,
  ...deliveryTheoryLessons,
];
export const backendLessonById = Object.fromEntries(backendLessons.map((l) => [l.id, l]));
export const backendQuestions = backendLessons.flatMap((l) => l.checks);
export const backendQuestionById = Object.fromEntries(backendQuestions.map((q) => [q.id, q]));
