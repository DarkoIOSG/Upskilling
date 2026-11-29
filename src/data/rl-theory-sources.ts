import type { TheoryBook, TheoryReading } from '../lib/theory-types';

// Every URL was checked when this track was written (November 2026).
// Sutton and Barto's PDF is served by the authors over plain HTTP; their HTTPS
// certificate does not validate, so the official http:// address is used.
// Section titles and page numbers come from the PDF's own outline: links open
// at the PDF page, and labels give the printed page (PDF page − 22).
// Spinning Up units link to the section anchors of its pages. The PPO and GAE
// papers link straight to the page in the arXiv PDF.
export const SB_PDF = 'http://incompleteideas.net/book/RLbook2020.pdf';
export const SB_SITE = 'http://incompleteideas.net/book/the-book-2nd.html';
export const SB_PAGE_OFFSET = 22;
export const SPINNING_UP = 'https://spinningup.openai.com/en/latest/';
const su = (path: string) => `${SPINNING_UP}${path}`;
const pdfPage = (id: string, page: number) => `https://arxiv.org/pdf/${id}#page=${page}`;
const ARXIV_LICENCES = 'https://info.arxiv.org/help/license/index.html';

export const rlBooks: TheoryBook[] = [
  {
    id: 'sutton-barto',
    kind: 'book',
    eyebrow: 'CORE TEXT · FREE FROM THE AUTHORS',
    title: 'Reinforcement Learning: An Introduction (2nd edition)',
    authors: 'Richard S. Sutton and Andrew G. Barto · MIT Press · 2018',
    url: SB_PDF,
    description:
      'The core theory, and the main text for this track: MDPs, Bellman equations, dynamic programming, Monte Carlo and temporal-difference learning, bandits and exploration, function approximation, the deadly triad, eligibility traces and policy-gradient methods. Chapters 1 to 6 and 9 to 13 are mapped section by section, with links that open the free PDF at the right page and labels giving the printed page.',
    license:
      'The authors publish the full book free under a Creative Commons CC BY-NC-ND 2.0 licence; the MIT Press sells the printed edition. Their site serves the PDF over plain HTTP. The app links to it and uses original explanations and questions.',
    licenseUrl: SB_SITE,
    licenseLabel: 'Book website',
    short: 'Sutton & Barto',
    linkLabel: 'Open the free PDF',
  },
  {
    id: 'spinning-up',
    kind: 'guide',
    eyebrow: 'FREE ONLINE · OPENAI',
    title: 'Spinning Up in Deep RL',
    authors: 'Joshua Achiam · OpenAI · 2018',
    url: SPINNING_UP,
    description:
      'The practical bridge from the theory to policy-gradient code: key concepts and notation, a taxonomy of algorithms, a careful derivation of the policy gradient with reward-to-go and baselines, and an algorithm page each for VPG, TRPO, PPO, DDPG, TD3 and SAC with equations, exploration notes and pseudocode. Units link to the relevant section.',
    license:
      'Free to read online. The accompanying code is MIT-licensed on GitHub. Linked, not reproduced.',
    licenseUrl: 'https://github.com/openai/spinningup',
    licenseLabel: 'Code on GitHub',
    short: 'Spinning Up',
    linkLabel: 'Open Spinning Up',
  },
  {
    id: 'ppo',
    kind: 'reference',
    eyebrow: 'KEY PAPER · FREE ON ARXIV',
    title: 'Proximal Policy Optimization Algorithms',
    authors: 'John Schulman, Filip Wolski, Prafulla Dhariwal, Alec Radford and Oleg Klimov · 2017',
    url: 'https://arxiv.org/abs/1707.06347',
    description:
      'The PPO paper: the clipped surrogate objective, the adaptive KL-penalty alternative, the actor-critic training loop with truncated GAE, and comparisons on continuous control and 49 Atari games.',
    license: 'Free to read on arXiv. Copyright stays with the authors.',
    licenseUrl: ARXIV_LICENCES,
    licenseLabel: 'arXiv licences',
    short: 'PPO',
    linkLabel: 'Read the paper',
  },
  {
    id: 'gae',
    kind: 'reference',
    eyebrow: 'KEY PAPER · FREE ON ARXIV',
    title: 'High-Dimensional Continuous Control Using Generalized Advantage Estimation',
    authors:
      'John Schulman, Philipp Moritz, Sergey Levine, Michael Jordan and Pieter Abbeel · 2015',
    url: 'https://arxiv.org/abs/1506.02438',
    description:
      'The GAE paper: advantage estimation as an exponentially weighted sum of TD errors, the separate roles of γ and λ, the reward-shaping interpretation, and trust-region fitting of the value function.',
    license: 'Free to read on arXiv. Copyright stays with the authors.',
    licenseUrl: ARXIV_LICENCES,
    licenseLabel: 'arXiv licences',
    short: 'GAE',
    linkLabel: 'Read the paper',
  },
  {
    id: 'pg-papers',
    kind: 'reference',
    title: 'Papers: policy gradients, trust regions and PPO in practice',
    authors:
      'Williams · Sutton · Kakade · Schulman · Mnih · Engstrom · Andrychowicz · Huang · Ouyang · Shao',
    url: 'https://arxiv.org/abs/1502.05477',
    description:
      'REINFORCE, the policy gradient theorem with function approximation, the natural policy gradient, TRPO, A3C, two large studies of what matters in PPO-style training, the 37 implementation details of PPO, and PPO and its critic-free successor GRPO for language models.',
    license:
      'Free to read on arXiv, NeurIPS proceedings or the ICLR blog track; REINFORCE links to the publisher. Copyright stays with the authors.',
    licenseUrl: ARXIV_LICENCES,
    licenseLabel: 'arXiv licences',
    short: 'Paper',
    linkLabel: 'Read the TRPO paper',
  },
  {
    id: 'value-papers',
    kind: 'reference',
    title: 'Papers: deep Q-learning and off-policy actor-critics',
    authors: 'Mnih · van Hasselt · Lillicrap · Fujimoto · Haarnoja',
    url: 'https://arxiv.org/abs/1801.01290',
    description:
      'DQN, Double DQN, DDPG, TD3 and SAC: how value-based and off-policy actor-critic methods learn from replayed experience and keep bootstrapped estimates under control.',
    license: 'Free to read on arXiv. Copyright stays with the authors.',
    licenseUrl: ARXIV_LICENCES,
    licenseLabel: 'arXiv licences',
    short: 'Paper',
    linkLabel: 'Read the SAC paper',
  },
  {
    id: 'exploration-papers',
    kind: 'reference',
    title: 'Papers: directed exploration',
    authors: 'Bellemare · Pathak · Burda',
    url: 'https://arxiv.org/abs/1810.12894',
    description:
      'Exploration bonuses for sparse rewards: pseudo-counts, curiosity from prediction error, and random network distillation.',
    license: 'Free to read on arXiv. Copyright stays with the authors.',
    licenseUrl: ARXIV_LICENCES,
    licenseLabel: 'arXiv licences',
    short: 'Paper',
    linkLabel: 'Read the RND paper',
  },
];

