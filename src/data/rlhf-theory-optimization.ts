import { lessonFactory } from '../lib/theory-types';

const lesson = lessonFactory('rlhf', true);

// Optimizing against a reward: the RL setup for language models, PPO,
// critic-free methods and RLVR; KL penalties and regularization; rejection
// sampling and best-of-n. Mapped to Lambert’s RLHF book, InstructGPT, Tülu 3,
// Llama 2 and supporting papers.
export const optimizationLessons = [
  lesson(
    'rl-setup',
    'RL for language models: the setup',
    'PPO for LLMs',
    ['lambert:formulation', 'lambert:rl-role', 'lambert:loss-aggregation', 'rlhf-papers:stiennon'],
    [
      'The bandit and token-level views of RLHF',
      'Sequence-level rewards and token-level credit',
      'Why RL helps beyond supervised fine-tuning',
    ],
    'In RLHF the language model is the policy, and there are two ways to frame its task. Lambert’s book formulates RLHF with the prompt as the initial state, the whole completion as the action and no state transitions, so that one prompt and one completion make an episode, scored by a reward model instead of an environment. This is the bandit view. The token-level MDP view, used when implementing PPO, treats each token as an action and the running prefix as the state. Either way the reward model scores the finished response, so its reward arrives once, at the end, while a KL penalty can be applied at every token. Stiennon and colleagues’ summarization work used exactly this setup with PPO.\n\nWhy RL at all, rather than more supervised data? SFT can only imitate; RL trains on the model’s own samples, increasing the probability of responses the reward prefers and decreasing others, so the model learns from its own mistakes and can exceed its demonstrations. Implementation choices matter more than in classic RL. Lambert discusses loss aggregation: whether per-token losses are averaged within each sequence first or across all tokens in the batch changes how much long responses count, which interacts with the length biases of reward models. Sampling is also the dominant cost, because each update needs fresh generations from the current policy.',
    'You can see writing an answer as one big move, scored once, or as a short game in which each token is a move and the score is announced at the end. Either way, the job is to make high-scoring answers more likely.',
    'For a 300-token response the reward model returns 1.8 at the end. With a per-token KL penalty, each token also gets a small negative reward, −β log(π/π_ref), so the total return is 1.8 minus the summed penalty. The policy-gradient update then raises or lowers the log-probability of all 300 tokens according to the advantage.',
    [
      'Choose a view: the whole response as one action, or each token as an action with the prefix as state.',
      'Score the finished response with the reward model, and add per-token KL penalties.',
      'Sample from the current policy, compute advantages and update, choosing how to aggregate the token losses.',
    ],
    'Assuming RL for LLMs behaves like RL for games. The policy starts strong, episodes are short and the reward is a learned model that can be fooled, so the main risks are over-optimization and drift, not exploration.',
    [
      [
        'In the token-level MDP view of RLHF, what are the action and the episode?',
        [
          'A token is an action; a full response is an episode',
          'A response is an action; a whole dataset is an episode',
          'A prompt is an action; a training epoch is an episode',
        ],
        0,
        'Each token is chosen given the running prefix, and the episode ends when the response is complete. In the bandit view, the whole response is one action instead.',
      ],
      [
        'When does the reward model’s reward usually arrive?',
        [
          'Once, after the complete response is generated',
          'After every token, as the response is written',
          'Only after the whole batch of prompts is finished',
        ],
        0,
        'The reward model scores whole responses, so its reward is sparse and terminal; any per-token signal comes from the KL penalty or a learned value function.',
      ],
      [
        'Why does the choice of loss aggregation matter in RLHF?',
        [
          'It changes how much long responses count in each update',
          'It decides which tokenizer the policy uses during sampling',
          'It sets how many reward models are needed for training',
        ],
        0,
        'Averaging per sequence weights each response equally; averaging over all tokens weights long responses more, which interacts with length bias.',
      ],
    ],
    [
      [
        'How do you frame language-model fine-tuning as a reinforcement learning problem?',
        [
          'Policy: the LM. Bandit view: the prompt is the state and the whole response the action; token-level view: the prefix is the state and the next token the action.',
          'Reward: the reward model’s score at the end, plus a per-token KL penalty toward the reference model.',
          'Often treated as a bandit over whole responses (REINFORCE, RLOO, GRPO) or a token-level MDP (PPO with GAE).',
          'Each update needs fresh samples from the current policy, which dominates the cost.',
        ],
        'What makes RL for LLMs different from classic deep RL?',
        'The starting policy is already capable, the action space is a vocabulary of tens of thousands of tokens, episodes are short, the environment is trivial, and the reward is a learned, exploitable model rather than a fixed game score. Ahmadian and colleagues argue that many of PPO’s motivating concerns matter less in this setting, and found simpler REINFORCE-style methods worked better in their experiments.',
      ],
      [
        'Why use RL rather than just more supervised fine-tuning?',
        [
          'SFT imitates demonstrations and can never exceed them; RL learns from the model’s own outputs.',
          'RL can push probability down on bad outputs, which imitation cannot.',
          'Preferences and verifiers are easier to obtain than ideal demonstrations for many tasks.',
          'On-policy RL has been found to forget less of the base model’s abilities than SFT.',
        ],
        'What is the main cost of RL compared with SFT?',
        'Generation. Every update needs new samples from the current policy, which is slow autoregressive decoding, plus scoring by a reward model and often a value model and a reference model. RL systems therefore spend most of their compute on inference and are engineered around fast generation engines, sometimes running generation and training asynchronously.',
      ],
    ],
  ),
  lesson(
    'ppo-llm',
    'PPO for language models',
    'PPO for LLMs',
    ['lambert:ppo', 'lambert:ppo-value', 'lambert:gae', 'instructgpt:3.5'],
    [
      'The four models in PPO-based RLHF',
      'Per-token values, GAE and the clipped objective',
      'Why PPO is expensive and finicky for LLMs',
    ],
    'PPO was the original RL algorithm of RLHF, used by Stiennon and colleagues, InstructGPT and early ChatGPT-style models. Applied to language models it juggles four networks: the policy being trained; a frozen reference model, usually the SFT model, for the KL penalty; the reward model; and a value model, the critic, which predicts the expected return from each partial response. InstructGPT initialized the value function from the reward model. The reward is the reward model’s score at the end minus a per-token KL penalty; advantages for every token are computed with GAE from the critic’s values, often with γ = 1 because episodes are short; and the policy is updated with PPO’s clipped objective for a few epochs over each batch of generations.\n\nLambert’s chapter walks through how the PPO objective behaves in this setting and why the value function is the hard part. The critic must estimate how good an unfinished response is, from a reward that only arrives at the end, and it is as large as the policy, so PPO roughly doubles the memory of training. Its errors become the policy’s advantages. PPO also brings many hyperparameters — clip range, KL coefficient, GAE λ, learning rates for both networks and the number of epochs — and is sensitive to them. These costs motivated the critic-free methods in the next lesson.',
    'PPO for chatbots keeps four models busy: the student writing answers, a frozen copy of the student’s earlier self to stop it wandering, a judge scoring answers, and a coach predicting halfway through how well each answer will end up.',
    'A batch of 512 prompts produces 512 responses. The reward model scores each one, the reference model supplies per-token log-probabilities for the KL penalty, and the critic predicts a value at every token. GAE turns rewards and values into a per-token advantage, and PPO updates the policy and critic for a few epochs before generating the next batch.',
    [
      'Generate responses with the policy; score them with the reward model and compute per-token KL against the reference.',
      'Estimate per-token values with the critic and compute advantages with GAE.',
      'Update the policy with the clipped objective and the critic with a value loss, then repeat.',
    ],
    'Underestimating the critic. A value model that lags behind or overfits feeds noisy or biased advantages to the policy, and its memory cost is often what pushes teams to critic-free methods.',
    [
      [
        'Which four models does PPO-based RLHF typically use?',
        [
          'Policy, reference model, reward model and value model',
          'Policy, tokenizer, reward model and optimizer state',
          'Teacher, student, judge and a separate safety filter',
        ],
        0,
        'The reference supplies KL penalties, the reward model scores responses and the value model estimates returns for advantages.',
      ],
      [
        'How did InstructGPT initialize its PPO value function?',
        ['From the reward model', 'From the policy’s output head', 'From random initialization'],
        0,
        'Starting the critic from the reward model gives it a sensible notion of response quality from the first update.',
      ],
      [
        'Why is the value model a difficulty in PPO for LLMs?',
        [
          'It must judge unfinished responses and is as large as the policy',
          'It must be retrained from scratch after every single prompt',
          'It cannot be used together with a learned reward model',
        ],
        0,
        'Predicting final reward from a partial response is hard, its errors become advantages, and a policy-sized critic roughly doubles memory.',
      ],
    ],
    [
      [
        'Describe how PPO is used to fine-tune a language model in RLHF.',
        [
          'Sample responses from the policy for a batch of prompts.',
          'Reward = reward-model score at the end minus a per-token KL penalty against the frozen reference model.',
          'A critic predicts per-token values; GAE gives per-token advantages, often with γ = 1.',
          'Update with PPO’s clipped objective and a value loss for a few epochs, then sample again.',
        ],
        'Why is PPO often replaced in LLM post-training?',
        'Because the critic doubles memory and is hard to train from a sparse end-of-response reward, and the many hyperparameters make PPO costly to tune. Since episodes are short and the starting policy is strong, simpler REINFORCE-style estimators with a group baseline, such as RLOO and GRPO, often match or beat it with less compute.',
      ],
      [
        'What can go wrong in a PPO RLHF run, and how would you notice?',
        [
          'Reward rises while quality falls: over-optimization, visible in held-out evaluations and growing KL.',
          'KL to the reference explodes or collapses: the coefficient or learning rate is wrong.',
          'Responses grow steadily longer: length bias in the reward model.',
          'Value loss stays high or explained variance stays low: the critic is not learning.',
        ],
        'Which metrics would you monitor during training?',
        'Mean reward and its distribution, KL to the reference model, response length, entropy of the policy, the clip fraction and approximate KL between successive policies, value loss, and periodic evaluations by humans, a stronger judge or held-out benchmarks. Reward alone is never enough, because it is the quantity being gamed.',
      ],
    ],
  ),
  lesson(
    'critic-free',
    'Critic-free methods: REINFORCE, RLOO and GRPO',
    'PPO for LLMs',
    ['lambert:rloo', 'lambert:grpo', 'alignment-papers:rloo', 'alignment-papers:grpo'],
    [
      'Using other samples for the same prompt as the baseline',
      'RLOO’s leave-one-out baseline',
      'GRPO’s group-normalized advantages and KL in the loss',
    ],
    'Policy gradients need a baseline to reduce variance, and PPO gets one from a learned critic. Critic-free methods instead sample several responses for each prompt and compare them with each other. Ahmadian and colleagues (2024) argued that most of PPO’s machinery is unnecessary for RLHF and showed that REINFORCE-style optimization, in particular REINFORCE Leave-One-Out (RLOO), outperformed both PPO and DPO in their experiments. RLOO samples k responses per prompt and gives each one the advantage r_i − (mean of the other k − 1 rewards): the response is judged against its siblings, which removes the prompt’s difficulty from the signal without any value network.\n\nGroup Relative Policy Optimization (GRPO), introduced with DeepSeekMath, does something similar with normalization: for each prompt it samples a group of G outputs, and every token of output i gets the advantage (r_i − mean(r))/std(r). It keeps PPO’s clipped ratio objective, and instead of adding a KL penalty to the reward it adds an estimate of the KL to the reference model directly to the loss, using the estimator π_ref/π − log(π_ref/π) − 1, which is always positive. Both methods remove the critic’s memory and training burden. Lambert’s chapter compares them with PPO and discusses their trade-offs, for example that dividing by the group’s standard deviation over-weights prompts where all answers score almost the same.',
    'Instead of hiring a coach to predict how good each answer will be, write several answers to the same question and grade each one against the others. Answers better than their siblings are encouraged; worse ones are discouraged.',
    'For one prompt, four sampled responses get rewards 1, 0, 0 and 1. With RLOO, the first response’s baseline is the mean of the other three, 1/3, so its advantage is +2/3, while each zero-reward response has a baseline of 2/3 and an advantage of −2/3. GRPO normalizes instead: the mean is 0.5 and the standard deviation 0.5, giving advantages of +1 and −1.',
    [
      'Sample several responses for each prompt from the current policy.',
      'Score them and compute advantages against the others: leave-one-out (RLOO) or group-normalized (GRPO).',
      'Update with a policy-gradient or clipped objective, with a KL term in the reward or the loss.',
    ],
    'Using group baselines with too few samples per prompt, or with prompts where every sample gets the same reward. Then the advantages are all zero, the prompt contributes nothing, and compute is wasted.',
    [
      [
        'How does RLOO compute each response’s baseline?',
        [
          'The mean reward of the other responses to the same prompt',
          'The value predicted by a learned critic at the first token',
          'The reward of the reference model’s greedy response',
        ],
        0,
        'Leaving the response itself out keeps the baseline independent of its own action, so the gradient stays unbiased.',
      ],
      [
        'For one prompt, GRPO sees rewards 1, 0, 0 and 1. What advantage does a reward-1 response get?',
        ['+1', '+0.5', '+2/3'],
        0,
        'The group mean is 0.5 and the standard deviation 0.5, so (1 − 0.5)/0.5 = +1. RLOO’s leave-one-out baseline would give +2/3.',
      ],
      [
        'Where does GRPO put the KL regularization?',
        [
          'Directly in the loss, not in the reward',
          'In the reward, at every generated token',
          'Nowhere; GRPO uses no KL regularization',
        ],
        0,
        'DeepSeekMath adds the KL estimate to the loss so that the group-normalized advantages are not complicated by per-token penalties.',
      ],
    ],
    [
      [
        'Explain GRPO and how it differs from PPO.',
        [
          'Sample a group of G outputs per prompt and score them.',
          'Advantage for every token of output i: (r_i − mean)/std over the group, so no critic is needed.',
          'Keeps PPO’s clipped probability-ratio objective.',
          'Adds a KL estimate to the reference model directly to the loss, rather than to the reward.',
        ],
        'What are the known weaknesses of GRPO’s normalization?',
        'Dividing by the group’s standard deviation inflates advantages for prompts where all responses are nearly equal, giving them as much weight as genuinely informative prompts, and averaging the loss per sequence changes how much long responses count. Variants drop the standard deviation, average over tokens or filter prompts whose samples all receive the same reward.',
      ],
      [
        'Why can simpler REINFORCE-style methods match PPO for RLHF?',
        [
          'The starting policy is already good, so large, destabilizing updates are less of a risk.',
          'Episodes are short, so sequence-level credit assignment is manageable without a critic.',
          'Several samples per prompt provide a strong baseline cheaply.',
          'Removing the critic saves memory and a whole set of hyperparameters.',
        ],
        'What does the leave-one-out baseline buy you over using the group mean including the sample itself?',
        'Unbiasedness: if a sample’s own reward is in its baseline, the baseline depends on its action, which biases the gradient. Leaving it out makes the baseline independent of that sample. In practice the group mean including the sample is a scaled version of the leave-one-out advantage, by a factor of (k − 1)/k, so the difference is mostly a scaling.',
      ],
    ],
  ),
  lesson(
    'rlvr',
    'RL with verifiable rewards',
    'PPO for LLMs',
    ['lambert:rlvr', 'tulu3:6'],
    [
      'Replacing the learned reward model with a checker',
      'Tülu 3’s RLVR stage',
      'From RLVR to reasoning models',
    ],
    'Some tasks have answers that can be checked: maths problems with known solutions, code with unit tests, instructions with verifiable constraints such as “answer in exactly three sentences”. Reinforcement learning with verifiable rewards (RLVR), named in Tülu 3, uses such checks as the reward, typically 1 for a verified-correct response and 0 otherwise. Tülu 3 applied it as its final stage, after SFT and DPO, to maths and precise instruction following, using PPO with the verifier’s reward and a KL penalty, and found gains on the targeted skills.\n\nThe main appeal is that a verifier cannot be fooled the way a learned reward model can: there is no proxy to over-optimize, so training can run much longer before quality degrades, although models can still exploit flawed checkers, for example by producing outputs that pass weak tests. Lambert’s chapter on reasoning describes how RLVR at scale, with long chains of thought and many samples per problem, produced the reasoning models of 2024 and 2025, such as OpenAI’s o1 and DeepSeek R1, and why it began to work then: training became stable enough, open-source tooling made it accessible, and base models from about 2024 onward seem to have crossed a level of capability that reasoning training needs.',
    'Where an answer can be marked right or wrong by a program, let the program be the judge. The model practises on problems, gets a point for each answer that checks out, and learns whatever reasoning earns the points.',
    'A maths prompt asks for the sum of the first 100 positive integers. The policy samples eight solutions; the verifier extracts each final answer and compares it with 5050, giving rewards of 1, 1, 0, 1, 0, 0, 1 and 1. A group-based method then pushes up the five correct solutions and pushes down the three wrong ones.',
    [
      'Collect prompts with automatically checkable answers or constraints.',
      'Sample responses, check them, and give reward 1 for correct and 0 otherwise.',
      'Optimize with PPO or GRPO, keeping a KL penalty and watching for checker exploits.',
    ],
    'Assuming a verifier is perfect. Weak tests, lenient answer parsing or format-only checks can be gamed, so verifiers need the same scrutiny as reward models.',
    [
      [
        'What is the reward in RL with verifiable rewards?',
        [
          'The result of an automatic check, such as whether the answer is correct',
          'The score of a reward model trained on human preference pairs',
          'The log-probability that the reference model gives the response',
        ],
        0,
        'RLVR replaces the learned reward model with a checker, usually giving 1 for a verified-correct response and 0 otherwise.',
      ],
      [
        'In the Tülu 3 recipe, where does RLVR come?',
        [
          'After SFT and DPO, as the final stage',
          'Before SFT, on the raw base model',
          'Instead of SFT, with no other stages',
        ],
        0,
        'Tülu 3 runs supervised fine-tuning, then preference tuning with DPO, then RLVR on skills such as maths and instruction following.',
      ],
      [
        'Why can RLVR train for longer than RL against a learned reward model?',
        [
          'There is no learned proxy reward for the policy to over-optimize',
          'Verifiable tasks need far fewer samples to estimate a gradient',
          'The KL penalty is no longer needed once a verifier is used',
        ],
        0,
        'A correct checker gives the true reward, so improvements in reward are real improvements, unlike gains against an imperfect reward model.',
      ],
    ],
    [
      [
        'What is RLVR, and why has it become so important?',
        [
          'RL where the reward comes from an automatic verifier: correct answers, passing tests, satisfied constraints.',
          'It avoids reward-model over-optimization, so training can push much further.',
          'Combined with long chains of thought and many samples, it produced reasoning models such as o1 and DeepSeek R1.',
          'Tülu 3 introduced the name and used it as a final stage after SFT and DPO.',
        ],
        'What are the limits of RLVR?',
        'It only applies where answers can be checked, so open-ended qualities such as helpfulness, tone or creativity still need preference models or judges. Checkers can be gamed if they are weak, rewards are sparse on hard problems where the model never succeeds, and optimizing correctness alone can make answers less readable, which is why recipes mix RLVR with preference-based training.',
      ],
      [
        'How would you design an RLVR stage for a coding assistant?',
        [
          'Gather problems with hidden unit tests, at a range of difficulties.',
          'Reward 1 only if all tests pass, run safely in a sandbox; consider partial credit carefully.',
          'Sample several solutions per problem and use a group baseline such as GRPO or RLOO.',
          'Guard against exploits such as special-casing tests or editing them, and keep a KL penalty.',
        ],
        'What do you do about problems the model never solves?',
        'They give zero reward for every sample, so they contribute no gradient. Filter the dataset to problems with intermediate pass rates, build a curriculum from easier to harder problems, or provide partial signals, such as hints or partial-credit tests. Prompts the model always solves are also uninformative and can be removed.',
      ],
    ],
  ),
  lesson(
    'kl-penalty',
    'The KL penalty and the reference model',
    'KL penalties',
    [
      'lambert:kl-divergence',
      'lambert:reference-model',
      'lambert:overview-regularization',
      'rlhf-papers:ziegler',
    ],
    [
      'The KL-regularized RLHF objective',
      'Why stay close to the reference model',
      'The closed-form optimal policy',
    ],
    'RLHF does not maximize reward alone. It maximizes E[r(x, y)] − β KL(π(· | x) ‖ π_ref(· | x)), where π_ref is a frozen reference model, usually the SFT model, and β sets the strength of the penalty. In practice the penalty is applied per token: each sampled token receives a reward of −β log(π(token)/π_ref(token)), so the summed penalty over a response estimates its KL. Ziegler and colleagues (2019), who introduced this form for language models, gave its purposes: it acts like an entropy bonus, it keeps the policy in the range where the reward model is valid, and it preserves the fluency of the original model. InstructGPT added a per-token KL penalty from the SFT model for the same reasons.\n\nThe objective has a useful closed-form solution. The policy that maximizes reward minus β times KL is π*(y | x) = π_ref(y | x) exp(r(x, y)/β)/Z(x): the reference distribution reweighted by exponentiated reward. Small β lets the policy move far toward high reward; large β keeps it near the reference. Lambert’s chapter on regularization covers how the KL is computed and implemented, and why the reference model’s probabilities of the policy’s own generations are what enter the estimate. This same closed form is the starting point of DPO.',
    'The KL penalty is a leash. The model may chase higher reward, but every step away from its original way of writing costs something, so it cannot run off to strange outputs that only fool the reward model.',
    'A token has probability 0.4 under the policy and 0.2 under the reference, so its log-ratio is ln 2 ≈ 0.69. With β = 0.05 that token’s penalty is about 0.035. If a response’s summed log-ratios total 20, its penalty is 1.0, which the reward model’s score has to outweigh for the change to be worth it.',
    [
      'Freeze a reference model, usually the SFT model.',
      'For each sampled token, compute log π(token) − log π_ref(token).',
      'Subtract β times the sum from the reward, or add a KL term to the loss, and tune β.',
    ],
    'Setting β so low that the KL term does nothing. The policy then drifts into text that maximizes the reward model’s score but is repetitive, odd or simply wrong, the classic picture of over-optimization.',
    [
      [
        'What objective does KL-regularized RLHF maximize?',
        [
          'Expected reward minus β times the KL to the reference policy',
          'Expected reward plus β times the KL to the reference policy',
          'The KL to the reference policy alone, ignoring the reward',
        ],
        0,
        'The penalty trades reward against distance from the reference model; β sets the exchange rate.',
      ],
      [
        'A token has probability 0.4 under the policy and 0.2 under the reference. With β = 0.05, roughly what is its KL penalty?',
        ['0.035', '0.69', '0.01'],
        0,
        'The log-ratio is ln(0.4/0.2) = ln 2 ≈ 0.69, and 0.05 × 0.69 ≈ 0.035.',
      ],
      [
        'What is the optimal policy of the KL-regularized objective?',
        [
          'π_ref reweighted by exp(r/β), then normalized',
          'The response with the highest reward, deterministically',
          'π_ref itself, whatever the value of the reward',
        ],
        0,
        'π*(y | x) ∝ π_ref(y | x) exp(r(x, y)/β). As β shrinks it concentrates on high-reward responses; as β grows it returns to π_ref.',
      ],
    ],
    [
      [
        'Why does RLHF use a KL penalty, and what does β do?',
        [
          'It keeps the policy near the reference model, where the reward model’s judgements are trustworthy.',
          'It limits reward hacking and over-optimization, and preserves fluency and diversity.',
          'Implemented per token as −β log(π/π_ref) in the reward, or as a KL term in the loss.',
          'β trades reward against distance: too small invites hacking, too large prevents learning.',
        ],
        'What is the closed-form optimal policy, and why does it matter?',
        'π*(y|x) = π_ref(y|x) exp(r(x,y)/β)/Z(x): the reference reweighted by exponentiated reward. It shows the objective’s target explicitly, and rearranging it expresses the reward in terms of the policy, r = β log(π*/π_ref) + β log Z, which is exactly the step DPO uses to replace the reward model with the policy itself.',
      ],
      [
        'What is the reference model, and what happens if you choose it badly?',
        [
          'A frozen copy of the starting model, usually the SFT model, used only to compute the KL.',
          'It defines what “staying close” means, so its quality bounds the fluency the policy keeps.',
          'A poor reference, such as a base model without instruction tuning, pulls the policy toward unhelpful behaviour.',
        ],
        'Does the reference model ever change during training?',
        'In the standard setup it stays fixed. Some iterative recipes reset it to the latest policy between rounds, allowing the model to move further overall while each round stays close to its starting point; doing so removes the long-run anchor to the original model, so evaluations need to watch for drift.',
      ],
    ],
  ),
  lesson(
    'kl-practice',
    'Tuning and estimating the KL',
    'KL penalties',
    ['lambert:kl-divergence', 'rlhf-papers:ziegler', 'alignment-papers:grpo'],
    [
      'Choosing β, fixed or adaptive',
      'KL in the reward versus KL in the loss',
      'Estimating KL from samples',
    ],
    'β can be fixed or adjusted during training. Ziegler and colleagues either chose a constant β or varied it dynamically to hit a target KL, raising β when the measured KL ran above target and lowering it when below; an adaptive controller keeps the distance from the reference roughly constant across a run, while a fixed β lets KL grow as the reward model is exploited. Typical values are small, around 0.01 to 0.1, but they depend on how rewards are scaled, so β is tuned together with reward normalization. Monitoring KL over training is one of the most useful diagnostics: a KL that climbs steadily while reward rises is a warning sign of over-optimization.\n\nWhere the KL enters also matters. PPO-style RLHF puts −β log(π/π_ref) into the per-token reward, so it flows into returns and advantages. GRPO instead adds a KL term to the loss, keeping the group-normalized advantages clean. And the KL itself must be estimated from samples. The simple estimate, the log-ratio log(π/π_ref) of sampled tokens, is unbiased but noisy and can be negative for individual samples; GRPO uses π_ref/π − log(π_ref/π) − 1, an estimator from John Schulman’s notes that is unbiased and always non-negative. Lambert’s book covers the sampled estimate and shows the KL placed both in the reward and, for GRPO, in the loss.',
    'β is how tight the leash is. You can fix it, or let it tighten automatically whenever the model strays further than you want. And because you cannot measure the full distance exactly, you estimate it from the tokens the model actually wrote.',
    'With a target KL of 6 nats per response, an adaptive controller sees the measured KL rise to 9 midway through training and increases β by a few percent each update until the KL comes back down; if KL had fallen to 3, it would relax β so the policy could keep improving.',
    [
      'Pick a starting β, or a target KL with an adaptive controller.',
      'Decide whether the KL goes into the reward (PPO) or into the loss (GRPO).',
      'Estimate KL from sampled tokens with a low-variance estimator, and monitor it throughout training.',
    ],
    'Reading a negative KL estimate from a batch as a sign that something is wrong. The simple log-ratio estimator is unbiased but noisy, and individual or small-batch estimates can be negative even though true KL never is.',
    [
      [
        'What does an adaptive KL controller do?',
        [
          'Adjusts β to keep the measured KL near a target value',
          'Resets the reference model whenever the KL is too high',
          'Removes the KL penalty once the reward stops rising',
        ],
        0,
        'Raising β when KL exceeds the target and lowering it when below keeps the policy’s distance from the reference roughly constant.',
      ],
      [
        'Why is the GRPO KL estimator π_ref/π − log(π_ref/π) − 1 attractive?',
        [
          'It is unbiased and never negative for any sample',
          'It needs no probabilities from the reference model',
          'It makes the KL penalty independent of the tokens',
        ],
        0,
        'For x > 0, x − log x − 1 ≥ 0, so each sample’s estimate is non-negative, while its expectation is still the KL.',
      ],
      [
        'A steadily rising KL alongside a rising reward most likely signals what?',
        [
          'The policy may be over-optimizing the reward model',
          'The reward model has become perfectly accurate',
          'The learning rate is far too small to make progress',
        ],
        0,
        'Moving ever further from the reference to gain reward is the typical pattern of exploiting a proxy, and calls for checking quality on held-out evaluations.',
      ],
    ],
    [
      [
        'How would you choose and tune the KL coefficient β?',
        [
          'Start small, around 0.01 to 0.1, relative to normalized rewards.',
          'Or set a target KL and let an adaptive controller adjust β.',
          'Watch reward, KL, response length and held-out quality together.',
          'Increase β if quality drops while reward rises; decrease it if the policy barely moves.',
        ],
        'What is the difference between putting the KL in the reward and in the loss?',
        'In the reward, the per-token penalty becomes part of the return, so it is discounted, enters the advantages and is learned by the critic. In the loss, as in GRPO, it is a separate regularization term on the policy’s log-probabilities, which keeps advantages purely about task reward and is simpler when advantages are group-normalized.',
      ],
      [
        'How do you estimate the KL between the policy and the reference model?',
        [
          'Sample responses from the policy and compute both models’ log-probabilities of each token.',
          'The plain estimator is the log-ratio log(π/π_ref): unbiased, but high variance and sometimes negative.',
          'Lower-variance estimators such as π_ref/π − log(π_ref/π) − 1 are unbiased and non-negative.',
          'Sum per-token estimates over a response for a sequence-level KL.',
        ],
        'Why can’t you compute the KL exactly?',
        'The KL is an expectation over every possible response, an astronomically large space, so it can only be estimated from samples. Per token you could sum over the whole vocabulary, which is affordable, but the full-sequence KL still depends on which prefixes are sampled, so in practice it is estimated from the policy’s own generations.',
      ],
    ],
  ),
  lesson(
    'alignment-tax',
    'Regularization and the alignment tax',
    'KL penalties',
    ['lambert:pretraining-gradients', 'lambert:implicit-regularization', 'instructgpt:4.2'],
    [
      'The alignment tax on general capabilities',
      'Mixing pretraining gradients into RL',
      'Implicit regularization of on-policy RL',
    ],
    'Optimizing a model for one objective can cost it abilities elsewhere. InstructGPT measured this on public NLP benchmarks such as SQuAD, DROP, HellaSwag and WMT translation, where the RLHF models performed worse than GPT-3, and called it an alignment tax. Its fix was PPO-ptx: mixing gradients from the original pretraining objective into the PPO updates, which greatly reduced the regressions without hurting labeler preference. Lambert’s chapter on regularization lists this alongside other tools, such as auxiliary next-token losses in DPO and margin terms in reward modelling, that keep optimization from damaging what the model already does well.\n\nThe chapter also discusses implicit regularization: properties of the training method itself that limit forgetting. Recent studies suggest that on-policy RL forgets less of a model’s prior abilities than supervised fine-tuning on the same task, because it updates the model only on outputs it already produces, so each change stays close to its current distribution. This is part of why recipes often prefer RL for later stages and keep SFT data diverse. Explicit KL penalties, pretraining gradients and on-policy data are therefore complementary ways of buying improvement on the target without paying for it elsewhere.',
    'Training a model to be a better assistant can make it a little worse at other things, like a specialist forgetting general skills. Mixing in some of the original training, and updating gently on the model’s own outputs, keeps the general skills intact.',
    'As an illustration, suppose a reading-comprehension score falls by three points after RLHF even though users prefer the model’s chat responses. Adding a pretraining-loss term to each PPO update recovers much of the loss while keeping the preference gains, the pattern InstructGPT reported for PPO-ptx.',
    [
      'Measure general capabilities before and after each post-training stage.',
      'Mix in pretraining or SFT gradients, or auxiliary losses, if capabilities regress.',
      'Prefer on-policy updates and moderate KL so changes stay close to the model’s existing behaviour.',
    ],
    'Evaluating only the target behaviour after post-training. A regression on general benchmarks can go unnoticed until users find it, so capability suites belong in every stage’s evaluation.',
    [
      [
        'What did InstructGPT call the drop in performance on public NLP benchmarks after RLHF?',
        ['An alignment tax', 'A preference gap', 'A capability debt'],
        0,
        'Alignment came at a cost on tasks such as SQuAD and translation, which PPO-ptx largely recovered.',
      ],
      [
        'What is PPO-ptx?',
        [
          'PPO with pretraining gradients mixed into the updates',
          'PPO that trains on pretraining data instead of prompts',
          'PPO with its value model pretrained on web text',
        ],
        0,
        'Adding the pretraining log-likelihood objective to the RL objective reduced the regressions on public benchmarks.',
      ],
      [
        'Why may on-policy RL forget less than supervised fine-tuning?',
        [
          'It updates the model only on outputs it already produces',
          'It trains on far more data than supervised fine-tuning',
          'It freezes most of the network during every update',
        ],
        0,
        'Learning from its own samples keeps each update close to the model’s current distribution, which limits the damage to other abilities.',
      ],
    ],
    [
      [
        'What is the alignment tax, and how can you reduce it?',
        [
          'Post-training can degrade capabilities not targeted by the training objective.',
          'InstructGPT saw regressions on public NLP benchmarks after RLHF.',
          'Mixing pretraining gradients into RL (PPO-ptx), KL penalties and diverse SFT data reduce it.',
          'On-policy RL appears to cause less forgetting than SFT.',
        ],
        'How would you detect forgetting during post-training?',
        'Keep a fixed suite of capability evaluations, such as knowledge, reasoning, coding and multilingual benchmarks, and run it on every checkpoint of every stage, comparing with the base or SFT model. Watching only the target metric or the reward hides regressions until they reach users.',
      ],
      [
        'Compare explicit and implicit regularization in post-training.',
        [
          'Explicit: KL penalties, pretraining gradients, auxiliary SFT losses, margins in reward models.',
          'Implicit: properties of the method itself, such as on-policy sampling, small learning rates and few epochs.',
          'Both aim to change the targeted behaviour while leaving everything else intact.',
        ],
        'Why might SFT forget more than RL on the same task?',
        'SFT pushes the model toward fixed target outputs that may be far from what it would naturally produce, which requires larger changes to its distribution. RL samples from the model and reweights outputs it already generates, so each step moves it only slightly. Studies of RL versus SFT discussed in Lambert’s book find less forgetting with on-policy methods.',
      ],
    ],
  ),
  lesson(
    'rejection-sampling',
    'Rejection sampling fine-tuning',
    'Rejection sampling',
    ['lambert:rs-process', 'lambert:rs-implementation', 'rlhf-papers:llama2'],
    [
      'Generate, score, select and fine-tune',
      'How Llama 2 combined rejection sampling and PPO',
      'Why rejection sampling is a popular baseline',
    ],
    'Rejection sampling is the simplest way to optimize against a reward model. For each prompt, generate several completions from the current model, score them with the reward model, keep the best — the top completion for each prompt, or the top completions overall — and fine-tune on them with the ordinary SFT loss. Repeating the loop with the improved model gives an iterative method. Lambert’s chapter walks through each step and the implementation choices: how many samples per prompt, at what temperature, and whether to take the top completion per prompt or the top ones overall. The book reports temperatures between 0.7 and 1.0 and 10 to 30 or more completions per prompt as common.\n\nLlama 2 used rejection sampling heavily. For each prompt it sampled K outputs and fine-tuned on the best according to the reward model; until its fourth RLHF version it used only rejection sampling fine-tuning, and after that it combined the two, applying PPO on top of the rejection-sampling checkpoint. Its paper contrasts the two in breadth and depth: rejection sampling explores K samples per prompt, while PPO takes one sample per prompt but updates the policy after every step. Rejection sampling is attractive because it is stable and simple, reuses standard SFT tooling and needs no value model, though it learns only from the best samples and ignores what was wrong with the rest.',
    'Write ten answers, have the judge pick the best, and practise copying that one. Do it for thousands of questions, then repeat with the improved writer.',
    'For each of 10,000 prompts, the model samples 16 responses at temperature 0.8. The reward model scores all 160,000, the highest-scoring response for each prompt is kept, and the model is fine-tuned on those 10,000 examples. Running the loop again from the new model raises the average reward of its first samples, though by less each round.',
    [
      'Sample N completions per prompt from the current model.',
      'Score them with the reward model and keep the best ones.',
      'Fine-tune on the selected completions with the SFT loss, and repeat if useful.',
    ],
    'Selecting only by reward without checking for reward-model quirks. The best-scoring samples are exactly where the reward model’s biases, such as length, are strongest, so the fine-tuned model inherits them.',
    [
      [
        'What are the steps of rejection sampling fine-tuning?',
        [
          'Sample several completions, score them, keep the best and fine-tune on them',
          'Score the dataset, delete the worst prompts and pretrain the model again',
          'Sample one completion, score it and update with the PPO clipped objective',
        ],
        0,
        'It optimizes against the reward model using only generation, selection and ordinary supervised fine-tuning.',
      ],
      [
        'How did Llama 2 combine rejection sampling and PPO?',
        [
          'Rejection sampling alone until V4, then PPO on top of it',
          'PPO alone until V4, then rejection sampling on top of it',
          'Both at once from the first version, on the same batches',
        ],
        0,
        'Llama 2’s early RLHF versions used only rejection sampling fine-tuning; later it applied PPO to the rejection-sampling checkpoint.',
      ],
      [
        'What is a limitation of rejection sampling compared with RL?',
        [
          'It learns only from the best samples and ignores the rest',
          'It cannot be used without a separate value model',
          'It needs a learning rate much larger than for SFT',
        ],
        0,
        'Discarded samples carry information about what to avoid, which policy-gradient methods use and rejection sampling does not.',
      ],
    ],
    [
      [
        'Explain rejection sampling fine-tuning and when you would use it.',
        [
          'Generate N completions per prompt, score with a reward model, select the best, fine-tune on them with SFT.',
          'Iterate with the improved model for further gains.',
          'Stable, simple and cheap in engineering terms: no critic, standard SFT tooling.',
          'A strong baseline before PPO or DPO, and used in production recipes such as Llama 2.',
        ],
        'How is rejection sampling different from best-of-n sampling?',
        'Best-of-n is an inference-time method: generate n answers and return the highest-scoring one, with no training. Rejection sampling uses the same selection to build a training set and fine-tunes the model on it, so the improvement is baked into the weights and later inference needs only one sample.',
      ],
      [
        'What implementation choices matter in rejection sampling?',
        [
          'Number of samples per prompt and sampling temperature, which set diversity and the strength of selection.',
          'Selecting per prompt (best for each) or globally (best overall), which changes the prompt mix.',
          'Whether to fine-tune the latest model or restart from the original each round.',
          'Checking selected samples for reward-model biases before training on them.',
        ],
        'Why do the gains shrink over rounds?',
        'After each round the model’s typical sample is closer to its best one, so selecting the top of N gives a smaller improvement; the reward model is also increasingly over-optimized as samples move into regions where it is less reliable. Fresh preference data and an updated reward model, as Llama 2 used between versions, restore the signal.',
      ],
    ],
  ),
  lesson(
    'best-of-n',
    'Best-of-n sampling and its KL',
    'Rejection sampling',
    ['lambert:best-of-n', 'hacking-papers:overoptimization'],
    [
      'Best-of-n as inference-time optimization',
      'The KL cost of best-of-n: log n − (n − 1)/n',
      'Best-of-n versus RL in over-optimization',
    ],
    'Best-of-n sampling optimizes at inference time: draw n responses, score them with a reward model, and return the best. It needs no training, works with any model and reward, and its cost grows linearly with n. It is also an implicit policy, the distribution of the best of n samples, and its distance from the original model can be computed analytically: KL_bon = log n − (n − 1)/n nats, which grows only logarithmically. Best-of-4 costs about 0.64 nats and best-of-16 about 1.84. Lambert relates it to rejection sampling, which uses the same selection to create training data.\n\nGao, Schulman and Hilton (2022) used best-of-n and RL to measure over-optimization. With a fixed “gold” reward model standing in for humans and a proxy reward model trained on its labels, they tracked the gold score as optimization against the proxy increased, measured by d = √KL. For best-of-n the gold score followed d(α − βd); for RL it followed d(α − β log d). Both rise and then fall as optimization goes too far, and the coefficients scaled smoothly with the size of the proxy reward model, with larger reward models over-optimized less. Best-of-n is therefore both a practical tool and a clean way to study how far a reward model can be trusted.',
    'Best-of-n is asking the model several times and keeping the answer the judge likes best. Asking more times helps, but each doubling helps less, and asking too often eventually finds answers that only fool the judge.',
    'With n = 16, the best-of-n policy’s KL from the base model is ln 16 − 15/16 ≈ 2.77 − 0.94 = 1.84 nats; best-of-64 costs only about 3.17. Because KL measures distance from the original model for any method, it gives best-of-n and RL a common axis on which to compare how much they gain and when they start to over-optimize.',
    [
      'Sample n responses to the prompt.',
      'Score each with the reward model and return the highest-scoring one.',
      'Choose n by weighing the reward gain against cost and the risk of over-optimization.',
    ],
    'Increasing n without limit in the belief that more samples always help. Past a point, the highest-scoring sample is increasingly one that exploits the reward model rather than one that is genuinely better.',
    [
      [
        'What is the KL divergence of the best-of-n policy from the base policy?',
        ['log n − (n − 1)/n', 'n log n, growing quickly', 'Zero, since no training occurs'],
        0,
        'Although no weights change, selecting the best of n samples defines a new distribution whose KL grows only logarithmically in n.',
      ],
      [
        'Roughly what KL, in nats, does best-of-4 sampling have from the base policy?',
        ['0.64', '1.39', '4.00'],
        0,
        'ln 4 − 3/4 ≈ 1.39 − 0.75 = 0.64 nats, so even best-of-4 moves the distribution noticeably.',
      ],
      [
        'What did Gao and colleagues find about larger proxy reward models?',
        [
          'They were over-optimized less, with coefficients scaling smoothly',
          'They were over-optimized more, because they are easier to fool',
          'They made best-of-n and RL behave in exactly the same way',
        ],
        0,
        'The functional forms held across sizes, and the coefficients improved smoothly as the reward model grew.',
      ],
    ],
    [
      [
        'What is best-of-n sampling, and what are its trade-offs?',
        [
          'Generate n responses, score them, return the best; no training required.',
          'Its implicit policy has KL log n − (n − 1)/n from the base model, growing slowly.',
          'Cost grows linearly with n, while gains shrink and eventually reverse through over-optimization.',
          'A strong baseline for comparing against RL at the same KL.',
        ],
        'How does best-of-n compare with RL at the same KL budget?',
        'Gao and colleagues found different curves: best-of-n’s gold reward follows d(α − βd) and RL’s follows d(α − β log d), with d = √KL. They also found RL far less KL-efficient: it consumes much more KL than best-of-n for both optimization and over-optimization, because best-of-n searches only locally around the initial policy. Best-of-n, however, pays for every sample at inference time, while RL pays once in training.',
      ],
      [
        'How did Gao, Schulman and Hilton measure reward-model over-optimization?',
        [
          'A large “gold” reward model labelled data in place of humans.',
          'Proxy reward models of various sizes were trained on those labels.',
          'Policies were optimized against the proxy with best-of-n or RL, and the gold score tracked against √KL.',
          'Gold score rose then fell, following simple functional forms whose coefficients scaled with proxy size.',
        ],
        'Why use a synthetic gold reward model instead of humans?',
        'Measuring the true quality of thousands of policies at many levels of optimization with human raters would be prohibitively expensive. A fixed gold model gives a cheap, consistent stand-in for ground truth, so the shape of over-optimization can be measured precisely. The cost is that the findings describe the gap between two models, which may differ in detail from the gap between a model and people.',
      ],
    ],
  ),
];
