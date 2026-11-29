import { foundationLessons } from './rl-theory-foundations';
import { offPolicyLessons } from './rl-theory-offpolicy';
import { policyLessons } from './rl-theory-policy';

export const rlModules = [
  'MDPs',
  'Bellman equations',
  'Policy gradients',
  'Baselines and variance',
  'Actor-critic',
  'TRPO and PPO',
  'On- and off-policy',
  'Exploration',
] as const;
export const rlLessons = [...foundationLessons, ...policyLessons, ...offPolicyLessons];
export const rlQuestions = rlLessons.flatMap((l) => l.checks);
export const rlInterviewQuestions = rlLessons.flatMap((l) => l.interview ?? []);