// Sutton and Barto: [section, title, PDF page], from the PDF outline.
const sbSections: [string, string, number][] = [
  ['1.1', 'Reinforcement Learning', 23],
  ['1.3', 'Elements of Reinforcement Learning', 28],
  ['2.1', 'A k-armed Bandit Problem', 47],
  ['2.2', 'Action-value Methods', 49],
  ['2.6', 'Optimistic Initial Values', 56],
  ['2.7', 'Upper-Confidence-Bound Action Selection', 57],
  ['2.8', 'Gradient Bandit Algorithms', 59],
  ['3.1', 'The Agent–Environment Interface', 69],
  ['3.2', 'Goals and Rewards', 75],
  ['3.3', 'Returns and Episodes', 76],
  ['3.4', 'Unified Notation for Episodic and Continuing Tasks', 79],
  ['3.5', 'Policies and Value Functions', 80],
  ['3.6', 'Optimal Policies and Optimal Value Functions', 84],
  ['3.7', 'Optimality and Approximation', 89],
  ['4.1', 'Policy Evaluation (Prediction)', 96],
  ['4.2', 'Policy Improvement', 98],
  ['4.3', 'Policy Iteration', 102],
  ['4.4', 'Value Iteration', 104],
  ['4.6', 'Generalized Policy Iteration', 108],
  ['5.1', 'Monte Carlo Prediction', 114],
  ['5.3', 'Monte Carlo Control', 119],
  ['5.4', 'Monte Carlo Control without Exploring Starts', 122],
  ['5.5', 'Off-policy Prediction via Importance Sampling', 125],
  ['5.7', 'Off-policy Monte Carlo Control', 132],
  ['6.1', 'TD Prediction', 141],
  ['6.2', 'Advantages of TD Prediction Methods', 146],
  ['6.3', 'Optimality of TD(0)', 148],
  ['6.4', 'Sarsa: On-policy TD Control', 151],
  ['6.5', 'Q-learning: Off-policy TD Control', 153],
  ['6.6', 'Expected Sarsa', 155],
  ['6.7', 'Maximization Bias and Double Learning', 156],
  ['9.1', 'Value-function Approximation', 220],
  ['9.3', 'Stochastic-gradient and Semi-gradient Methods', 222],
  ['9.7', 'Nonlinear Function Approximation: Artificial Neural Networks', 245],
  ['10.1', 'Episodic Semi-gradient Control', 265],
  ['11.1', 'Semi-gradient Methods', 280],
  ['11.2', 'Examples of Off-policy Divergence', 282],
  ['11.3', 'The Deadly Triad', 286],
  ['12.1', 'The λ-return', 310],
  ['12.2', 'TD(λ)', 314],
  ['13.1', 'Policy Approximation and its Advantages', 344],
  ['13.2', 'The Policy Gradient Theorem', 346],
  ['13.3', 'REINFORCE: Monte Carlo Policy Gradient', 348],
  ['13.4', 'REINFORCE with Baseline', 351],
  ['13.5', 'Actor–Critic Methods', 353],
  ['13.7', 'Policy Parameterization for Continuous Actions', 357],
];

