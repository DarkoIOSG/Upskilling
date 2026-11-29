import { lessonFactory } from '../lib/theory-types';

const lesson = lessonFactory('rl', true);

// The problem, MDPs, returns, value functions and the Bellman equations, then
// dynamic programming, Monte Carlo and TD learning, and function
// approximation. Mapped to Sutton and Barto chapters 1, 3 to 6, 9 and 10, and
// Spinning Up Parts 1 and 2.
export const foundationLessons = [
  lesson(
    'rl-problem',
    'The reinforcement learning problem',
    'MDPs',
    ['sb:1.1', 'sb:1.3', 'sb:3.2', 'su:rl-problem', 'su:taxonomy'],
    [
      'Learning from reward through interaction',
      'The elements: policy, reward, value function and model',
      'How reinforcement learning differs from supervised learning',
    ],
    'In reinforcement learning an agent learns by acting. At each step it observes the state of its environment, chooses an action, and receives a reward and a new state; nobody tells it which action was right, only how good the outcome was, often much later. Sutton and Barto single out two features that set it apart from other kinds of learning: trial-and-error search, and delayed reward, where an action’s consequences may show up only many steps later. That creates the credit assignment problem — which of many earlier actions deserves credit for a reward now — and the exploration problem: to find better actions the agent must try ones it is unsure about, at some cost to what it already knows how to get.\n\nBeyond the agent and the environment, the book names four elements: a policy, the agent’s way of choosing actions; a reward signal, which defines the goal; a value function, which estimates how much reward to expect in the long run from a state; and, optionally, a model of the environment used for planning. The reward hypothesis says that every goal can be framed as maximizing the expected cumulative reward, so designing the reward is designing the task, and the book stresses that it should say what to achieve, not how. Spinning Up’s taxonomy sorts algorithms by what they learn: model-free methods learn a policy, a value function or both from experience, while model-based methods also learn or are given a model to plan with. This track focuses on model-free methods, the family that includes policy gradients, actor-critics and PPO.',
    'Supervised learning is a teacher marking every answer. Reinforcement learning is learning a game where the only feedback is the score, sometimes only at the end, and you must work out for yourself which moves earned it.',
    'A chess agent that wins after 60 moves receives one reward of +1. Working out which of its 60 moves were good, and which were blunders it got away with, is the credit assignment problem; trying an unfamiliar opening in the hope that it is better is exploration.',
    [
      'Frame the task as states, actions and a scalar reward that defines the goal.',
      'Let the agent act, observe rewards and update a policy, a value function or both.',
      'Balance exploiting what works with exploring what might work better.',
    ],
    'Treating the reward as a hint about how to solve the task rather than a definition of what to achieve. Rewarding sub-goals, such as capturing pieces in chess, can teach an agent to pursue them at the expense of winning.',
    [
      [
        'What makes credit assignment hard in reinforcement learning?',
        [
          'Rewards can arrive long after the actions that caused them',
          'The agent is told the correct action only for some of the states',
          'Rewards are always negative, so good actions are never signalled',
        ],
        0,
        'With delayed rewards, the agent must work out which of its many earlier actions were responsible for an outcome, with no label saying which action was right.',
      ],
      [
        'According to Sutton and Barto, what should the reward signal communicate?',
        [
          'What you want the agent to achieve, not how to achieve it',
          'Which action the agent should have taken at each step',
          'How far the agent is from the goal, measured as a distance',
        ],
        0,
        'The reward defines the goal. Building knowledge of how to reach it into the reward, through sub-goal bonuses, risks the agent optimizing the sub-goals instead.',
      ],
      [
        'What distinguishes model-based from model-free methods in Spinning Up’s taxonomy?',
        [
          'Model-based methods learn or are given a model of the environment to plan with',
          'Model-based methods use neural networks, and model-free methods use tables',
          'Model-free methods need a simulator, while model-based ones learn from real data',
        ],
        0,
        'The distinction is whether the agent has access to, or learns, a function predicting state transitions and rewards that it can use to plan ahead.',
      ],
    ],
    [
      [
        'How does reinforcement learning differ from supervised learning?',
        [
          'There are no labelled correct actions, only a scalar reward that evaluates outcomes.',
          'Feedback is delayed, so the agent must assign credit to earlier actions.',
          'The agent’s own actions determine the data it sees, so samples are neither independent nor identically distributed.',
          'It must explore to discover better behaviour, trading that off against exploiting what it knows.',
        ],
        'Can you turn a supervised problem into an RL problem, and should you?',
        'You can: treat each prediction as an action and reward correct ones. But you throw information away, because a label says exactly which answer was right while a reward only says whether yours was. RL is worth it when the objective is not differentiable or labels do not exist, such as user satisfaction or the outcome of a whole conversation.',
      ],
      [
        'What is the reward hypothesis, and what goes wrong when the reward is badly designed?',
        [
          'The hypothesis: any goal can be expressed as maximizing the expected cumulative sum of a scalar reward.',
          'The agent optimizes exactly what the reward measures, not what the designer intended.',
          'Rewarding sub-goals or proxies invites reward hacking: high reward without the intended behaviour.',
          'Sparse rewards are hard to learn from, while dense shaped rewards risk changing the optimal behaviour.',
        ],
        'How can you add shaping rewards without changing the optimal policy?',
        'Use potential-based shaping: add γΦ(s′) − Φ(s) for some function Φ of the state. The extra terms telescope along any trajectory, so the optimal policy is unchanged. The GAE paper makes the connection to advantage estimation: using the value function as the potential turns rewards into TD residuals.',
      ],
    ],
  ),
  lesson(
    'mdp',
    'Markov decision processes',
    'MDPs',
    ['sb:3.1', 'sb:3.4', 'su:states', 'su:policies'],
    [
      'States, actions, rewards and the dynamics p(s′, r | s, a)',
      'The Markov property and partial observability',
      'Episodic and continuing tasks',
    ],
    'A finite Markov decision process formalizes the interaction: a set of states, a set of actions available in each state, rewards, and dynamics given by p(s′, r | s, a), the probability of landing in state s′ with reward r after taking action a in state s. Sutton and Barto build all of chapter 3 on this one function. Anything the agent cannot change arbitrarily counts as part of the environment, so the boundary between agent and environment marks the limit of the agent’s absolute control, not of its knowledge: a robot’s motors and sensors belong to the environment.\n\nThe Markov property says the state contains everything about the past that matters for the future: the next state and reward depend only on the current state and action, not on how the agent got there. When the agent sees only an observation that leaves out relevant information — a single video frame that shows a ball’s position but not its velocity — the problem is partially observable, which is why Spinning Up distinguishes observations from states. The usual remedies are stacking recent observations or giving the policy memory with a recurrent network. Tasks are episodic when they break into episodes ending in a terminal state, such as games, and continuing when they go on indefinitely, such as process control; Sutton and Barto unify the two by treating the terminal state as absorbing, with zero reward ever after.',
    'An MDP is a board game whose rules are written as probabilities: from this square, with this move, here are the squares you might land on and the points you might get. The Markov property means the board tells you all you need; how you got there does not matter.',
    'In a robot navigation task, the state might hold the robot’s position and velocity. If the observation holds only the position, two situations that look identical, moving left and moving right, need different actions, so the policy has to infer velocity, for example from the last two observations.',
    [
      'Define the states, the actions and the reward for each transition.',
      'Check the Markov property: does the state carry everything that matters for what happens next?',
      'Decide whether the task is episodic or continuing, and add memory or stacked observations if it is only partially observed.',
    ],
    'Feeding a policy observations that are not Markov, such as a single frame, and blaming the algorithm when it cannot learn. If the right action depends on history that the input does not contain, no amount of training will fix it.',
    [
      [
        'What does the dynamics function p(s′, r | s, a) of an MDP give?',
        [
          'The probability of each next state and reward after action a in state s',
          'The probability that the agent chooses action a when in state s',
          'The expected total reward from state s when acting optimally',
        ],
        0,
        'It describes the environment completely: for each state and action, the joint distribution of the next state and the reward.',
      ],
      [
        'Which situation breaks the Markov property?',
        [
          'The observation is one video frame, so velocities cannot be seen',
          'Transitions are random, so one action can lead to different states',
          'Rewards are given only at the very end of each episode',
        ],
        0,
        'Randomness and delayed rewards are compatible with the Markov property. Missing information, such as velocity, makes the future depend on history beyond the current observation.',
      ],
      [
        'Where do Sutton and Barto draw the boundary between agent and environment?',
        [
          'At the limit of the agent’s absolute control, not of its knowledge',
          'At the limit of what the agent can observe through its sensors',
          'Around the agent’s physical body, so motors and sensors are inside',
        ],
        0,
        'Anything the agent cannot change arbitrarily, including its own motors and sensors and even the reward computation, is treated as part of the environment.',
      ],
    ],
    [
      [
        'Define a Markov decision process and the Markov property.',
        [
          'An MDP has states, actions, a transition and reward distribution p(s′, r | s, a), and usually a discount factor.',
          'The Markov property: the next state and reward depend only on the current state and action, not on earlier history.',
          'A policy maps states to actions or distributions over actions, and the goal is to maximize expected return.',
          'Episodic tasks end in a terminal state; continuing tasks run indefinitely.',
        ],
        'What do you do when the environment is only partially observable?',
        'Give the agent enough history to act well: stack the last few observations, as DQN stacks the last four Atari frames, or use a recurrent policy with memory. Formally the problem is a POMDP, whose ideal state is the belief, a distribution over hidden states, but in deep RL a learned memory usually stands in for it.',
      ],
      [
        'How would you formulate a real problem, such as recommending content, as an MDP?',
        [
          'State: what the agent knows about the user and context, such as history and session features.',
          'Actions: the items or slates it can show; reward: clicks, watch time or a longer-term satisfaction signal.',
          'Check what is lost: users change over time, and only part of their state is observed.',
          'Choose the horizon and discount, since short-term clicks and long-term retention can conflict.',
        ],
        'Why not treat it as a contextual bandit instead?',
        'A contextual bandit assumes actions do not affect future states, only the immediate reward. That is simpler and often good enough, but if recommendations change what the user does next, such as their interests or whether they return, ignoring those effects optimizes short-term reward at the expense of long-term value, which is exactly what an MDP formulation captures.',
      ],
    ],
  ),
  lesson(
    'returns',
    'Returns and discounting',
    'MDPs',
    ['sb:3.3', 'sb:3.4', 'su:return'],
    [
      'The return as the quantity to maximize',
      'Why and how future rewards are discounted',
      'The recursive form G_t = R_{t+1} + γG_{t+1}',
    ],
    'The agent’s goal is to maximize the return G_t, a function of the rewards that follow time t. In an episodic task the simplest return is the sum of rewards until the episode ends. In a continuing task that sum can be infinite, so rewards are discounted: G_t = R_{t+1} + γR_{t+2} + γ²R_{t+3} + …, with a discount rate 0 ≤ γ ≤ 1, so that a reward k steps ahead is worth γ^k as much as one now. If γ < 1 and rewards are bounded, the sum is finite; with γ = 0 the agent is myopic and maximizes only the next reward. Spinning Up calls the two common choices the finite-horizon undiscounted return and the infinite-horizon discounted return.\n\nThe most useful property of the return is its recursion, G_t = R_{t+1} + γG_{t+1}. Every Bellman equation, every temporal-difference update and every advantage estimate in this track grows from that one line. Discounting is partly about what we value — sooner is better, and the future is uncertain — and partly a practical device. A discount of γ gives an effective horizon of roughly 1/(1 − γ) steps, and in deep RL it is often used mainly to reduce variance. The GAE paper makes this explicit: even when the true objective is undiscounted, γ < 1 downweights the noisy effects of rewards far in the future, at the cost of some bias.',
    'The return is the score the agent is trying to maximize from now on. Discounting says a point now is worth more than a point later, which keeps endless tasks finite and makes the agent care most about the near future.',
    'With γ = 0.9 and a reward of 1 on each of the next three steps, G = 1 + 0.9 + 0.81 = 2.71. A reward of 1 forever gives 1/(1 − 0.9) = 10, so γ = 0.9 behaves roughly like looking 10 steps ahead, and γ = 0.99 like looking about 100 steps ahead.',
    [
      'Write the return as the discounted sum of rewards from time t on.',
      'Use the recursion G_t = R_{t+1} + γG_{t+1}.',
      'Choose γ for the horizon that matters, remembering that it also trades variance for bias.',
    ],
    'Treating γ as a harmless convention. It changes what is optimal: with a small γ an agent will accept a large penalty later for a small reward now, and with γ very close to 1 learning becomes slow and noisy.',
    [
      [
        'With γ = 0.5 and rewards of 2, 2 and 2 on the next three steps, what is the return?',
        ['3.5', '6.0', '2.0'],
        0,
        'G = 2 + 0.5 × 2 + 0.25 × 2 = 2 + 1 + 0.5 = 3.5. Each step further ahead halves the weight.',
      ],
      [
        'What does a discount rate of γ = 0 make the agent do?',
        [
          'Maximize only the immediate next reward',
          'Value all future rewards equally, however far',
          'Ignore rewards entirely and act at random',
        ],
        0,
        'With γ = 0 the return is just R_{t+1}, so the agent is completely myopic and ignores every later consequence of its actions.',
      ],
      [
        'Why is γ < 1 often used even when the true objective is undiscounted?',
        [
          'It reduces the variance of return estimates, at the cost of some bias',
          'It removes all bias from the value estimates, at the cost of variance',
          'It makes the optimal policy the same for every possible reward function',
        ],
        0,
        'Distant rewards depend on many random later steps. Downweighting them makes estimates far less noisy, while slightly changing the objective being optimized.',
      ],
    ],
    [
      [
        'What is the discount factor, and how do you choose it?',
        [
          'It weights a reward k steps ahead by γ^k, keeping infinite-horizon returns finite when rewards are bounded.',
          'It sets an effective horizon of about 1/(1 − γ) steps: γ = 0.99 is about 100 steps.',
          'It changes the optimal policy, so it is part of the problem definition, not only a hyperparameter.',
          'In deep RL it is also a variance-reduction knob; typical values are 0.99 to 0.999.',
        ],
        'What goes wrong if γ is too close to 1?',
        'Returns depend on rewards far in the future, so estimates have high variance and value targets are large and slow to propagate, which makes learning unstable and slow. For long tasks people raise γ gradually, normalize rewards, or use the average-reward formulation that Sutton and Barto discuss for continuing tasks.',
      ],
      [
        'Why is the recursive form of the return so important?',
        [
          'G_t = R_{t+1} + γG_{t+1} relates the return now to the return one step later.',
          'Taking expectations gives the Bellman equations for value functions.',
          'Replacing G_{t+1} with an estimate gives bootstrapped targets: TD learning, n-step returns and GAE.',
          'It lets value information propagate backward one step per update.',
        ],
        'What is the difference between a Monte Carlo target and a TD target?',
        'A Monte Carlo target is the full observed return G_t: unbiased, but noisy because it depends on every later reward and action. A TD target is R_{t+1} + γV(S_{t+1}), which uses one real reward and an estimate for the rest: much lower variance, but biased whenever V is wrong. n-step returns and GAE interpolate between the two.',
      ],
    ],
  ),
  lesson(
    'values',
    'Policies and value functions',
    'MDPs',
    ['sb:3.5', 'su:policies', 'su:values', 'su:advantage'],
    [
      'Deterministic and stochastic policies',
      'State values v_π and action values q_π',
      'The advantage function A = q − v',
    ],
    'A policy π(a | s) gives the probability of taking action a in state s; a deterministic policy picks a single action per state. Value functions measure how good it is to follow a policy. The state-value function v_π(s) is the expected return starting from s and following π, and the action-value function q_π(s, a) is the expected return after taking a in s and following π afterwards. They are linked: v_π(s) is the average of q_π(s, a) over the actions π would choose. Spinning Up lists four key functions: the on-policy value and action-value functions for π, and the optimal value and action-value functions.\n\nThe advantage A_π(s, a) = q_π(s, a) − v_π(s) says how much better action a is than the policy’s average behaviour in s. Positive advantage means the action beats what π usually does, negative means it is worse, and its expectation under π is zero. Advantages are central to policy gradients: raising the probability of actions with positive advantage improves the policy, and because the advantage subtracts the state’s typical value, it removes variation that has nothing to do with the choice of action. Policies in deep RL are usually stochastic, a softmax over discrete actions or a Gaussian over continuous ones, which gives exploration and a smooth objective to differentiate.',
    'The state value asks “how good is it to be here, playing the way I play?”. The action value asks “how good is it to do this, then play the way I play?”. The advantage is the difference: how much this action beats my usual move.',
    'In a state where the policy picks left or right with probability 0.5 each, suppose q(s, left) = 4 and q(s, right) = 2. Then v(s) = 0.5 × 4 + 0.5 × 2 = 3, the advantage of left is +1 and the advantage of right is −1. Shifting probability toward left raises the value of the state.',
    [
      'Fix a policy, deterministic or stochastic.',
      'Define v_π(s) as the expected return from s, and q_π(s, a) as the expected return after a in s.',
      'Take A_π(s, a) = q_π(s, a) − v_π(s) to compare an action with the policy’s average.',
    ],
    'Forgetting that values belong to a policy. v_π and q_π describe one particular way of behaving; when the policy changes so do its values, which is why an old value estimate can mislead a new policy.',
    [
      [
        'How is v_π(s) related to q_π(s, a)?',
        [
          'It is the average of q_π(s, a) over the actions π chooses in s',
          'It is the maximum of q_π(s, a) over all the actions available in s',
          'It is q_π(s, a) for whichever action was taken most recently',
        ],
        0,
        'v_π(s) = Σ_a π(a | s) q_π(s, a): the expected action value under the policy’s own action probabilities. The maximum belongs to the optimal value function.',
      ],
      [
        'A policy picks two actions with equal probability, and their action values are 6 and 2. What is the advantage of the first?',
        ['+2', '+4', '+6'],
        0,
        'The state value is 0.5 × 6 + 0.5 × 2 = 4, so the advantage of the first action is 6 − 4 = +2 and of the second 2 − 4 = −2.',
      ],
      [
        'What is the expected advantage of the actions a policy actually takes?',
        [
          'Zero, since the advantage is measured against the policy’s own average',
          'Positive, since the policy prefers actions that have high advantage',
          'Equal to the state value v_π(s), since both average over actions',
        ],
        0,
        'E_{a∼π}[q_π(s, a) − v_π(s)] = v_π(s) − v_π(s) = 0. Advantages only say how actions compare with the policy’s typical choice.',
      ],
    ],
    [
      [
        'Explain the state-value, action-value and advantage functions.',
        [
          'v_π(s): the expected return from s when following π.',
          'q_π(s, a): the expected return after taking a in s, then following π.',
          'A_π(s, a) = q_π(s, a) − v_π(s): how much better a is than π’s average in s; its expectation under π is zero.',
          'The optimal versions v* and q* describe the best achievable return, and acting greedily on q* is optimal.',
        ],
        'Why do actor-critic methods usually learn V rather than Q?',
        'V depends only on the state, so it is easier to learn and needs no action input, and with it the advantage can be estimated from sampled rewards, for example with the TD residual r + γV(s′) − V(s) or GAE. Learning Q is necessary when actions are chosen by maximizing over it, as in DQN, or when the policy is trained through the Q-function, as in DDPG and SAC.',
      ],
      [
        'Why are policies in deep RL usually stochastic?',
        [
          'A stochastic policy explores naturally by sampling its actions.',
          'Its log-probability is differentiable in the parameters, which the policy gradient needs.',
          'In partially observed or adversarial settings the best policy can itself be stochastic, as in rock-paper-scissors.',
          'Discrete actions use a softmax distribution; continuous actions typically a Gaussian.',
        ],
        'Can a deterministic policy be trained with gradients?',
        'Yes, with the deterministic policy gradient: if a learned Q-function is differentiable in the action, the policy is updated by following ∇_a Q(s, a) back through its output, which is how DDPG and TD3 work. Exploration then has to be added separately, for example with noise on the actions during training.',
      ],
    ],
  ),
  lesson(
    'bellman-expectation',
    'The Bellman expectation equation',
    'Bellman equations',
    ['sb:3.5', 'su:bellman'],
    [
      'Writing v_π in terms of the next state’s value',
      'Backup diagrams for v_π and q_π',
      'Why the equation has a unique solution for a fixed policy',
    ],
    'Combining the recursion of the return with the definition of value gives the Bellman equation for v_π: v_π(s) = Σ_a π(a | s) Σ_{s′,r} p(s′, r | s, a)[r + γv_π(s′)]. In words, the value of a state is the expected immediate reward plus the discounted value of where you land next, averaged over the policy’s actions and the environment’s randomness. The same holds for action values: q_π(s, a) = Σ_{s′,r} p(s′, r | s, a)[r + γ Σ_{a′} π(a′ | s′) q_π(s′, a′)]. Sutton and Barto draw these relationships as backup diagrams, in which value flows back from successor states to the state being evaluated.\n\nFor a fixed policy and γ < 1, the Bellman equation is a set of linear equations, one per state, with v_π as its unique solution. Small problems can be solved directly and larger ones iteratively, by repeatedly applying the right-hand side as an update, which converges because the update is a contraction. The equation also supplies learning targets: sample one transition, and r + γv(s′) is an unbiased estimate of the right-hand side when v is exact. That is the idea behind temporal-difference learning, and it is why the Bellman equation sits under almost every value-based and actor-critic algorithm.',
    'The value of where you are equals what you get now plus the discounted value of where you go next. That one consistency rule, applied everywhere at once, pins down every value.',
    'In a two-state loop, state A gives reward 1 and moves to B, and B gives reward 0 and moves back to A. With γ = 0.9: v(A) = 1 + 0.9 v(B) and v(B) = 0.9 v(A). Solving gives v(A) = 1/(1 − 0.81) ≈ 5.26 and v(B) ≈ 4.74.',
    [
      'Write the value of s as an expectation over actions, next states and rewards.',
      'Replace the rest of the return with γ times the next state’s value.',
      'Solve the resulting equations directly, iteratively, or from samples.',
    ],
    'Writing the Bellman equation with a max for a policy that is not greedy. The expectation equation averages over the policy’s action probabilities; the max belongs to the optimality equation.',
    [
      [
        'What does the Bellman expectation equation for v_π average over?',
        [
          'The policy’s actions and the environment’s next states and rewards',
          'Only the next states, after choosing the action with highest value',
          'Every possible policy, weighted by how often each one is followed',
        ],
        0,
        'It takes the expectation over π(a | s) and then over p(s′, r | s, a). Choosing the highest-valued action instead gives the optimality equation.',
      ],
      [
        'State A gives reward 1 and moves to B; B gives 0 and moves back to A. With γ = 0.9, roughly what is v(A)?',
        ['5.3', '10', '1.9'],
        0,
        'v(A) = 1 + 0.9 × 0.9 v(A), so v(A) = 1/(1 − 0.81) ≈ 5.26. The reward arrives every other step, so the value is about half of 1/(1 − 0.9) = 10.',
      ],
      [
        'Why is the target r + γv(s′) useful for learning?',
        [
          'It is a one-sample estimate of the Bellman equation’s right-hand side',
          'It is always exactly equal to the true return from that state',
          'It removes the need to observe any rewards from the environment',
        ],
        0,
        'If v were exact, its expectation would equal v(s). Using it as a target, with the current estimate, is temporal-difference learning.',
      ],
    ],
    [
      [
        'Write down and explain the Bellman expectation equation.',
        [
          'v_π(s) = Σ_a π(a|s) Σ_{s′,r} p(s′,r|s,a)[r + γv_π(s′)].',
          'Value now equals the expected immediate reward plus the discounted value of the successor state.',
          'For a fixed policy it is a linear system with a unique solution when γ < 1.',
          'Sampling one transition gives the TD target used by value learning.',
        ],
        'Why does iterating the Bellman update converge?',
        'The Bellman operator is a γ-contraction in the max norm: applying it to two value functions brings them at least a factor γ closer together. By the Banach fixed-point theorem, repeated application converges to the unique fixed point, v_π, from any starting values, which is exactly iterative policy evaluation.',
      ],
      [
        'How do the Bellman equations for v and q differ?',
        [
          'The v equation averages over the policy’s action in the current state, then over transitions.',
          'The q equation fixes the first action, averages over transitions, then over the policy’s next action.',
          'They are linked by v_π(s) = Σ_a π(a|s) q_π(s,a) and q_π(s,a) = E[r + γv_π(s′)].',
        ],
        'Which one do you need to pick actions without a model?',
        'q. With only v, choosing the best action requires knowing p(s′, r | s, a) to look one step ahead. With q you simply compare q(s, a) across actions, which is why model-free control methods such as SARSA and Q-learning learn action values.',
      ],
    ],
  ),
  lesson(
    'bellman-optimality',
    'Optimal policies and the Bellman optimality equation',
    'Bellman equations',
    ['sb:3.6', 'sb:3.7', 'su:optimal-q', 'su:bellman'],
    [
      'Optimal value functions v* and q*',
      'The Bellman optimality equation and its max',
      'Why acting greedily on q* is optimal',
    ],
    'A policy is at least as good as another if its value is at least as high in every state, and there is always at least one optimal policy that is at least as good as all others. All optimal policies share the optimal value functions, v*(s) = max_π v_π(s) and q*(s, a) = max_π q_π(s, a). These satisfy the Bellman optimality equation, which replaces the policy’s average with a maximum: v*(s) = max_a Σ_{s′,r} p(s′, r | s, a)[r + γv*(s′)], and q*(s, a) = Σ_{s′,r} p(s′, r | s, a)[r + γ max_{a′} q*(s′, a′)].\n\nOnce q* is known, acting optimally is easy: in each state, pick an action that maximizes q*(s, a). A one-step greedy choice suffices because q* already accounts for every future consequence, which is why so many methods aim to learn q*, and why Q-learning’s target contains a max. The max makes the optimality equation nonlinear, so it cannot be solved as a linear system, and solving it exactly needs the model, memory for every state and a great deal of computation. Sutton and Barto stress that in real problems these are never all available, so the practical goal is a good approximation, which can concentrate effort on the states that are actually encountered.',
    'The optimality equation says the best you can do from here is the best action’s reward plus the best you can do from wherever it leads. Know that number for every action and you just pick the biggest.',
    'In a state with q*(s, left) = 3 and q*(s, right) = 5, the optimal value is v*(s) = 5 and an optimal policy goes right. If both were 5, either action, or any mixture of them, would be optimal.',
    [
      'Define v* and q* as the best achievable values over all policies.',
      'Replace the policy average in the Bellman equation with a max over actions.',
      'Act greedily with respect to q* to obtain an optimal policy.',
    ],
    'Assuming a greedy policy on any value estimate is optimal. Greedy on q* is optimal; greedy on an inaccurate Q can be badly wrong, and maximizing over noisy estimates systematically overestimates.',
    [
      [
        'How does the Bellman optimality equation differ from the expectation equation?',
        [
          'It takes a max over actions instead of averaging over a policy',
          'It averages over all policies instead of following just one',
          'It drops the discount, so future rewards count in full',
        ],
        0,
        'The expectation equation weights actions by π(a | s); the optimality equation chooses the best action, which describes the value of acting optimally.',
      ],
      [
        'Why is acting greedily with respect to q* optimal?',
        [
          'q* already includes the value of acting optimally afterwards',
          'Greedy choices are optimal for any value function at all',
          'q* measures only the immediate reward, which is all that counts',
        ],
        0,
        'q*(s, a) is the return from taking a and then behaving optimally, so the action with the highest q* starts an optimal course of action.',
      ],
      [
        'Why can the Bellman optimality equation not be solved as a linear system?',
        [
          'The max over actions makes it nonlinear',
          'It has no solution when rewards are random',
          'It has a separate solution for every state',
        ],
        0,
        'For a fixed policy the equations are linear; the max makes the optimality equations piecewise linear, so they are solved iteratively, as in value iteration.',
      ],
    ],
    [
      [
        'What is the Bellman optimality equation, and how is it used?',
        [
          'v*(s) = max_a Σ p(s′,r|s,a)[r + γv*(s′)]; for q*, the max moves inside to the next action.',
          'Its solution gives the optimal values shared by every optimal policy.',
          'Acting greedily on q* is optimal, because q* already accounts for the future.',
          'Value iteration and Q-learning turn it into update rules.',
        ],
        'Is the optimal policy unique?',
        'Not necessarily. The optimal value functions are unique, but when several actions tie for the maximum of q*, any of them, or any mixture, is optimal. A finite MDP always has at least one deterministic optimal policy.',
      ],
      [
        'Why is solving for q* exactly impractical in real problems?',
        [
          'It needs the dynamics model, which is usually unknown.',
          'It needs a value for every state–action pair, impossible for huge or continuous state spaces.',
          'The computation grows with the number of states and actions.',
          'So we approximate: learn from samples, use function approximation and focus on states actually visited.',
        ],
        'What is the cost of approximating q* with a neural network?',
        'The guarantees disappear. Bootstrapped targets built from an approximate max overestimate, errors feed back into the targets and, with off-policy data, learning can diverge. DQN-style methods add replay, a target network and fixes such as double Q-learning to keep this under control.',
      ],
    ],
  ),
  lesson(
    'dynamic-programming',
    'Dynamic programming and generalized policy iteration',
    'Bellman equations',
    ['sb:4.1', 'sb:4.2', 'sb:4.3', 'sb:4.4', 'sb:4.6'],
    [
      'Iterative policy evaluation',
      'Policy improvement, policy iteration and value iteration',
      'Generalized policy iteration as the pattern behind RL',
    ],
    'Dynamic programming computes value functions and optimal policies when the full model of the MDP is known. Policy evaluation turns the Bellman expectation equation into an update, sweeping over all states and replacing each value with the expected one-step reward plus the discounted value of the successors, until the values stop changing. The policy improvement theorem then says that acting greedily with respect to v_π gives a policy at least as good as π, and strictly better unless π is already optimal. Alternating the two — evaluate, improve, evaluate, improve — is policy iteration, which reaches an optimal policy in a finite MDP, often in surprisingly few iterations.\n\nValue iteration shortens the evaluation step to a single sweep and combines it with improvement, applying the Bellman optimality update directly: v(s) ← max_a Σ p(s′, r | s, a)[r + γv(s′)]. Sutton and Barto call the general pattern generalized policy iteration (GPI): two interacting processes, one making the value function consistent with the current policy and one making the policy greedy with respect to the current values, each carried out to any degree. Almost every RL method fits this mould, including Monte Carlo and TD control and actor-critic methods, in which the critic evaluates and the actor improves. Dynamic programming itself needs the model and sweeps over every state, which limits it to small problems, but its ideas carry over to methods that learn from samples.',
    'Policy iteration is like improving a commute: measure how long each route really takes with your current habits, switch to the routes that look faster, then measure again. Stop when switching no longer helps.',
    'In a small gridworld with a known model, start from a random policy. One round of evaluation gives values that rise toward the goal; acting greedily on them already points most squares toward the goal, and after two or three rounds of evaluation and improvement the policy stops changing, which means it is optimal.',
    [
      'Evaluate: apply the Bellman expectation update until v approximates v_π.',
      'Improve: make the policy greedy with respect to the current values.',
      'Repeat, or interleave the two steps loosely, as generalized policy iteration.',
    ],
    'Thinking dynamic programming is a learning method. It assumes a perfect model and sweeps every state; RL methods borrow its updates but estimate them from experience, because the model is usually unknown.',
    [
      [
        'What does the policy improvement theorem guarantee?',
        [
          'A policy greedy on v_π is at least as good as π',
          'Any change to a policy makes it at least as good',
          'A greedy policy is optimal after one improvement',
        ],
        0,
        'Acting greedily with respect to π’s own values cannot do worse than π in any state, and does strictly better somewhere unless π is already optimal.',
      ],
      [
        'How does value iteration differ from policy iteration?',
        [
          'It folds evaluation into one max update per sweep',
          'It evaluates the policy exactly before improving it',
          'It needs no model of the environment’s transitions',
        ],
        0,
        'Value iteration truncates policy evaluation to a single sweep combined with the greedy max, rather than evaluating each policy to convergence. Both need the model.',
      ],
      [
        'In Sutton and Barto’s terms, how does an actor-critic method fit generalized policy iteration?',
        [
          'The critic evaluates the policy and the actor improves it',
          'The actor evaluates the policy and the critic improves it',
          'It does not; it replaces evaluation with pure search',
        ],
        0,
        'The critic’s value estimate plays the role of policy evaluation, and the actor’s update toward higher-advantage actions plays the role of policy improvement.',
      ],
    ],
    [
      [
        'Explain policy iteration and value iteration.',
        [
          'Both assume a known model and compute optimal policies by dynamic programming.',
          'Policy iteration alternates full policy evaluation with greedy improvement and converges in finitely many iterations.',
          'Value iteration applies the Bellman optimality update directly, one evaluation sweep per improvement.',
          'Both are instances of generalized policy iteration.',
        ],
        'Which one would you use, and why?',
        'Value iteration does less work per iteration but may need many sweeps; policy iteration does expensive evaluations but usually converges in very few iterations. Modified policy iteration, with a few evaluation sweeps per improvement, often works best. For large problems neither is used directly; their sample-based descendants are.',
      ],
      [
        'What is generalized policy iteration, and why does it matter beyond dynamic programming?',
        [
          'GPI is the interplay of policy evaluation and policy improvement, each done to any degree.',
          'Evaluation makes values consistent with the policy; improvement makes the policy greedy on the values.',
          'Monte Carlo control, SARSA, Q-learning and actor-critic methods all follow this pattern.',
          'It gives a common lens for comparing algorithms: how they evaluate, and how they improve.',
        ],
        'Where do policy-gradient methods sit in that picture?',
        'A pure policy-gradient method such as REINFORCE improves the policy directly from sampled returns, with no learned evaluation. Adding a learned value function as a critic restores the evaluation half, which is what turns it into an actor-critic method; PPO is one such method.',
      ],
    ],
  ),
  lesson(
    'mc-td',
    'Learning from experience: Monte Carlo and TD',
    'Bellman equations',
    ['sb:5.1', 'sb:5.3', 'sb:6.1', 'sb:6.2', 'sb:6.3'],
    [
      'Monte Carlo estimation from complete returns',
      'Temporal-difference learning and bootstrapping',
      'The bias–variance trade-off between the two',
    ],
    'Without a model, values must be estimated from experience. Monte Carlo methods wait until an episode ends and average the returns that followed each visit to a state. This is unbiased, needs no model and makes no Markov assumption, but it only works for episodic tasks and has high variance, because each return depends on every later random reward and action. Monte Carlo control alternates such estimates with greedy improvement, which works only if every action keeps being tried, through exploring starts or soft policies such as ε-greedy.\n\nTemporal-difference learning updates after every step, using the current estimate of the next state in place of the rest of the return: V(S_t) ← V(S_t) + α[R_{t+1} + γV(S_{t+1}) − V(S_t)]. The bracketed quantity, the TD error δ_t, measures how surprised the estimate was, and updating an estimate from another estimate is called bootstrapping. TD targets have much lower variance than Monte Carlo returns but are biased while V is wrong. In practice TD often learns faster and works online and in continuing tasks, and Sutton and Barto show that on a fixed batch of data TD converges to the values that would be exactly right for the maximum-likelihood model of the Markov process, while Monte Carlo fits the observed returns. n-step and λ-returns interpolate between the two, and GAE applies the same idea to advantages.',
    'Monte Carlo grades a move by waiting to see how the whole game turns out. TD grades it as soon as it sees the next position, by asking how good that position looks. The first is honest but noisy; the second is quick but trusts its own guesses.',
    'In a variation on Sutton and Barto’s driving-home example, you estimate 30 minutes when leaving the office. Ten minutes in, you hit traffic and now expect 25 more minutes, 35 in total. TD moves the office estimate toward 35 straight away; Monte Carlo waits until you arrive, after 38 minutes say, and then moves it toward 38.',
    [
      'Monte Carlo: after the episode, move V(s) toward the observed return G_t.',
      'TD(0): after each step, move V(s) toward R + γV(s′) by a fraction of the TD error.',
      'Choose between them, or interpolate with n-step or λ-returns, to trade bias against variance.',
    ],
    'Assuming bootstrapping is always better because it is faster. With function approximation and off-policy data, bootstrapped targets are what can make learning unstable, and with a poor value estimate TD learns confidently wrong values.',
    [
      [
        'What does it mean that TD learning bootstraps?',
        [
          'It updates an estimate partly from another current estimate',
          'It resamples past episodes with replacement to cut variance',
          'It starts every episode from a randomly chosen initial state',
        ],
        0,
        'The TD target R + γV(S′) uses the current estimate V(S′) in place of the actual rest of the return.',
      ],
      [
        'Compared with Monte Carlo returns, TD targets usually have…',
        [
          'lower variance, but bias while the value estimate is wrong',
          'higher variance, but no bias, since they use real rewards',
          'lower variance and no bias, which is why TD is preferred',
        ],
        0,
        'One real reward plus an estimate is far less noisy than a sum of many random rewards, but the estimate’s errors carry into the target.',
      ],
      [
        'Which method can learn in a continuing task that never ends?',
        [
          'TD learning, because it updates after every step',
          'Monte Carlo, because it averages complete returns',
          'Neither, because both need episodes to finish',
        ],
        0,
        'Monte Carlo needs complete returns, which never arrive in a continuing task. TD updates online from each transition.',
      ],
    ],
    [
      [
        'Compare Monte Carlo and temporal-difference learning.',
        [
          'Monte Carlo uses complete returns: unbiased, high variance, and it needs episodes to end.',
          'TD uses R + γV(s′): biased while V is wrong, much lower variance, and it learns online and in continuing tasks.',
          'TD bootstraps and exploits the Markov property; Monte Carlo does not rely on it.',
          'n-step and λ-returns interpolate between them.',
        ],
        'When would you prefer Monte Carlo?',
        'When the Markov property is doubtful or the value estimate is poor, since Monte Carlo targets do not depend on V; when episodes are short; or when unbiased evaluation matters, such as measuring a fixed policy’s performance. REINFORCE uses Monte Carlo returns for the same reason, at the cost of variance.',
      ],
      [
        'What is the TD error, and where does it appear?',
        [
          'δ_t = R_{t+1} + γV(S_{t+1}) − V(S_t): the gap between a one-step target and the current estimate.',
          'TD learning moves V(S_t) by α times δ_t.',
          'With an accurate V, δ_t is an unbiased estimate of the advantage of the action taken.',
          'Actor-critic methods use it as the advantage signal, and GAE sums discounted TD errors.',
        ],
        'Why is the TD error an estimate of the advantage?',
        'Its expectation given s and a is E[r + γv_π(s′)] − v_π(s) = q_π(s, a) − v_π(s), which is exactly the advantage when V equals the true v_π. With an approximate V it is biased, and that bias is what GAE’s λ trades against variance.',
      ],
    ],
  ),
  lesson(
    'function-approx',
    'Value function approximation',
    'Bellman equations',
    ['sb:9.1', 'sb:9.3', 'sb:9.7', 'sb:10.1', 'value-papers:dqn'],
    [
      'Why tables do not scale',
      'Semi-gradient TD with a parameterized value function',
      'Generalization, and what DQN added for neural networks',
    ],
    'Tabular methods store a separate value for each state, which is impossible when states are images or continuous measurements and pointless when most states are never visited twice. Function approximation represents the value as v̂(s, w), with a parameter vector w far smaller than the number of states, such as a linear function of features or a neural network, so that learning about one state generalizes to similar ones. Prediction then becomes a regression problem: minimize the mean squared value error, weighted by how often each state is visited under the policy.\n\nWith a Monte Carlo target the update is ordinary stochastic gradient descent. With a bootstrapped TD target, R + γv̂(S′, w), the target itself depends on w, and the standard update ignores that dependence, which is why it is called semi-gradient. Semi-gradient TD is not a true gradient method and its guarantees are weaker, but it is fast and, with linear features and on-policy data, converges near the best linear solution. Chapter 10 extends this to control by approximating q̂(s, a, w). DQN applied the idea to Atari with a convolutional network over the last four frames, adding experience replay, which reuses past transitions in random order; its later Nature version added a target network that holds the bootstrap target fixed for a while. Both address instabilities that arise from combining neural networks with bootstrapping and off-policy data.',
    'Instead of a notebook with one entry per situation, the agent learns a formula that rates situations from their features. Learning that one position is good automatically raises the estimate for similar positions.',
    'A robot arm’s state has six continuous joint angles, so a table would need an entry for every combination. A small neural network v̂(s, w) with a few thousand weights takes the angles as input and outputs a value, and an update after one transition also shifts the values of nearby configurations.',
    [
      'Choose a parameterized value function: linear features or a neural network.',
      'Define a target: the Monte Carlo return or a bootstrapped TD target.',
      'Take a semi-gradient step on the squared error between the target and v̂(s, w).',
    ],
    'Treating the TD target as a fixed label and expecting supervised-learning stability. The target moves whenever w changes, and with off-policy data the combination can diverge, which is the deadly triad covered later.',
    [
      [
        'Why is semi-gradient TD called semi-gradient?',
        [
          'It ignores how the bootstrapped target depends on the weights',
          'It updates only half of the weights at each training step',
          'It uses a gradient for the policy but not for the value',
        ],
        0,
        'The update differentiates v̂(S, w) but treats R + γv̂(S′, w) as a constant, although it also depends on w.',
      ],
      [
        'What is the main benefit of approximating values instead of using a table?',
        [
          'Learning about one state generalizes to similar, unseen states',
          'Approximate values are always more accurate than tabular ones',
          'It removes the need to choose a target for each update',
        ],
        0,
        'Shared parameters mean an update for one state changes the estimates for others with similar features, which is essential when most states are never revisited.',
      ],
      [
        'What did experience replay add in DQN?',
        [
          'Reuse of past transitions in random order, breaking correlations',
          'A second network that picks actions while the first evaluates them',
          'A model of the environment used to plan several steps ahead',
        ],
        0,
        'Sampling stored transitions at random decorrelates consecutive updates and lets each transition be used many times, which off-policy Q-learning allows.',
      ],
    ],
    [
      [
        'Why do we need function approximation in RL, and what changes when we use it?',
        [
          'Real state spaces are huge or continuous, so tables can neither store nor generalize values.',
          'A parameterized v̂(s, w) or q̂(s, a, w) generalizes across similar states.',
          'Prediction becomes regression on a moving, bootstrapped target, using semi-gradient updates.',
          'Tabular convergence guarantees are lost, especially off-policy.',
        ],
        'Why did DQN need experience replay and a target network?',
        'Consecutive transitions are strongly correlated and the data distribution shifts as the policy changes, which destabilizes a network trained by SGD; replaying random past transitions decorrelates updates and reuses data. The target network, introduced in the Nature version, computes bootstrap targets with older weights held fixed for many steps, so the regression target does not chase the network being updated.',
      ],
      [
        'What is the difference between a gradient method and a semi-gradient method for TD?',
        [
          'A true gradient method differentiates the whole loss, including how the target depends on the weights.',
          'Semi-gradient TD treats the target R + γv̂(S′, w) as a constant and differentiates only v̂(S, w).',
          'Semi-gradient TD is simpler and faster, converges in the linear on-policy case, but can diverge off-policy.',
          'Gradient-TD methods restore convergence at the cost of extra complexity.',
        ],
        'Why not simply minimize the Bellman error by true gradient descent?',
        'Sutton and Barto show it is a poor objective: an unbiased sample gradient needs two independent samples of the next state, which ordinary experience does not provide, and the Bellman error is not even learnable from observed data in general. Practical methods therefore use semi-gradient TD, or the projected Bellman error behind gradient-TD methods.',
      ],
    ],
  ),
];
