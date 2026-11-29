import { servingLessons } from './systems-theory-serving';
import { trainingLessons } from './systems-theory-training';

export const systemsModules = [
  'Training memory',
  'ZeRO and FSDP',
  'Model parallelism',
  'Mixed precision',
  'vLLM serving',
  'Throughput and latency',
] as const;
export const systemsLessons = [...trainingLessons, ...servingLessons];
export const systemsQuestions = systemsLessons.flatMap((l) => l.checks);
export const systemsInterviewQuestions = systemsLessons.flatMap((l) => l.interview ?? []);