// Spinning Up: [id, label, path with anchor].
const suUnits: [string, string, string][] = [
  [
    'states',
    'Part 1 · States and observations',
    'spinningup/rl_intro.html#states-and-observations',
  ],
  ['policies', 'Part 1 · Policies', 'spinningup/rl_intro.html#policies'],
  ['return', 'Part 1 · Reward and return', 'spinningup/rl_intro.html#reward-and-return'],
  ['rl-problem', 'Part 1 · The RL problem', 'spinningup/rl_intro.html#the-rl-problem'],
  ['values', 'Part 1 · Value functions', 'spinningup/rl_intro.html#value-functions'],
  [
    'optimal-q',
    'Part 1 · The optimal Q-function and the optimal action',
    'spinningup/rl_intro.html#the-optimal-q-function-and-the-optimal-action',
  ],
  ['bellman', 'Part 1 · Bellman equations', 'spinningup/rl_intro.html#bellman-equations'],
  ['advantage', 'Part 1 · Advantage functions', 'spinningup/rl_intro.html#advantage-functions'],
  [
    'taxonomy',
    'Part 2 · A taxonomy of RL algorithms',
    'spinningup/rl_intro2.html#a-taxonomy-of-rl-algorithms',
  ],
  [
    'simplest-pg',
    'Part 3 · Deriving the simplest policy gradient',
    'spinningup/rl_intro3.html#deriving-the-simplest-policy-gradient',
  ],
  [
    'implementing',
    'Part 3 · Implementing the simplest policy gradient',
    'spinningup/rl_intro3.html#implementing-the-simplest-policy-gradient',
  ],
  [
    'eglp',
    'Part 3 · Expected grad-log-prob lemma',
    'spinningup/rl_intro3.html#expected-grad-log-prob-lemma',
  ],
  [
    'reward-to-go',
    'Part 3 · Don’t let the past distract you',
    'spinningup/rl_intro3.html#don-t-let-the-past-distract-you',
  ],
  [
    'baselines',
    'Part 3 · Baselines in policy gradients',
    'spinningup/rl_intro3.html#baselines-in-policy-gradients',
  ],
  [
    'pg-forms',
    'Part 3 · Other forms of the policy gradient',
    'spinningup/rl_intro3.html#other-forms-of-the-policy-gradient',
  ],
  ['vpg', 'Algorithms · Vanilla Policy Gradient', 'algorithms/vpg.html'],
  ['trpo', 'Algorithms · Trust Region Policy Optimization', 'algorithms/trpo.html'],
  ['ppo', 'Algorithms · Proximal Policy Optimization', 'algorithms/ppo.html'],
  ['ddpg', 'Algorithms · Deep Deterministic Policy Gradient', 'algorithms/ddpg.html'],
  ['td3', 'Algorithms · Twin Delayed DDPG', 'algorithms/td3.html'],
  ['sac', 'Algorithms · Soft Actor-Critic', 'algorithms/sac.html'],
  ['exploration', 'Key papers in deep RL · Exploration', 'spinningup/keypapers.html#exploration'],
];

