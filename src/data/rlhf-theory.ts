import { directLessons } from './rlhf-theory-direct';
import { foundationLessons } from './rlhf-theory-foundations';
import { optimizationLessons } from './rlhf-theory-optimization';

export const rlhfModules = [
  'Instruction tuning',
  'Reward models',
  'PPO for LLMs',
  'KL penalties',
  'Rejection sampling',
  'Direct alignment',
  'Reward hacking',
  'LoRA and QLoRA',
] as const;
export const rlhfLessons = [...foundationLessons, ...optimizationLessons, ...directLessons];
export const rlhfQuestions = rlhfLessons.flatMap((l) => l.checks);
export const rlhfInterviewQuestions = rlhfLessons.flatMap((l) => l.interview ?? []);
