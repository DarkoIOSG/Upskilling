import { lessonFactory } from '../lib/theory-types';

const lesson = lessonFactory('rl', true);

// Policy gradients, baselines and advantage estimation, actor-critic methods,
// and TRPO and PPO. Mapped to Sutton and Barto chapters 12 and 13, Spinning Up
// Part 3 and its algorithm pages, the PPO and GAE papers, and supporting papers.
export const policyLessons = [
  lesson(
    'policy-methods',
    'Why optimize the policy directly',
    'Policy gradients',
    ['sb:13.1', 'su:taxonomy', 'su:vpg'],
    [
      'Parameterized policies and the objective J(θ)',
      'Advantages over choosing actions from learned values',
      'On-policy learning and its cost in samples',
    ],
    'Value-based methods learn action values and act greedily on them. Policy-based methods instead parameterize the policy itself, π(a | s, θ), and adjust θ to maximize the expected return J(θ). Sutton and Barto list the advantages. The policy can approach a deterministic one where that is best, whereas ε-greedy selection always keeps some randomness; it can represent the best stochastic policy when one is needed, as in partially observed problems or games of bluff; it handles large and continuous action spaces naturally, because nothing has to be maximized over actions; it may be a simpler function to approximate than the values; and its action probabilities change smoothly with θ, unlike a greedy policy, which can flip from one action to another after a tiny change in the estimated values.\n\nThe price is sample efficiency. Spinning Up notes that policy optimization is almost always performed on-policy: each update uses only data collected by the latest version of the policy, so old data cannot simply be reused, whereas Q-learning methods can learn from data gathered at any point. In exchange, policy optimization directly optimizes the thing you care about and tends to be stable and reliable, while Q-learning optimizes a self-consistency equation only indirectly related to performance and has more failure modes, though it is substantially more sample-efficient when it works. Vanilla policy gradient, TRPO and PPO are all policy-optimization methods, and most practical ones also learn a value function to reduce variance.',
    'Instead of learning how good every move is and then picking the best, learn the habit of choosing moves directly, and nudge that habit toward whatever earns more reward.',
    'A robot arm with seven continuous joint torques has infinitely many actions, so picking the action that maximizes a learned Q-function needs an optimization at every step. A Gaussian policy simply outputs a mean torque for each joint and samples around it, and policy gradients adjust those means and spreads directly.',
    [
      'Parameterize a stochastic policy π(a | s, θ), such as a softmax or a Gaussian.',
      'Define J(θ), the expected return of following it.',
      'Estimate ∇J(θ) from the policy’s own trajectories and take gradient ascent steps.',
    ],
    'Expecting policy-gradient methods to reuse old data the way DQN does. Their gradient is defined for the current policy; using stale data without correction, such as importance weights or PPO’s clipping, gives the wrong gradient.',
    [
      [
        'Which is an advantage of parameterizing the policy directly?',
        [
          'It handles continuous actions without maximizing over them',
          'It reuses old experience more efficiently than Q-learning',
          'It needs no exploration, since the policy is deterministic',
        ],
        0,
        'A parameterized policy outputs actions, or a distribution over them, directly, so no maximization over a continuous action space is needed.',
      ],
      [
        'Why is a greedy policy on learned action values hard to improve smoothly?',
        [
          'A tiny change in the values can flip which action is chosen',
          'Greedy policies cannot be represented by a neural network',
          'Action values cannot be learned without a model of the task',
        ],
        0,
        'The argmax is discontinuous in the values. A parameterized stochastic policy changes its probabilities smoothly, which gives stronger convergence guarantees.',
      ],
      [
        'According to Spinning Up, what do Q-learning methods gain over policy optimization when they work?',
        [
          'Better sample efficiency, because they can reuse data',
          'Greater stability, because they optimize performance directly',
          'Simpler theory, because they never bootstrap their targets',
        ],
        0,
        'Q-learning can learn from data collected at any time, while policy optimization usually needs fresh on-policy data for every update.',
      ],
    ],
    [
      [
        'When would you choose a policy-gradient method over a value-based method such as DQN?',
        [
          'Continuous or very large action spaces, where maximizing over Q is hard.',
          'When a stochastic policy is needed or desirable.',
          'When stability matters more than sample efficiency, since policy optimization targets performance directly.',
          'When environment interaction is cheap, as in fast simulators, so on-policy data is affordable.',
        ],
        'What do you lose?',
        'Sample efficiency. On-policy methods discard data after each update, so they typically need many more environment steps than off-policy methods such as DQN or SAC. Their gradient estimates are also noisy, which is why baselines, critics and large batches are used.',
      ],
      [
        'What objective do policy-gradient methods maximize?',
        [
          'J(θ) = E_{τ∼π_θ}[R(τ)], the expected return of trajectories generated by the policy.',
          'In episodic tasks this is the value of the start state, v_{π_θ}(s₀).',
          'The difficulty is that the trajectory distribution depends on θ, so the gradient cannot be taken through the samples directly.',
          'The policy gradient theorem gives an estimator that needs no model of the dynamics.',
        ],
        'Why can’t you just backpropagate through the environment?',
        'The environment is usually a black box: its transitions and rewards are not differentiable, and often not even known. The likelihood-ratio trick avoids the problem by differentiating only the log-probabilities of the policy’s own actions, which are under our control.',
      ],
    ],
  ),
  lesson(
    'pg-theorem',
    'The policy gradient theorem',
    'Policy gradients',
    ['sb:13.2', 'su:simplest-pg', 'su:eglp', 'pg-papers:sutton-pg'],
    [
      'The log-derivative (likelihood-ratio) trick',
      'Why the gradient needs no model of the dynamics',
      'Reading ∇J as weighted maximum likelihood',
    ],
    'The gradient of J(θ) seems to need the derivative of the state distribution, which depends on the unknown environment. The policy gradient theorem removes that dependence. Spinning Up derives it in a few lines with the log-derivative trick, ∇_θP(τ | θ) = P(τ | θ)∇_θ log P(τ | θ). The probability of a trajectory is a product of start-state, transition and policy probabilities; taking the log turns it into a sum, and only the policy terms depend on θ, so the dynamics drop out of the gradient. The result is ∇_θJ(θ) = E_τ[Σ_t ∇_θ log π_θ(a_t | s_t) R(τ)], an expectation that can be estimated by sampling trajectories from the current policy.\n\nSutton and Barto state the theorem as ∇J(θ) ∝ Σ_s μ(s) Σ_a q_π(s, a)∇π(a | s, θ), where μ is the on-policy distribution over states; Sutton, McAllester, Singh and Mansour proved it with function approximation in 1999. Read the sampled form as weighted maximum likelihood: ∇ log π(a | s) is the direction that makes action a more likely in state s, and the weight — the return, or better a value or advantage estimate — says how hard to push. Good outcomes push their actions’ probabilities up; bad ones push them down. Spinning Up’s expected grad-log-prob lemma adds a key fact: the expectation of ∇ log π over the policy’s own actions is zero, which is what makes baselines possible.',
    'You cannot see how the world reacts to your parameters, but you can see how your parameters change the odds of each action you took. Make the actions that led to good results more likely and the ones that led to bad results less likely.',
    'An episode in which the agent pressed “jump” at step 10 earns a return of +8. That step’s gradient term is ∇ log π(jump | s₁₀) × 8: move θ in the direction that makes jumping in that state more likely, scaled by 8. An episode with return −2 would push its actions the other way.',
    [
      'Write the trajectory probability and take its log, so the dynamics separate from the policy.',
      'Differentiate: only the Σ log π(a_t | s_t) terms depend on θ.',
      'Estimate the expectation from sampled trajectories, weighting each ∇ log π by a return or advantage.',
    ],
    'Thinking the policy gradient needs a differentiable environment or reward. It needs only the gradient of the policy’s own log-probabilities; rewards enter as plain numbers that weight those gradients.',
    [
      [
        'Why do the environment’s dynamics drop out of the policy gradient?',
        [
          'In the log trajectory probability, only the policy terms depend on θ',
          'The dynamics are assumed deterministic, so their gradient is zero',
          'The theorem applies only when the dynamics are known and simulated',
        ],
        0,
        'log P(τ | θ) is a sum of start-state, transition and policy log-probabilities; the first two do not involve θ, so their gradients vanish.',
      ],
      [
        'In ∇J = E[Σ ∇ log π(a_t | s_t) R(τ)], what does ∇ log π(a_t | s_t) point toward?',
        [
          'Parameters that make action a_t more likely in state s_t',
          'Parameters that maximize the reward of the next transition',
          'Parameters that make every action equally likely in s_t',
        ],
        0,
        'It is the gradient of the log-likelihood of the action taken. The return or advantage then scales and signs that push.',
      ],
      [
        'What does the expected grad-log-prob lemma state?',
        [
          'The expectation of ∇ log π over the policy’s own actions is zero',
          'The expectation of log π over the policy’s own actions is zero',
          'The gradient of log π is always smaller than the gradient of π',
        ],
        0,
        'Σ_a π(a | s)∇ log π(a | s) = Σ_a ∇π(a | s) = ∇1 = 0. That is why a state-only baseline adds no bias.',
      ],
    ],
    [
      [
        'Derive or explain the policy gradient.',
        [
          'J(θ) = E_τ[R(τ)]; use the log-derivative trick ∇P = P∇ log P.',
          'log P(τ|θ) = log ρ(s₀) + Σ log P(s_{t+1}|s_t,a_t) + Σ log π_θ(a_t|s_t); only the last sum depends on θ.',
          'So ∇J = E[Σ_t ∇ log π_θ(a_t|s_t) R(τ)], estimable from sampled trajectories without a model.',
          'In practice R(τ) is replaced by the reward-to-go, Q or an advantage estimate to reduce variance.',
        ],
        'Why is this called a likelihood-ratio or score-function estimator?',
        'Because it differentiates the log-likelihood of the sampled actions, and ∇ log π is the score function from statistics. The same estimator appears wherever you need the gradient of an expectation over a distribution you can sample from but not differentiate through, such as in variational inference, and it always has high variance without a baseline.',
      ],
      [
        'How is a policy-gradient update related to supervised learning?',
        [
          'Σ ∇ log π(a_t|s_t) is the gradient of the log-likelihood of the actions taken, as in classification with the action as the label.',
          'The policy gradient weights each term by the return or advantage, so it is weighted maximum likelihood.',
          'Negative weights push probability away from bad actions, which ordinary supervised learning never does.',
          'The data come from the policy itself, so the dataset changes after every update.',
        ],
        'So can you train it with a standard cross-entropy loss?',
        'Effectively yes: implementations minimize −Σ log π(a_t|s_t)Â_t with the advantages held constant, whose gradient is the policy gradient. Spinning Up warns that this is not a loss in the usual sense: it is meaningful only at the current parameters on data from the current policy, and its value does not track performance.',
      ],
    ],
  ),
  lesson(
    'reinforce',
    'REINFORCE and reward-to-go',
    'Policy gradients',
    ['sb:13.3', 'su:reward-to-go', 'su:implementing', 'pg-papers:williams'],
    [
      'The REINFORCE update',
      'Reward-to-go: only later rewards matter for an action',
      'Why the policy-gradient “loss” is not a loss',
    ],
    'REINFORCE (Williams, 1992) is the policy gradient estimated by Monte Carlo: run an episode with the current policy, then for every step update θ ← θ + αγ^t G_t ∇ log π(A_t | S_t, θ), where G_t is the return from step t onward. Sutton and Barto present it as the simplest policy-gradient algorithm: unbiased, with good convergence properties for small enough step sizes, but with high variance and therefore slow learning. Using G_t rather than the whole episode’s return is the reward-to-go form. Spinning Up explains why it is valid: an action cannot affect rewards that came before it, so those rewards only add noise to its weight, and dropping them leaves the expected gradient unchanged while reducing variance.\n\nIn code, REINFORCE is implemented by building a pseudo-loss whose gradient equals the policy-gradient estimate: the negative mean of log π(a_t | s_t) times the reward-to-go, with the weights treated as constants. Spinning Up stresses that this is not a loss function in the usual sense. Its data distribution depends on the parameters, and it does not measure performance: minimizing it for a given batch has no guarantee whatsoever of improving the expected return, and its value can fall while returns get worse. One gradient step on fresh data is what the theory supports, which is why vanilla policy gradient collects a new batch after every update, and why PPO needs extra machinery to take several steps safely.',
    'Play a whole game, then go back through every move and nudge it to be more or less likely depending on how much reward came after it. Rewards earned before a move had nothing to do with that move, so they are left out.',
    'An episode’s four actions are followed by rewards of 2, 0, 0 and 3, with γ = 1. The full return, 5, would weight every action equally. The reward-to-go weights are 5, 3, 3 and 3: the first reward, 2, came before actions two to four and could not have been caused by them, so it no longer adds noise to their updates.',
    [
      'Run a full episode with the current stochastic policy.',
      'Compute the reward-to-go G_t for every step.',
      'Step θ along Σ_t G_t ∇ log π(a_t | s_t), then collect a fresh episode.',
    ],
    'Reporting the policy-gradient pseudo-loss as a measure of progress. It can fall while the policy gets worse; track the average episode return instead.',
    [
      [
        'Why is using the reward-to-go instead of the full return valid?',
        [
          'An action cannot affect rewards that came before it',
          'Earlier rewards are always smaller than later ones',
          'Discounting makes the earlier rewards exactly zero',
        ],
        0,
        'Past rewards are independent of the current action given the state, so their contribution to the expected gradient is zero; removing them only removes noise.',
      ],
      [
        'What is REINFORCE’s main weakness?',
        [
          'High-variance gradient estimates, so learning is slow',
          'Biased gradient estimates that converge to the wrong policy',
          'It needs a model of the environment to compute its returns',
        ],
        0,
        'Monte Carlo returns depend on every later random action and transition, so the estimates are unbiased but very noisy.',
      ],
      [
        'According to Spinning Up, what does a falling policy-gradient “loss” tell you about performance?',
        [
          'Nothing reliable; it can fall while the returns get worse',
          'That the expected return is rising at the same rate',
          'That the value function has converged to the true values',
        ],
        0,
        'The pseudo-loss only has the right gradient at the current parameters on current data. Its value is not a performance measure.',
      ],
    ],
    [
      [
        'Describe REINFORCE and its limitations.',
        [
          'Monte Carlo policy gradient: sample episodes, then step along Σ G_t ∇ log π(a_t|s_t).',
          'Unbiased, simple, and needs no value function or model.',
          'Very high variance, since G_t depends on all later randomness; it needs many samples and small steps.',
          'On-policy: each batch is used once, so it is sample-inefficient.',
        ],
        'How would you reduce its variance without introducing bias?',
        'Use the reward-to-go instead of the full return, and subtract a baseline that depends only on the state, typically a learned value function, so the weight becomes G_t − V(s_t). Both leave the expected gradient unchanged, and larger batches help too. Bootstrapping with a critic reduces variance further, but introduces bias.',
      ],
      [
        'Why should you not take many gradient steps on the same batch in vanilla policy gradient?',
        [
          'The estimator is valid only at the policy that collected the data.',
          'After a step the batch no longer represents the new policy, so the pseudo-loss stops tracking performance.',
          'Repeated steps overfit the batch and can collapse the policy, as Spinning Up warns.',
          'TRPO and PPO exist to allow larger or repeated updates safely.',
        ],
        'How does PPO make several epochs on one batch safe?',
        'It uses probability ratios to correct for the policy having moved since the data were collected, and clips the objective so there is no incentive to push a ratio outside [1 − ε, 1 + ε]. Spinning Up’s implementation also stops the update early if the KL divergence from the old policy exceeds a target.',
      ],
    ],
  ),
  lesson(
    'baselines',
    'Baselines',
    'Baselines and variance',
    ['sb:13.4', 'sb:2.8', 'su:baselines', 'su:eglp'],
    [
      'Why subtracting a baseline leaves the gradient unbiased',
      'The value function as the standard baseline',
      'Why a baseline reduces variance',
    ],
    'Any function b(s) of the state can be subtracted from the return in the policy gradient without changing its expectation: E[∇ log π(a | s) b(s)] = b(s) E[∇ log π(a | s)] = 0, by the expected grad-log-prob lemma. Sutton and Barto present REINFORCE with baseline, θ ← θ + α(G_t − b(S_t))∇ log π(A_t | S_t, θ), and note that the baseline can be any function, even a random variable, as long as it does not vary with the action. The same idea appears earlier in the book for gradient bandit algorithms, where the average reward so far serves as the baseline.\n\nA baseline helps because returns are often all positive, or all large, so without one every sampled action is pushed up and only the small differences between the pushes carry information. Subtracting the expected return from the state turns each weight into a measure of whether this outcome was better or worse than usual, which shrinks the variance of the estimate. The most common choice, as Spinning Up says, is the on-policy value function V_π(s), learned alongside the policy by regression on returns, and the weight G_t − V(s_t) is then an estimate of the advantage. Sutton and Barto’s short-corridor example shows REINFORCE with a value baseline learning much faster than without one.',
    'If every action in every game scores between 90 and 110 points, rewarding actions by their raw score teaches almost nothing. Compare each score with the usual score for that situation, and only the actions that did better than usual get credit.',
    'In one state the agent usually earns about 100. Two sampled actions lead to returns of 104 and 96. Without a baseline both are pushed up, with weights 104 and 96. With a baseline of 100 the weights become +4 and −4: one is encouraged and the other discouraged, and on average the gradient points the same way with far less noise.',
    [
      'Learn a baseline that depends only on the state, usually V(s).',
      'Replace the weight G_t with G_t − V(s_t).',
      'Update the policy with the new weights and refit V on the observed returns.',
    ],
    'Using a baseline that depends on the action taken, such as Q(s, a) or the return itself. That breaks the zero-expectation argument and biases the gradient unless it is corrected for.',
    [
      [
        'Why does subtracting a state-dependent baseline leave the policy gradient unbiased?',
        [
          'The expected value of ∇ log π over the policy’s actions is zero',
          'The baseline is always smaller than the return it is taken from',
          'The baseline is learned with the same gradient as the policy',
        ],
        0,
        'Because b(s) does not depend on the action, E[∇ log π(a | s) b(s)] factors into b(s) times zero.',
      ],
      [
        'Which baseline would bias the policy gradient?',
        [
          'One that depends on the action that was taken',
          'A learned estimate of the state value V(s)',
          'A constant, such as the average return so far',
        ],
        0,
        'An action-dependent term no longer factors out of the expectation over actions, so subtracting it changes the expected gradient.',
      ],
      [
        'Why does a baseline reduce variance when all returns are large and positive?',
        [
          'Without one, every action is pushed up and only small differences carry information',
          'Without one, the gradient is biased toward actions taken late in the episode',
          'With one, the policy no longer needs to sample its actions at random',
        ],
        0,
        'Centring the weights around the expected return makes better-than-usual actions positive and worse-than-usual ones negative, removing a large shared component.',
      ],
    ],
    [
      [
        'What is a baseline in policy gradients, and why does it not introduce bias?',
        [
          'A function b(s) subtracted from the return in the gradient estimate.',
          'E_{a∼π}[∇ log π(a|s) b(s)] = b(s)∇Σ_a π(a|s) = b(s)∇1 = 0.',
          'So the expected gradient is unchanged, while the variance can fall a lot.',
          'The usual choice is a learned V(s), which makes the weight an advantage estimate.',
        ],
        'What is the variance-minimizing baseline?',
        'It is not exactly V(s): the optimal constant baseline weights returns by the squared norm of ∇ log π, b* = E[‖∇ log π‖²G] / E[‖∇ log π‖²]. In practice V(s) is close enough, easier to learn and gives the advantage interpretation, so it is almost always used.',
      ],
      [
        'Why do policy-gradient methods learn a value function at all, if the gradient only needs returns?',
        [
          'To serve as a baseline that reduces variance without bias.',
          'To bootstrap: replace long, noisy returns with r + γV(s′), trading some bias for much lower variance.',
          'To compute advantage estimates such as GAE.',
          'This turns REINFORCE into an actor-critic method.',
        ],
        'Is REINFORCE with a value baseline an actor-critic method?',
        'Sutton and Barto say no: its value function is used only as a baseline for the Monte Carlo return, not as a critic. It becomes actor-critic when the value function is also used to estimate the rest of the return, as in the one-step target r + γV(s′), which introduces bias but reduces variance.',
      ],
    ],
  ),
  lesson(
    'advantage',
    'Advantage estimates and n-step returns',
    'Baselines and variance',
    ['su:pg-forms', 'su:advantage', 'sb:12.1', 'sb:12.2', 'gae:2'],
    [
      'The forms of the policy-gradient weight',
      'One-step, n-step and Monte Carlo advantage estimates',
      'λ-returns as a weighted average of n-step returns',
    ],
    'Spinning Up lists the weights that can multiply ∇ log π(a_t | s_t) without changing the expected gradient: the total return, the reward-to-go, the reward-to-go minus a baseline, the action value Q_π(s_t, a_t) and the advantage A_π(s_t, a_t). The advantage is the natural choice, because it measures exactly what the action contributed beyond the state’s typical value, but it must be estimated. The simplest estimates come from n-step returns. The one-step estimate is the TD error, δ_t = r_t + γV(s_{t+1}) − V(s_t); the n-step estimate sums n real rewards before bootstrapping, r_t + γr_{t+1} + … + γ^{n−1}r_{t+n−1} + γ^nV(s_{t+n}) − V(s_t); and as n grows it becomes the Monte Carlo return minus the baseline.\n\nShort horizons have low variance and high bias, because they lean on an imperfect V; long horizons have the reverse. Rather than choosing one n, the λ-return of Sutton and Barto’s chapter 12 averages all the n-step returns with weights (1 − λ)λ^{n−1}: λ = 0 gives the one-step TD target and λ = 1 the Monte Carlo return. TD(λ) computes the same thing incrementally with eligibility traces. The GAE paper sets up exactly this problem in its preliminaries — which advantage estimate to plug into the policy gradient — and the next lesson shows its answer, the λ-weighting applied to advantages.',
    'To judge an action, you can look one step ahead and trust your value guess for the rest, or watch everything that happens and trust nothing. Looking a few steps ahead, or blending all the horizons, lands in between.',
    'With γ = 1, suppose V(s_t) = 10, the reward is 2 and V(s_{t+1}) = 9, so the one-step advantage estimate is 2 + 9 − 10 = +1. If the actual rewards were 2, 3 and 4 until the episode ended, the Monte Carlo estimate is 9 − 10 = −1. They disagree because V(s_{t+1}) = 9 overestimated the 7 that actually followed, the bias the one-step estimate inherits.',
    [
      'Pick a weight for ∇ log π: the reward-to-go, Q or an advantage estimate.',
      'Estimate the advantage with an n-step return minus V(s_t), choosing how far to trust real rewards.',
      'Average across horizons with λ to balance bias and variance.',
    ],
    'Assuming a bootstrapped advantage is unbiased because the policy gradient theorem is exact. The theorem holds for the true advantage; any estimate built on an imperfect V inherits its errors.',
    [
      [
        'With γ = 1, a reward of 2, V(s_t) = 10 and V(s_{t+1}) = 9, what is the one-step advantage estimate?',
        ['+1', '−1', '+2'],
        0,
        'δ_t = r_t + γV(s_{t+1}) − V(s_t) = 2 + 9 − 10 = +1.',
      ],
      [
        'What happens to an n-step advantage estimate as n grows?',
        [
          'Its bias falls and its variance rises',
          'Its bias rises and its variance falls',
          'Both its bias and its variance fall',
        ],
        0,
        'More real rewards mean less reliance on V, so less bias, but each extra random reward adds variance.',
      ],
      [
        'In the λ-return, what does λ = 0 give?',
        [
          'The one-step TD target',
          'The Monte Carlo return',
          'An equal average of all n-step returns',
        ],
        0,
        'With weights (1 − λ)λ^{n−1}, λ = 0 puts all the weight on n = 1, the one-step target; λ = 1 gives the full return.',
      ],
    ],
    [
      [
        'What can you use as the weight in the policy gradient, and what are the trade-offs?',
        [
          'The total return or reward-to-go: unbiased, high variance.',
          'Reward-to-go minus V(s): still unbiased with a state-only baseline, lower variance.',
          'Q(s,a) or the true advantage: lowest variance in principle, but they must be estimated.',
          'Bootstrapped advantage estimates, such as the TD error, n-step returns and GAE, trade bias for variance.',
        ],
        'Why is the TD error the lowest-variance advantage estimate?',
        'It involves only one random reward and one random next state, with everything after that replaced by the estimate V(s_{t+1}). Every extra real reward added to the estimate brings in more randomness from later actions and transitions, so variance grows with the horizon while bias falls as less of the target depends on V.',
      ],
      [
        'Explain the λ-return and eligibility traces.',
        [
          'The λ-return is a weighted average of all n-step returns, with weight (1 − λ)λ^{n−1}.',
          'λ = 0 is one-step TD; λ = 1 is Monte Carlo.',
          'TD(λ) computes the same update incrementally with an eligibility trace that decays by γλ each step.',
          'Like n, λ trades bias against variance, but smoothly.',
        ],
        'What is an eligibility trace, intuitively?',
        'A short-term memory of which states, or which weights, were recently active. When a TD error occurs, every recently visited state is updated in proportion to its trace, so credit for a surprise spreads backward over recent steps, fading by γλ per step. It gives the λ-return’s effect online, without waiting for future rewards.',
      ],
    ],
  ),
  lesson(
    'gae',
    'Generalized advantage estimation',
    'Baselines and variance',
    ['gae:3', 'gae:4', 'gae:5', 'gae:6'],
    [
      'GAE as an exponentially weighted sum of TD errors',
      'The separate roles of γ and λ',
      'Computing GAE and value targets in practice',
    ],
    'Schulman, Moritz, Levine, Jordan and Abbeel (2015) define the generalized advantage estimator as Â_t = Σ_{l≥0}(γλ)^l δ_{t+l}, the discounted sum of future TD errors δ_t = r_t + γV(s_{t+1}) − V(s_t). It is the advantage version of the λ-return. With λ = 0 it is the single TD error, low in variance and biased unless V is exact; with λ = 1 it is the discounted return minus V(s_t), unbiased for the discounted objective but high in variance. In code it is computed backward along a trajectory with one line, Â_t = δ_t + γλÂ_{t+1}, and the critic’s value target is Â_t + V(s_t).\n\nThe paper is careful about what each parameter does. γ sets the scale of the value function, and γ < 1 introduces bias into the policy gradient whatever the value function’s accuracy; λ < 1 introduces bias only when the value function is inaccurate. Empirically, the best λ is much lower than the best γ, likely because λ introduces far less bias than γ for a reasonably accurate value function. Section 4 interprets GAE as reward shaping with the value function as the potential, and section 5 fits the value function with a trust region so it does not overfit each batch. GAE is now the default advantage estimator in PPO; Spinning Up’s PPO uses γ = 0.99 and λ = 0.97 by default.',
    'GAE adds up the surprises the critic sees over the next several steps, giving nearer surprises more weight. λ sets how quickly that weight fades: near 0 trusts the critic, near 1 trusts the observed rewards.',
    'With γ = 1 and λ = 0.5, suppose the TD errors along a trajectory are δ₀ = 2, δ₁ = −1 and δ₂ = 4, after which the episode ends. Working backward, Â₂ = 4, Â₁ = −1 + 0.5 × 4 = 1 and Â₀ = 2 + 0.5 × 1 = 2.5, the same as the sum 2 + 0.5 × (−1) + 0.25 × 4.',
    [
      'Compute TD errors δ_t = r_t + γV(s_{t+1}) − V(s_t) along the trajectory.',
      'Sweep backward with Â_t = δ_t + γλÂ_{t+1}, resetting at episode ends.',
      'Use Â_t to weight the policy gradient and Â_t + V(s_t) as the value target.',
    ],
    'Carrying the backward recursion across an episode boundary, or bootstrapping from the value of a terminal state. At a true terminal state the next value is zero; at a time-limit cut-off it is not, and the two must be handled differently.',
    [
      [
        'What is the generalized advantage estimator?',
        [
          'A discounted sum of future TD errors, with weights (γλ)^l',
          'A discounted sum of future rewards, with weights γ^l alone',
          'The average of the TD errors over every step in the batch',
        ],
        0,
        'Â_t = Σ_l (γλ)^l δ_{t+l}. The TD errors already contain V, so the sum is an advantage rather than a return.',
      ],
      [
        'According to the GAE paper, when does λ < 1 introduce bias?',
        [
          'Only when the value function is inaccurate',
          'Always, whatever the value function’s accuracy',
          'Only when the discount factor γ equals 1',
        ],
        0,
        'With an exact value function every TD error has the right expectation, so any λ gives an unbiased estimate; γ < 1, by contrast, always biases the gradient.',
      ],
      [
        'With γ = 1 and λ = 0.5, TD errors of 2, −1 and 4 end an episode. What is Â₀?',
        ['2.5', '5.0', '2.0'],
        0,
        'Â₀ = 2 + 0.5 × (−1) + 0.25 × 4 = 2.5, or backward: Â₂ = 4, Â₁ = 1, Â₀ = 2.5.',
      ],
    ],
    [
      [
        'Explain GAE and how λ affects the bias–variance trade-off.',
        [
          'Â_t = Σ_l (γλ)^l δ_{t+l}, with δ_t the TD error from a learned V.',
          'λ = 0: the one-step TD advantage, low variance, biased if V is wrong.',
          'λ = 1: the Monte Carlo return minus V, unbiased for the discounted objective but high variance.',
          'Intermediate λ, typically 0.9 to 0.97, works best; it is computed with a backward recursion.',
        ],
        'How do γ and λ differ in their effect?',
        'γ changes the objective: distant rewards are discounted and the value function is defined with that discount, so γ < 1 biases the gradient regardless of the critic. λ only changes how the advantage of that discounted objective is estimated, and introduces bias only through errors in V. The GAE paper found the best λ much lower than the best γ for that reason.',
      ],
      [
        'How do you handle episode ends and time limits when computing GAE?',
        [
          'At a true terminal state, the value of the next state is zero and the recursion stops.',
          'At a time-limit truncation the episode did not really end, so bootstrap from V of the last observed state.',
          'Treating truncations as terminations biases the values downward near the limit.',
          'In vectorized environments, reset the recursion separately for each environment at its own boundaries.',
        ],
        'Why does treating a time-out as termination hurt?',
        'It tells the critic that the state at the time limit has no future value, which is false: the same state seen earlier in an episode does have future rewards. The critic then gets inconsistent targets for identical states, which adds error to every advantage that depends on it. Gymnasium separates its terminated and truncated flags for this reason.',
      ],
    ],
  ),
  lesson(
    'actor-critic',
    'Actor-critic methods',
    'Actor-critic',
    ['sb:13.5', 'pg-papers:a3c', 'su:vpg'],
    [
      'The actor and the critic, and how they interact',
      'One-step actor-critic with the TD error',
      'Advantage actor-critic: A2C and A3C',
    ],
    'An actor-critic method learns two things: an actor, the policy π(a | s, θ), and a critic, a value function v̂(s, w) that evaluates it. Sutton and Barto’s one-step actor-critic replaces REINFORCE’s full return with the bootstrapped target R + γv̂(S′, w). After each step it computes the TD error δ = R + γv̂(S′, w) − v̂(S, w), moves the critic’s weights to reduce it, and moves the actor along δ∇ log π(A | S, θ). The TD error plays the role of the advantage: if the outcome was better than the critic expected, the action becomes more likely. Bootstrapping introduces bias but greatly reduces variance, and allows fully online learning, including in continuing tasks.\n\nIn deep RL the standard form is advantage actor-critic. Several copies of the environment run in parallel, each collecting a few steps; advantages are estimated with n-step returns or GAE; and one update combines a policy-gradient term, a value-regression term and usually an entropy bonus. Mnih and colleagues’ A3C ran the actor-learners asynchronously on CPU threads, updating shared parameters, and showed that the diversity of parallel actors stabilizes learning without a replay buffer. The synchronous version, A2C, waits for all actors and makes one batched update; it is simpler, suits GPUs and often works as well. PPO belongs to this family, with a different policy update.',
    'The actor plays; the critic watches and says after each move whether things went better or worse than it expected. The actor shifts toward moves that pleasantly surprised the critic, and the critic keeps refining its expectations.',
    'The critic values the current state at 5. The agent acts, receives a reward of 1 and lands in a state the critic values at 6, with γ = 1. The TD error is 1 + 6 − 5 = +2, so the actor raises that action’s probability and the critic raises its estimate for the first state.',
    [
      'Act with the actor and observe the reward and the next state.',
      'Compute the TD error, or an n-step or GAE advantage, using the critic.',
      'Update the critic to reduce its error and the actor along advantage × ∇ log π.',
    ],
    'Letting a poor critic drive the actor. Early in training the critic’s errors become the actor’s advantages, so a critic that learns too slowly, or overfits, steers the policy with noise or bias.',
    [
      [
        'In one-step actor-critic, what signal multiplies ∇ log π?',
        [
          'The critic’s TD error for the transition',
          'The full Monte Carlo return of the episode',
          'The critic’s value estimate of the state',
        ],
        0,
        'δ = R + γv̂(S′) − v̂(S) is a bootstrapped estimate of the advantage of the action just taken.',
      ],
      [
        'What did A3C rely on instead of a replay buffer to stabilize learning?',
        [
          'Many parallel actors exploring different parts of the environment',
          'A target network that is updated every few thousand steps',
          'A trust region limiting the size of each policy update',
        ],
        0,
        'Parallel actor-learners in different states decorrelate the updates, much as replay does for DQN, while keeping the data on-policy.',
      ],
      [
        'Why is REINFORCE with a value baseline not an actor-critic method in Sutton and Barto’s terms?',
        [
          'Its value function is only a baseline, never used to bootstrap',
          'It learns no value function, only the policy parameters',
          'Its policy is deterministic, so it needs no critic at all',
        ],
        0,
        'An actor-critic uses the value function to estimate the rest of the return. As a baseline alone, it reduces variance without bootstrapping.',
      ],
    ],
    [
      [
        'What is an actor-critic method, and why use one?',
        [
          'An actor (the policy) and a critic (a value function) learned together.',
          'The critic provides a bootstrapped advantage estimate, such as the TD error or GAE, for the actor’s gradient.',
          'Lower variance than REINFORCE and online learning, at the cost of bias from critic errors.',
          'A2C, A3C, PPO, DDPG, TD3 and SAC are all actor-critic methods.',
        ],
        'Should the actor and critic share a network?',
        'Sharing a trunk saves computation and lets the critic’s learning shape useful features, but the two losses can interfere: value targets have a different scale and can dominate the shared features. Shared networks need a weighted value-loss coefficient, as in PPO’s combined objective; separate networks are simpler to tune and are common for continuous control.',
      ],
      [
        'How does A2C differ from A3C?',
        [
          'A3C runs actor-learners asynchronously, each computing gradients and updating shared parameters.',
          'A2C waits for all parallel actors and makes one synchronous, batched update.',
          'Both use n-step returns, a value baseline and an entropy bonus, with no replay buffer.',
          'A2C uses GPUs more efficiently and is easier to reproduce.',
        ],
        'Why do parallel actors help stability?',
        'At any moment the actors are in different states and different parts of their episodes, so a batch drawn from all of them is far less correlated than consecutive steps from one actor. That plays the role experience replay plays for DQN, while keeping the data on-policy.',
      ],
    ],
  ),
  lesson(
    'critic',
    'Training the critic',
    'Actor-critic',
    ['gae:5', 'ppo:5', 'su:ppo', 'pg-papers:what-matters'],
    [
      'Value targets: Monte Carlo, TD and GAE returns',
      'The value loss and its scale',
      'What large studies found about critic tricks',
    ],
    'The critic is trained by regression: minimize the squared error between v̂(s_t) and a target. The target can be the Monte Carlo reward-to-go, the one-step TD target r_t + γv̂(s_{t+1}) or, most commonly with GAE, the λ-return Â_t + v̂_old(s_t), computed from the value predictions made before the update. In the PPO paper the critic’s loss is combined with the policy objective and an entropy bonus into one objective, L^CLIP − c₁L^VF + c₂S, so a network shared between policy and value can be trained by one optimizer; with separate networks, as in Spinning Up’s PPO, the critic gets its own learning rate and several gradient steps per batch.\n\nBecause value targets come from returns, their scale depends on the reward scale and the horizon, and a critic chasing large or shifting targets learns slowly and can swamp a shared network. Common remedies are normalizing rewards or returns, and normalizing advantages within each batch, which changes the policy’s effective step size but not its direction. Some PPO implementations also clip the value update around the old prediction, by analogy with the policy clipping, but Andrychowicz and colleagues’ study of more than 250,000 on-policy agents found that PPO-style value clipping hurt performance whatever the threshold. The GAE paper took a different approach, fitting the critic with a trust region that limits how far each update can move its predictions.',
    'The critic is graded like a forecaster: after each batch, compare its predictions with what actually happened, or with a slightly better forecast built from real rewards, and correct it. It must be accurate enough to guide the actor without over-reacting to one batch.',
    'With GAE, a state had v̂_old = 5 and an advantage estimate Â = 1.5, so its value target is 6.5 and the critic’s loss for that state is (v̂(s) − 6.5)². If all rewards were multiplied by 100, the target would be 650 and the loss ten thousand times larger, which is why rewards or returns are often normalized.',
    [
      'Build value targets, usually Â_t + v̂_old(s_t) from GAE, before updating.',
      'Minimize the squared error, with its own learning rate or a weight c₁ in a shared objective.',
      'Keep targets on a sensible scale with reward or return normalization, and watch the explained variance.',
    ],
    'Computing value targets with the critic you are currently updating. Fix the targets from the old predictions before the update; otherwise the regression chases itself.',
    [
      [
        'With GAE, what target is the critic usually regressed toward?',
        [
          'The advantage estimate plus the old value prediction',
          'The advantage estimate alone, without any value term',
          'The largest return ever observed from that state',
        ],
        0,
        'Â_t + v̂_old(s_t) is the λ-return, an estimate of the value of s_t that mixes real rewards with bootstrapped values.',
      ],
      [
        'Besides the policy term, what does PPO’s combined objective L^CLIP − c₁L^VF + c₂S contain?',
        [
          'A value-function error and an entropy bonus',
          'A KL penalty and a value-function bonus',
          'A reward model loss and a learning-rate term',
        ],
        0,
        'L^VF is the squared-error value loss and S the policy’s entropy, weighted by c₁ and c₂, so one network can be trained on all three.',
      ],
      [
        'Why are rewards or returns often normalized when training the critic?',
        [
          'Value targets scale with rewards, and huge targets destabilize learning',
          'Normalized rewards change the optimal policy into a simpler one',
          'The critic can only output values between minus one and one',
        ],
        0,
        'Large, drifting targets make the regression slow and can dominate a shared network’s features. Normalization keeps the critic’s job on a stable scale.',
      ],
    ],
    [
      [
        'How is the critic trained in a PPO-style actor-critic?',
        [
          'Regress v̂(s_t) onto targets, usually GAE returns Â_t + v̂_old(s_t) computed before the update.',
          'Use a squared-error loss, either weighted by c₁ in a shared objective or optimized separately.',
          'Run several minibatch epochs per batch, as for the policy.',
          'Keep targets on a stable scale with reward or return normalization.',
        ],
        'How would you tell whether the critic is any good?',
        'Track the explained variance of the value predictions on the batch’s returns, 1 − Var(G − v̂)/Var(G): near 1 means the critic explains most of the variation, near 0 means it is no better than a constant, and negative means it is worse. Also watch the value loss over training and whether the advantages look centred.',
      ],
      [
        'What are the risks of a critic that is too weak or that overfits?',
        [
          'Too weak or slow: advantages are mostly noise or bias, so the actor learns slowly or in the wrong direction.',
          'Overfitting each batch: predictions chase the latest returns and generalize poorly.',
          'In a shared network, a large value loss can dominate the shared features and hurt the policy.',
          'Remedies include tuning c₁ or separating the networks, normalization, limiting critic steps per batch, or a trust region as in GAE.',
        ],
        'Does clipping the value update help?',
        'It is a common PPO implementation detail that limits how far the value prediction can move from its old value in one update. In Andrychowicz and colleagues’ large study it hurt performance regardless of the clipping threshold, so it is a choice to test rather than a default to trust.',
      ],
    ],
  ),
  lesson(
    'continuous-actions',
    'Policies for continuous actions',
    'Actor-critic',
    ['sb:13.7', 'su:policies', 'su:sac'],
    [
      'Gaussian policies and their log-probabilities',
      'Learning the mean and the standard deviation',
      'Bounded actions and squashing',
    ],
    'For continuous actions the policy outputs the parameters of a distribution. Sutton and Barto’s standard choice is a normal distribution whose mean μ(s, θ) and standard deviation σ(s, θ) are both functions of the state, with σ produced through an exponential so that it stays positive. The log-probability of an action has a closed form, log π(a | s) = −(a − μ)²/(2σ²) − log σ − ½ log 2π in one dimension, and with several independent dimensions the log-probabilities add. Spinning Up describes the two deep-RL versions: a network outputs the mean, and the log standard deviations are either free parameters independent of the state or another output of the network.\n\nThe gradient of log π with respect to the mean is (a − μ)/σ², so a good action pulls the mean toward it, more strongly when σ is small. The standard deviation sets the exploration, and learning it lets the policy narrow its spread as it grows confident. Real actuators have bounds. Sampling from an unbounded Gaussian means clipping the action before sending it to the environment, and the log-probability used in the gradient should then be that of the sampled, unclipped action. SAC instead squashes the sample through tanh into the valid range and corrects the log-probability with the change-of-variables term, so that the probability matches the action actually taken.',
    'For a steering wheel, the policy does not pick from a list; it says “about 10 degrees left, give or take 3”. Learning shifts the “about” toward angles that worked and shrinks the “give or take” as it grows confident.',
    'A policy outputs μ = 0.2 and σ = 0.5 for a torque, samples a = 0.7, and the result is good. The gradient of log π with respect to μ is (0.7 − 0.2)/0.25 = 2, so the update moves the mean toward 0.7. Had σ been 0.1, the same sample would give a push of 50, which is why a tiny σ makes updates unstable.',
    [
      'Output a mean, and a log standard deviation, for each action dimension.',
      'Sample an action and compute its log-probability, summing over dimensions.',
      'Handle bounds by clipping for the environment, or by tanh squashing with a log-probability correction.',
    ],
    'Computing the log-probability of the clipped action instead of the sampled one, or squashing with tanh without the correction term. Either way, the gradient no longer matches the distribution the policy actually sampled from.',
    [
      [
        'For a Gaussian policy, what is ∂ log π(a | s)/∂μ?',
        ['(a − μ)/σ²', '(μ − a)/σ', '(a − μ)²/σ²'],
        0,
        'Differentiating −(a − μ)²/(2σ²) with respect to μ gives (a − μ)/σ², which pulls the mean toward actions with positive weight.',
      ],
      [
        'Why is σ usually produced as the exponential of a network output or parameter?',
        [
          'To keep it positive while the raw output can be any real number',
          'To make the policy deterministic once training has converged',
          'To make the log-probability independent of the chosen action',
        ],
        0,
        'Standard deviations must be positive; learning log σ and exponentiating guarantees that without constraining the optimizer.',
      ],
      [
        'With independent Gaussian action dimensions, how is the log-probability of a whole action computed?',
        [
          'By summing the log-probabilities of the dimensions',
          'By multiplying the log-probabilities of the dimensions',
          'By taking the largest log-probability of any dimension',
        ],
        0,
        'Independent probabilities multiply, so their logarithms add.',
      ],
    ],
    [
      [
        'How do you parameterize a policy for continuous actions?',
        [
          'A diagonal Gaussian: a network outputs the mean; log standard deviations are a state-independent vector or a second output head.',
          'Sample with a = μ + σε, with ε drawn from a standard normal.',
          'The log-probability has a closed form and sums over dimensions.',
          'For bounded actions, clip for the environment, or squash with tanh and correct the log-probability.',
        ],
        'What is the reparameterization trick, and where is it used in RL?',
        'Writing a = μ(s) + σ(s)ε, with noise ε independent of the parameters, makes the sampled action a differentiable function of θ. SAC uses it to backpropagate the critic’s Q(s, a) through the action into the policy, a lower-variance alternative to the likelihood-ratio gradient. Plain policy-gradient methods such as PPO do not need it, since they use only log-probabilities.',
      ],
      [
        'What happens to the standard deviation during training, and why does it matter?',
        [
          'It controls exploration: large early on, ideally shrinking as the policy finds good actions.',
          'If it collapses too early, exploration stops and learning stalls in a local optimum.',
          'If it stays large, behaviour is noisy and the updates have high variance.',
          'Entropy bonuses, state-independent log-std parameters or lower bounds keep it in a healthy range.',
        ],
        'Why do Spinning Up’s PPO and SAC parameterize the standard deviation differently?',
        'Spinning Up’s VPG, TRPO and PPO use a state-independent log-std vector, which is simple and stable and changes slowly. SAC outputs the log-std from the network, so it depends on the state, and Spinning Up reports that SAC with state-independent log-stds did not work in their experience, because its entropy-regularized objective needs to set exploration separately for each state.',
      ],
    ],
  ),
  lesson(
    'trust-regions',
    'Why policy updates must be small',
    'TRPO and PPO',
    ['ppo:2', 'su:trpo', 'pg-papers:natural-pg', 'pg-papers:trpo'],
    [
      'Why a large policy step can collapse performance',
      'The surrogate objective and probability ratios',
      'Measuring step size with KL divergence and the natural gradient',
    ],
    'A policy-gradient step that is too large can wreck performance, and the damage reinforces itself: a bad policy collects bad data, so the next update starts from a worse place. Small learning rates are a crude fix, because a step that is small in parameter space can still change the policy a lot in some states and hardly at all in others. What matters is how much the action distributions change, so trust-region methods measure step size by the KL divergence between the old and new policies, averaged over the states visited. Spinning Up sums up TRPO’s motivation in these terms: take the largest step that improves performance while keeping the new policy close to the old one in KL.\n\nTo take such a step from one batch of data, both TRPO and PPO optimize a surrogate objective, E_t[r_t(θ)Â_t], where r_t(θ) = π_θ(a_t | s_t)/π_θold(a_t | s_t) is the probability ratio between the new and old policies, as the PPO paper’s background section sets out. At θ = θ_old the surrogate’s gradient equals the ordinary policy gradient, and for nearby θ the ratio acts as an importance weight correcting for data that came from the old policy. The surrogate is trustworthy only near θ_old, because it ignores the change in which states are visited, so it must be optimized with the KL kept small. Kakade’s natural policy gradient made the same point geometrically: precondition the gradient with the Fisher information matrix so that steps are measured in distribution space rather than parameter space.',
    'Changing a policy is like adjusting a recipe from feedback on one batch of cakes: tweak it a little and the feedback still applies; change everything at once and the feedback describes a recipe you no longer use. Trust regions limit how far each change can go.',
    'An action had probability 0.5 under θ_old. After an update its probability is 0.8, so r = 1.6 and that sample’s advantage counts 1.6 times. If an update pushed the probability to 0.99 on the strength of a few lucky samples, the policy would nearly stop trying the alternatives, and the next batch could hardly correct the mistake.',
    [
      'Collect data with π_old and estimate advantages.',
      'Form the surrogate E[r_t(θ)Â_t], which matches the policy gradient at θ_old.',
      'Optimize it while keeping the KL divergence from π_old small.',
    ],
    'Treating the surrogate objective as the true objective. Its value keeps rising as ratios grow, but it stops tracking real performance once the policy moves far from the one that collected the data.',
    [
      [
        'What does the probability ratio r_t(θ) in TRPO and PPO compare?',
        [
          'The new policy’s probability of a_t with the old policy’s',
          'The action’s probability with that of the best other action',
          'The observed return with the critic’s predicted value',
        ],
        0,
        'r_t(θ) = π_θ(a_t | s_t)/π_old(a_t | s_t): how much more or less likely the new policy makes the sampled action.',
      ],
      [
        'Why do trust-region methods measure step size with KL divergence rather than parameter distance?',
        [
          'A small parameter change can still change the policy a lot in some states',
          'Parameter distances cannot be computed for neural network policies at all',
          'KL divergence is always smaller, so it allows larger learning rates',
        ],
        0,
        'The effect of a parameter change on behaviour depends on the parameterization; KL measures the change in the action distributions themselves.',
      ],
      [
        'At θ = θ_old, how does the gradient of the surrogate E[r_t(θ)Â_t] compare with the policy gradient?',
        ['It is the same', 'It is zero', 'It is the negative'],
        0,
        '∇r_t at θ_old equals ∇ log π_θ(a_t | s_t), so the surrogate’s gradient there is exactly E[∇ log π Â].',
      ],
    ],
    [
      [
        'Why can a policy-gradient update be catastrophic, and how do trust regions help?',
        [
          'A large step can sharply reduce performance, and the worse policy then collects worse data, so recovery is hard.',
          'Step size in parameter space does not reflect how much the action distributions change.',
          'Trust regions bound the average KL divergence between the old and new policies.',
          'The surrogate with probability ratios lets one batch support a bounded step.',
        ],
        'What is the natural policy gradient?',
        'It preconditions the ordinary gradient with the inverse Fisher information matrix of the policy, F⁻¹∇J, which is the steepest ascent direction when distance is measured by KL divergence rather than Euclidean distance in parameters. That makes updates invariant to how the policy is parameterized. TRPO computes a natural-gradient step with conjugate gradients and adds a line search to enforce the KL limit.',
      ],
      [
        'What is the surrogate objective, and why is it only locally valid?',
        [
          'L(θ) = E_{π_old}[π_θ(a|s)/π_old(a|s) Â(s,a)], built from the old policy’s data.',
          'Its gradient at θ_old equals the policy gradient.',
          'It ignores the change in the state distribution under the new policy, so it is a good approximation only near θ_old.',
          'TRPO’s theory bounds the error in terms of the KL divergence, which justifies the constraint.',
        ],
        'What does TRPO’s theory guarantee?',
        'It shows that the new policy’s true performance is at least the surrogate minus a penalty proportional to the maximum KL divergence from the old policy, so maximizing that lower bound guarantees monotonic improvement. The practical algorithm replaces the penalty with a constraint on the average KL, which keeps the spirit but loses the strict guarantee.',
      ],
    ],
  ),
  lesson(
    'trpo',
    'Trust region policy optimization',
    'TRPO and PPO',
    ['pg-papers:trpo', 'su:trpo'],
    [
      'TRPO’s constrained optimization problem',
      'Conjugate gradients and the line search',
      'Why TRPO is reliable but expensive',
    ],
    'TRPO (Schulman and colleagues, 2015) maximizes the surrogate objective subject to a hard limit on the average KL divergence between the old and new policies: maximize E[r_t(θ)Â_t] subject to E[KL(π_old ‖ π_θ)] ≤ δ, with δ typically around 0.01. Approximating the objective to first order and the KL to second order gives a natural-gradient step in the direction F⁻¹g, where g is the policy gradient and F the Fisher information matrix. TRPO never forms F, which would be enormous for a neural network. It solves for the direction with conjugate gradients, using only Fisher–vector products, scales the step to the edge of the trust region, and then backtracks with a line search until the KL constraint holds and the surrogate actually improves.\n\nThe result, as Spinning Up puts it, avoids the performance collapses that plague vanilla policy gradient and tends to improve quickly and monotonically. The cost is complexity: second-order computations, a line search, and, as the PPO paper notes, poor compatibility with architectures that include noise such as dropout or that share parameters between the policy and the value function. TRPO is also on-policy, using each batch for one constrained update. PPO was designed to keep TRPO’s reliability with only first-order optimization, and in its benchmarks it outperformed TRPO on most continuous-control tasks while being much simpler to implement.',
    'TRPO asks “what is the best change I can make without moving the policy more than a fixed distance?” and solves that question carefully at every update, checking the answer before accepting it.',
    'With δ = 0.01, TRPO computes the natural-gradient direction, scales it so the predicted KL equals 0.01 and tries the step. If the measured KL comes out at 0.015, or the surrogate got worse, it halves the step and tries again, usually accepting after zero to a few halvings.',
    [
      'Estimate the policy gradient g and the advantages from a fresh batch.',
      'Solve F x = g with conjugate gradients, using Fisher–vector products.',
      'Scale x to the KL limit δ and backtrack until the constraint holds and the surrogate improves.',
    ],
    'Measuring the KL in the wrong direction or on states the old policy did not visit. The constraint is the average KL between the old and new policies over the states in the batch, which is what the surrogate’s local validity depends on.',
    [
      [
        'What does TRPO constrain at each update?',
        [
          'The average KL divergence between the old and new policies',
          'The Euclidean distance between the old and new parameters',
          'The size of the advantage estimates used in the update',
        ],
        0,
        'TRPO bounds E[KL(π_old ‖ π_θ)] ≤ δ, measuring the step in terms of the action distributions.',
      ],
      [
        'Why does TRPO use conjugate gradients?',
        [
          'To solve F x = g without ever forming the Fisher matrix',
          'To compute advantages without a learned value function',
          'To replace the line search with an exact closed-form step',
        ],
        0,
        'Conjugate gradients needs only matrix–vector products, which can be computed cheaply with two backward passes, so F is never stored.',
      ],
      [
        'Which limitation of TRPO motivated PPO?',
        [
          'Its second-order machinery is complex and awkward to extend',
          'It cannot be used with continuous action spaces at all',
          'It needs a replay buffer that grows without any limit',
        ],
        0,
        'TRPO works well but is complicated and hard to combine with shared networks or dropout; PPO aims for similar reliability with first-order optimization.',
      ],
    ],
    [
      [
        'Explain how TRPO works.',
        [
          'Maximize the importance-weighted surrogate subject to an average KL constraint δ.',
          'Linearize the objective and take a quadratic approximation of the KL, giving a natural-gradient direction F⁻¹g.',
          'Use conjugate gradients with Fisher–vector products, then scale the step to the trust-region boundary.',
          'A backtracking line search makes sure the KL limit holds and the surrogate improves.',
        ],
        'What is a Fisher–vector product, and why is it cheap?',
        'It is F times a vector v, computed without building F: take the gradient of the KL divergence, dot it with v and differentiate again, which costs about two backward passes. Conjugate gradients needs only such products, typically around ten per update, so TRPO can handle policies with millions of parameters.',
      ],
      [
        'Compare TRPO and PPO.',
        [
          'Both are on-policy actor-critic methods that limit how far each update moves the policy.',
          'TRPO enforces a hard KL constraint with second-order optimization and a line search.',
          'PPO uses a clipped, first-order objective and several minibatch epochs per batch.',
          'PPO is simpler, works with shared networks, and in its paper beat TRPO on most continuous-control tasks.',
        ],
        'Does PPO actually keep the KL small?',
        'Not strictly. Clipping removes the incentive to move each sample’s ratio beyond the clip range, but over many epochs and minibatches the policy can still drift, and Engstrom and colleagues found that PPO’s behaviour depends heavily on code-level details. That is why implementations monitor the KL, and some, including Spinning Up’s, stop the update early when it exceeds a target.',
      ],
    ],
  ),
  lesson(
    'ppo-clip',
    'PPO’s clipped objective',
    'TRPO and PPO',
    ['ppo:3', 'ppo:4', 'ppo:6.1', 'su:ppo'],
    [
      'The clipped surrogate L^CLIP',
      'How the min and the clip act for positive and negative advantages',
      'The KL-penalty variant, and why clipping won',
    ],
    'PPO (Schulman, Wolski, Dhariwal, Radford and Klimov, 2017) replaces TRPO’s constraint with a clipped objective: L^CLIP(θ) = E_t[min(r_t(θ)Â_t, clip(r_t(θ), 1 − ε, 1 + ε)Â_t)], with ε = 0.2 in the paper. The first term is the ordinary surrogate; the second clips the ratio to the interval [1 − ε, 1 + ε]. Taking the minimum makes the objective a pessimistic lower bound on the unclipped surrogate. For a positive advantage, raising the action’s probability helps only until r reaches 1 + ε, after which the objective is flat and that sample’s gradient is zero. For a negative advantage, lowering the probability helps only until r falls to 1 − ε.\n\nThe asymmetry matters. The min ignores the clip whenever clipping would make the objective look better, so a change that has made things worse — raising the probability of a bad action, or lowering that of a good one — is still fully penalized and can be undone. The paper also tried a penalty version, maximizing E[r_tÂ_t − βKL] with β adapted to hit a target KL, and in its comparison of surrogate objectives clipping with ε = 0.2 scored best, ahead of every KL-penalty setting and far ahead of the unclipped surrogate. Spinning Up’s PPO page covers only PPO-Clip, calling it the primary variant used at OpenAI.',
    'PPO lets each update move a sample’s action probability by at most about 20% in the helpful direction, then stops rewarding further change. Moves in the harmful direction are never forgiven, so mistakes can still be corrected.',
    'An action with advantage +2 had probability 0.5 under the old policy. At 0.55, r = 1.1 and the objective is 2.2. At 0.65, r = 1.3 exceeds 1.2, so the objective is clipped to 1.2 × 2 = 2.4 and its gradient is zero. With advantage −2 and r = 1.3, the min picks the unclipped 1.3 × (−2) = −2.6, so the gradient still pushes the probability back down.',
    [
      'Compute r_t(θ) = π_θ(a_t | s_t)/π_old(a_t | s_t) for each sample.',
      'Take min(r_tÂ_t, clip(r_t, 1 − ε, 1 + ε)Â_t) and average over the batch.',
      'Ascend this objective; samples already past the clip in the helpful direction contribute no gradient.',
    ],
    'Thinking clipping bounds the ratio itself. It only removes the incentive to move further; the optimizer can still push ratios past the range through shared parameters and other samples, which is why the KL is monitored.',
    [
      [
        'With ε = 0.2 and a positive advantage, what happens once r_t exceeds 1.2?',
        [
          'The objective is flat, so that sample gives no gradient',
          'The objective falls, pushing the ratio back toward 1',
          'The objective keeps rising, but more slowly than before',
        ],
        0,
        'For positive Â the min selects the clipped term (1 + ε)Â once r exceeds 1 + ε, which does not depend on θ.',
      ],
      [
        'With a negative advantage and r_t = 1.3, which term does the min select?',
        [
          'The unclipped term, so the gradient still lowers the probability',
          'The clipped term, so that sample contributes no gradient',
          'Neither, because negative advantages are dropped entirely',
        ],
        0,
        'With Â < 0, 1.3Â is smaller than 1.2Â, so the min keeps the unclipped term and the harmful increase is fully penalized.',
      ],
      [
        'How did the clipped objective compare with the adaptive KL penalty in the PPO paper?',
        [
          'Clipping with ε = 0.2 scored best in the comparison',
          'The adaptive KL penalty scored best in the comparison',
          'Both scored the same, so the paper used them together',
        ],
        0,
        'In the comparison of surrogate objectives, clipping with ε = 0.2 had the highest average normalized score; the adaptive and fixed KL penalties did worse.',
      ],
    ],
    [
      [
        'Write down PPO’s clipped objective and explain each part.',
        [
          'L^CLIP = E[min(r_tÂ_t, clip(r_t, 1−ε, 1+ε)Â_t)], with r_t = π_θ/π_old and ε ≈ 0.2.',
          'The clip removes the incentive to move a ratio beyond 1 ± ε in the direction the advantage favours.',
          'The min makes it a pessimistic lower bound, so harmful changes are always penalized.',
          'It allows several epochs of minibatch updates on one batch with first-order optimizers.',
        ],
        'Why take the min instead of just using the clipped term?',
        'With only the clipped term, a sample whose ratio had moved too far in the harmful direction, such as a bad action whose probability rose, would also get zero gradient and could never be corrected. The min keeps the unclipped term whenever it is lower, so the objective bounds the unclipped surrogate from below and bad changes are still undone.',
      ],
      [
        'What does ε control, and how would you tune it?',
        [
          'It sets how far each sample’s probability ratio can usefully move per update, about ±20% for ε = 0.2.',
          'Larger ε allows faster but riskier updates; smaller ε is more conservative and slower.',
          'Common values are 0.1 to 0.3, and ε interacts with the learning rate, number of epochs and minibatch size.',
          'Monitor the approximate KL and the fraction of clipped samples to see whether updates are too large.',
        ],
        'What does a high clip fraction tell you?',
        'That many samples’ ratios have left the trust range, so the policy is moving a lot per batch: the learning rate or the number of epochs may be too high. A clip fraction near zero suggests the updates are tiny and learning could go faster. Values of roughly 0.1 to 0.3 are common in healthy runs.',
      ],
    ],
  ),
  lesson(
    'ppo-practice',
    'PPO in practice',
    'TRPO and PPO',
    [
      'ppo:5',
      'ppo:6.4',
      'pg-papers:ppo-details',
      'pg-papers:implementation-matters',
      'pg-papers:instructgpt',
      'pg-papers:grpo',
    ],
    [
      'The PPO training loop: parallel actors, GAE, epochs and minibatches',
      'The implementation details that matter',
      'PPO beyond games: RLHF for language models',
    ],
    'The PPO paper’s algorithm is short. In each iteration, N parallel actors each collect T timesteps with the current policy; advantages are computed with truncated GAE; then the combined objective — clipped policy term, value loss and entropy bonus — is optimized with minibatch SGD or Adam for K epochs, after which the data are discarded and the loop repeats. On 49 Atari games, PPO won 30 when scored by average reward over the whole of training, ahead of ACER’s 18 and A2C’s one, although ACER won more when only the last 100 episodes were scored. Its combination of reliability, simplicity and reasonable sample efficiency made PPO the default on-policy algorithm.\n\nMuch of PPO’s performance lives in details. Engstrom and colleagues found that code-level optimizations in the reference implementation, such as value clipping, reward scaling, orthogonal initialization and learning-rate annealing, were responsible for most of PPO’s gain in cumulative reward over TRPO, and the ICLR blog post on PPO’s 37 implementation details catalogues what it takes to reproduce published results. Common essentials are observation and advantage normalization, gradient clipping, correct handling of episode ends, and monitoring of the KL divergence and clip fraction. PPO also became the algorithm behind RLHF: InstructGPT fine-tuned a language model with PPO against a learned reward model, adding a per-token KL penalty toward the supervised model so that the policy would not drift into text that games the reward.',
    'PPO’s recipe is: collect a batch from many copies of the environment, score each action with GAE, make a few careful passes over the batch with the clipped objective, then throw it away. Most of the craft is in the small details.',
    'The PPO paper’s Atari settings run 8 actors for 128 steps each, giving 1,024 samples per batch, compute GAE with γ = 0.99 and λ = 0.95, and then run 3 epochs over minibatches of 256, with ε = 0.1, a value coefficient of 1 and an entropy coefficient of 0.01. Both the learning rate and ε are annealed linearly to zero over training.',
    [
      'Collect T steps from each of N parallel environments with the current policy.',
      'Compute GAE advantages and value targets, then normalize the advantages.',
      'Run K epochs of minibatch updates on the combined objective, monitor the KL and clip fraction, and discard the batch.',
    ],
    'Copying PPO’s equations and expecting the paper’s results. Without the implementation details — normalization, initialization, schedules, correct termination handling — PPO can perform far worse, and comparisons between algorithms can be decided by these details rather than by the ideas.',
    [
      [
        'In the PPO paper’s algorithm, what happens to a batch after K epochs of updates?',
        [
          'It is discarded, and a new batch is collected with the updated policy',
          'It is stored in a replay buffer and sampled again in later iterations',
          'It is relabelled with the new policy’s actions and reused once more',
        ],
        0,
        'PPO is on-policy: the ratios only correct for a small policy change, so each batch is used for a few epochs and then thrown away.',
      ],
      [
        'What did Engstrom and colleagues find about PPO and TRPO?',
        [
          'Code-level optimizations gave most of PPO’s gain over TRPO',
          'TRPO beat PPO once both used the same number of samples',
          'Clipping kept the KL divergence strictly within the trust region',
        ],
        0,
        'They showed that implementation details absent from the paper, not the clipped objective alone, were responsible for most of PPO’s gain in cumulative reward.',
      ],
      [
        'How did InstructGPT keep its PPO-trained policy from gaming the reward model?',
        [
          'A per-token KL penalty toward the supervised fine-tuned model',
          'A clip range so narrow that the policy could barely change',
          'Training the reward model jointly with the policy each batch',
        ],
        0,
        'The penalty keeps the policy’s text distribution close to the supervised model, where the reward model’s scores are trustworthy.',
      ],
    ],
    [
      [
        'Walk me through a PPO training iteration and its main hyperparameters.',
        [
          'Collect T steps from N parallel environments with the current policy, for example 8 × 128.',
          'Compute GAE advantages (γ ≈ 0.99, λ ≈ 0.95) and value targets, and normalize the advantages per batch.',
          'Optimize the clipped policy loss, value loss (c₁) and entropy bonus (c₂) for K epochs of minibatches, with ε ≈ 0.1 to 0.2.',
          'Monitor KL, clip fraction, entropy, explained variance and episode return, then discard the batch.',
        ],
        'Your PPO agent’s return collapses after improving for a while. What do you check?',
        'First the update size: spiking KL or clip fraction, too high a learning rate or too many epochs, fixable with KL early stopping or learning-rate annealing. Then entropy collapsing, the value loss exploding or advantages not being normalized, drifting reward or observation scales, and bugs in termination or truncation handling. Comparing with a known-good implementation on a simple task separates bugs from tuning.',
      ],
      [
        'How is PPO used to fine-tune language models with human feedback?',
        [
          'A reward model trained on human preference comparisons scores whole responses.',
          'The language model is the policy: each generated token is an action and each response an episode.',
          'The reward is the reward model’s score minus a per-token KL penalty toward the supervised model, to limit reward hacking and drift.',
          'A value head estimates per-token values for GAE, and the usual PPO clipping applies.',
        ],
        'Why have some newer methods dropped the PPO critic for language models?',
        'A value model as large as the policy doubles memory and is hard to train on sparse, end-of-response rewards. Group-based methods such as GRPO, introduced with DeepSeekMath, sample several responses per prompt and use each response’s reward relative to its group as the advantage, keeping PPO’s clipped objective and a KL penalty but no critic.',
      ],
    ],
  ),
];