// Sections of the PPO and GAE papers: [book, section, title, PDF page].
const keySections: [string, string, string, number][] = [
  ['ppo', '2', 'Background: policy optimization', 2],
  ['ppo', '3', 'Clipped surrogate objective', 3],
  ['ppo', '4', 'Adaptive KL penalty coefficient', 4],
  ['ppo', '5', 'Algorithm', 4],
  ['ppo', '6.1', 'Comparison of surrogate objectives', 5],
  ['ppo', '6.4', 'Comparison to other algorithms on the Atari domain', 8],
  ['gae', '2', 'Preliminaries', 2],
  ['gae', '3', 'Advantage function estimation', 4],
  ['gae', '4', 'Interpretation as reward shaping', 5],
  ['gae', '5', 'Value function estimation', 7],
  ['gae', '6', 'Experiments', 7],
];
const arxivIds: Record<string, string> = { ppo: '1707.06347', gae: '1506.02438' };

// Supporting papers and notes: [book, id, label, url].
const papers: [string, string, string, string][] = [
  [
    'pg-papers',
    'williams',
    'Williams 1992 · Simple statistical gradient-following algorithms for connectionist RL (REINFORCE; publisher page)',
    'https://doi.org/10.1007/BF00992696',
  ],
  [
    'pg-papers',
    'sutton-pg',
    'Sutton, McAllester, Singh and Mansour 1999 · Policy gradient methods for RL with function approximation',
    'https://proceedings.neurips.cc/paper/1999/hash/464d828b85b0bed98e80ade0a5c43b0f-Abstract.html',
  ],
  [
    'pg-papers',
    'natural-pg',
    'Kakade 2001 · A natural policy gradient',
    'https://proceedings.neurips.cc/paper/2001/hash/4b86abe48d358ecf194c56c69108433e-Abstract.html',
  ],
  [
    'pg-papers',
    'trpo',
    'Schulman et al. 2015 · Trust region policy optimization',
    'https://arxiv.org/abs/1502.05477',
  ],
  [
    'pg-papers',
    'a3c',
    'Mnih et al. 2016 · Asynchronous methods for deep reinforcement learning (A3C)',
    'https://arxiv.org/abs/1602.01783',
  ],
  [
    'pg-papers',
    'implementation-matters',
    'Engstrom et al. 2020 · Implementation matters in deep policy gradients: a case study on PPO and TRPO',
    'https://arxiv.org/abs/2005.12729',
  ],
  [
    'pg-papers',
    'what-matters',
    'Andrychowicz et al. 2020 · What matters in on-policy reinforcement learning? A large-scale empirical study',
    'https://arxiv.org/abs/2006.05990',
  ],
  [
    'pg-papers',
    'ppo-details',
    'Huang et al. 2022 · The 37 implementation details of proximal policy optimization (ICLR blog track)',
    'https://iclr-blog-track.github.io/2022/03/25/ppo-implementation-details/',
  ],
  [
    'pg-papers',
    'instructgpt',
    'Ouyang et al. 2022 · Training language models to follow instructions with human feedback',
    'https://arxiv.org/abs/2203.02155',
  ],
  [
    'pg-papers',
    'grpo',
    'Shao et al. 2024 · DeepSeekMath (introduces GRPO, PPO without a critic)',
    'https://arxiv.org/abs/2402.03300',
  ],
  [
    'value-papers',
    'dqn',
    'Mnih et al. 2013 · Playing Atari with deep reinforcement learning (DQN)',
    'https://arxiv.org/abs/1312.5602',
  ],
  [
    'value-papers',
    'double-dqn',
    'van Hasselt, Guez and Silver 2015 · Deep reinforcement learning with double Q-learning',
    'https://arxiv.org/abs/1509.06461',
  ],
  [
    'value-papers',
    'ddpg',
    'Lillicrap et al. 2015 · Continuous control with deep reinforcement learning (DDPG)',
    'https://arxiv.org/abs/1509.02971',
  ],
  [
    'value-papers',
    'td3',
    'Fujimoto, van Hoof and Meger 2018 · Addressing function approximation error in actor-critic methods (TD3)',
    'https://arxiv.org/abs/1802.09477',
  ],
  [
    'value-papers',
    'sac',
    'Haarnoja et al. 2018 · Soft actor-critic: off-policy maximum entropy deep RL with a stochastic actor',
    'https://arxiv.org/abs/1801.01290',
  ],
  [
    'exploration-papers',
    'count',
    'Bellemare et al. 2016 · Unifying count-based exploration and intrinsic motivation',
    'https://arxiv.org/abs/1606.01868',
  ],
  [
    'exploration-papers',
    'icm',
    'Pathak et al. 2017 · Curiosity-driven exploration by self-supervised prediction',
    'https://arxiv.org/abs/1705.05363',
  ],
  [
    'exploration-papers',
    'rnd',
    'Burda et al. 2018 · Exploration by random network distillation',
    'https://arxiv.org/abs/1810.12894',
  ],
];

