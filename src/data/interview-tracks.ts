import { Bot, BrainCircuit, Dices, Network, Scale, ThumbsUp, type LucideIcon } from 'lucide-react';
import type { TheoryTrackConfig } from '../lib/theory-types';
import { dlTrack, evalsTrack, llmTrack, rlhfTrack, rlTrack, systemsTrack } from './theory-tracks';

// Tracks made of theory lessons, a review and interview prep. Adding one here
// gives it a sidebar switch, three pages, an overview card and a progress card.
export interface InterviewTrack {
  id: 'dl' | 'llm' | 'rl' | 'rlhf' | 'evals' | 'systems';
  track: TheoryTrackConfig;
  icon: LucideIcon;
  // Sidebar switch and navigation.
  name: string;
  tagline: string;
  navLabel: string;
  mobileLabel: string;
  // Overview card.
  headline: string;
  covers: string;
  explore: string;
  optional?: string;
  // Progress card.
  progressTitle: string;
  progressAction: string;
}

export const interviewTracks: InterviewTrack[] = [
  {
    id: 'dl',
    track: dlTrack,
    icon: BrainCircuit,
    name: 'Deep learning',
    tagline: 'Theory & interview prep',
    navLabel: 'Deep learning',
    mobileLabel: 'Learn DL',
    headline: 'Deep learning, explained and interview-ready.',
    covers:
      'backpropagation, initialization, normalization, regularization, generalization and scaling laws',
    explore: 'Explore deep learning',
    progressTitle: 'Deep learning progress',
    progressAction: 'Open interview prep',
  },
  {
    id: 'llm',
    track: llmTrack,
    icon: Bot,
    name: 'Large language models',
    tagline: 'Attention to log-probs',
    navLabel: 'LLM theory',
    mobileLabel: 'Learn LLMs',
    headline: 'Large language models, from attention to log-probs.',
    covers:
      'attention, RoPE, tokenization, the pre-training objective, sampling, the KV cache and log-probs',
    explore: 'Explore LLMs',
    progressTitle: 'LLM progress',
    progressAction: 'Open LLM interview prep',
  },
  {
    id: 'rl',
    track: rlTrack,
    icon: Dices,
    name: 'Reinforcement learning',
    tagline: 'MDPs to PPO',
    navLabel: 'RL theory',
    mobileLabel: 'Learn RL',
    headline: 'Reinforcement learning, from Bellman equations to PPO.',
    covers:
      'MDPs, Bellman equations, policy gradients, baselines, actor-critic methods, TRPO and PPO, off-policy learning and exploration',
    explore: 'Explore reinforcement learning',
    progressTitle: 'Reinforcement learning progress',
    progressAction: 'Open RL interview prep',
  },
  {
    id: 'rlhf',
    track: rlhfTrack,
    icon: ThumbsUp,
    name: 'RLHF & post-training',
    tagline: 'Preferences to LoRA',
    navLabel: 'RLHF theory',
    mobileLabel: 'Learn RLHF',
    headline: 'RLHF and post-training, from reward models to LoRA.',
    covers:
      'instruction tuning, reward models, PPO for LLMs, KL penalties, rejection sampling, DPO, IPO and KTO, reward hacking and LoRA',
    explore: 'Explore RLHF',
    progressTitle: 'RLHF progress',
    progressAction: 'Open RLHF interview prep',
  },
  {
    id: 'evals',
    track: evalsTrack,
    icon: Scale,
    name: 'Evals & data',
    tagline: 'Contamination to dedup',
    navLabel: 'Evals and data',
    mobileLabel: 'Learn evals',
    headline: 'Evals and data, with a backtester’s eye for bias.',
    covers:
      'benchmark contamination, LLM-judge biases, the statistics of eval deltas, overfitting the eval, synthetic data, deduplication and filtering',
    explore: 'Explore evals and data',
    progressTitle: 'Evals and data progress',
    progressAction: 'Open evals interview prep',
  },
  {
    id: 'systems',
    track: systemsTrack,
    icon: Network,
    name: 'LLM systems',
    tagline: 'Optional · senior roles',
    navLabel: 'LLM systems',
    mobileLabel: 'Learn systems',
    headline: 'LLM systems, from ZeRO to vLLM.',
    covers:
      'training memory, ZeRO and FSDP, model parallelism, mixed precision, vLLM serving, and throughput versus latency',
    explore: 'Explore LLM systems',
    optional: 'OPTIONAL · FOR SENIOR ROLES',
    progressTitle: 'LLM systems progress',
    progressAction: 'Open systems interview prep',
  },
];

export const interviewQuestionsOf = (t: InterviewTrack) =>
  t.track.lessons.flatMap((l) => l.interview ?? []);