export const rlReadings: TheoryReading[] = [
  ...sbSections.map(([id, title, page]): TheoryReading => ({
    id: `sb:${id}`,
    book: 'sutton-barto',
    label: `${id} · ${title} · p. ${page - SB_PAGE_OFFSET}`,
    url: `${SB_PDF}#page=${page}`,
  })),
  ...suUnits.map(([id, label, path]): TheoryReading => ({
    id: `su:${id}`,
    book: 'spinning-up',
    label,
    url: su(path),
  })),
  ...keySections.map(([book, section, title, page]): TheoryReading => ({
    id: `${book}:${section}`,
    book,
    label: `${section} · ${title} · p. ${page}`,
    url: pdfPage(arxivIds[book], page),
  })),
  ...papers.map(([book, id, label, url]): TheoryReading => ({
    id: `${book}:${id}`,
    book,
    label,
    url,
  })),
];

export const rlFurtherReading = [
  {
    title: 'Reinforcement Learning lectures (UCL)',
    authors: 'David Silver · video',
    url: 'https://www.davidsilver.uk/teaching/',
    why: 'A classic lecture series that follows Sutton and Barto closely, from MDPs to policy gradients.',
  },
  {
    title: 'CS 285: Deep Reinforcement Learning',
    authors: 'Sergey Levine · UC Berkeley',
    url: 'https://rail.eecs.berkeley.edu/deeprlcourse/',
    why: 'A full deep RL course with lecture videos and slides, strong on policy gradients and actor-critics.',
  },
  {
    title: 'Hugging Face Deep RL Course',
    authors: 'Hugging Face',
    url: 'https://huggingface.co/learn/deep-rl-course/unit0/introduction',
    why: 'A free hands-on course that takes you from Q-learning to PPO with runnable notebooks.',
  },
  {
    title: 'Policy Gradient Algorithms',
    authors: 'Lilian Weng',
    url: 'https://lilianweng.github.io/posts/2018-04-08-policy-gradient/',
    why: 'A dense, well-referenced tour of the policy-gradient family, from REINFORCE to SAC.',
  },
];
