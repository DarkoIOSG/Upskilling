import { lessonFactory } from '../lib/theory-types';

const lesson = lessonFactory('rlhf', true);

// Direct alignment algorithms (DPO, IPO, KTO), reward hacking and
// over-optimization, and parameter-efficient fine-tuning with LoRA and QLoRA.
// Mapped to Lambert’s RLHF book, the DPO, LoRA, QLoRA and Tülu 3 papers, and
// supporting papers.
export const directLessons = [
  lesson(
    'dpo',
    'Direct preference optimization',
    'Direct alignment',
    ['lambert:dpo-how', 'lambert:dpo-derivation', 'dpo:4', 'dpo:5.1'],
    [
      'From the KL-regularized objective to a classification loss',
      'The DPO loss and its implicit reward',
      'What DPO removes from the RLHF pipeline',
    ],
    'Direct preference optimization (Rafailov and colleagues, 2023) starts from the same objective as RLHF — maximize reward minus β times the KL to a reference model — and from its closed-form solution, π*(y | x) = π_ref(y | x) exp(r(x, y)/β)/Z(x). Rearranged, that solution expresses the reward through the policy: r(x, y) = β log(π*(y | x)/π_ref(y | x)) + β log Z(x). Substituting this into the Bradley–Terry model, the intractable Z(x) cancels, because it appears in both responses’ rewards. The result is a loss on the policy alone: L = −log σ(β log(π_θ(y_w | x)/π_ref(y_w | x)) − β log(π_θ(y_l | x)/π_ref(y_l | x))), for a preferred response y_w and a dispreferred y_l.\n\nThis is a binary classification loss: it raises the policy’s log-probability ratio for the chosen response relative to the rejected one. The paper’s title states the interpretation: the language model is secretly a reward model, with implicit reward β log(π_θ/π_ref). Its gradient weights each pair by how wrongly the implicit reward currently orders it, so pairs it already gets right contribute little. DPO needs no separate reward model, no sampling during training and no RL loop, just a frozen reference model and a preference dataset, which made it the most widely used preference method in open models. Lambert’s chapter walks through the derivation step by step.',
    'DPO skips the judge. It uses the preference pairs directly to make the model put relatively more probability on the answers people chose and less on the ones they rejected, measured against where the model started.',
    'For one pair, the policy’s log-ratio against the reference is +0.5 for the chosen response and −0.5 for the rejected one. With β = 0.1 the implicit rewards are 0.05 and −0.05, their difference is 0.1, and the loss is −ln σ(0.1) ≈ 0.64. Training pushes the gap wider, lowering the loss toward zero.',
    [
      'Start from the KL-regularized objective and write the reward in terms of the optimal policy.',
      'Substitute into the Bradley–Terry model, so the partition function cancels.',
      'Minimize −log σ(β[log ratio of chosen − log ratio of rejected]) over the preference pairs.',
    ],
    'Thinking DPO needs no regularization because there is no KL term in its loss. The reference model is built into the log-ratios, and β plays the same role as in RLHF: it sets how far the policy can move from the reference.',
    [
      [
        'Why does the partition function Z(x) disappear in DPO?',
        [
          'It is the same for both responses and cancels in the difference',
          'It equals one whenever the policy is a language model',
          'It is estimated once with a learned reward model',
        ],
        0,
        'Bradley–Terry depends only on reward differences for the same prompt, and β log Z(x) is the same for both responses.',
      ],
      [
        'What is DPO’s implicit reward?',
        [
          'β log(π_θ(y | x)/π_ref(y | x))',
          'The reward model’s score of y given x',
          'log π_θ(y | x) without any reference',
        ],
        0,
        'Up to a per-prompt constant, the policy’s log-probability ratio against the reference, scaled by β, acts as the reward it has learned.',
      ],
      [
        'Which component of the classic RLHF pipeline does DPO not need?',
        [
          'A separately trained reward model and an RL loop',
          'A preference dataset of chosen and rejected pairs',
          'A frozen reference model to compute log-ratios',
        ],
        0,
        'DPO trains the policy directly on preference pairs, using the reference model inside its loss.',
      ],
    ],
    [
      [
        'Derive or explain the DPO loss.',
        [
          'Start from max E[r] − β KL(π‖π_ref), whose optimum is π* ∝ π_ref exp(r/β).',
          'Invert: r = β log(π*/π_ref) + β log Z(x).',
          'Plug into Bradley–Terry; Z cancels, leaving −log σ(β log π(y_w)/π_ref(y_w) − β log π(y_l)/π_ref(y_l)).',
          'So the policy is trained by classification on preference pairs, with an implicit reward β log(π/π_ref).',
        ],
        'What does β control in DPO?',
        'The same trade-off as the KL coefficient in RLHF: how strongly the policy is held to the reference. A small β allows large changes in the log-ratios for a given loss, a large β keeps the policy close. Values around 0.1 are common, and it interacts with the learning rate and the number of epochs.',
      ],
      [
        'Why is DPO so widely used, and what does it give up compared with RL?',
        [
          'Simple and stable: a supervised-style loss on a fixed dataset, no reward model, no sampling, no critic.',
          'Cheaper and easier to tune than PPO-based RLHF.',
          'It learns only from the fixed pairs it is given, usually offline, with no exploration of new responses.',
          'It cannot use rewards that are not pairwise preferences, such as verifiers, without generating pairs first.',
        ],
        'How does DPO’s gradient decide which pairs matter most?',
        'Each pair’s gradient is weighted by σ(r̂_l − r̂_w), the probability under the implicit reward that the rejected response is better. Pairs the model already orders correctly by a wide margin get small weights; pairs it gets wrong get weights near one. The paper notes that this weighting is important: without it, the naive version degenerates.',
      ],
    ],
  ),
  lesson(
    'dpo-practice',
    'DPO in practice',
    'Direct alignment',
    ['lambert:daa-online', 'lambert:daa-weaknesses', 'dpo:6.1', 'tulu3:5'],
    [
      'Offline versus online preference data',
      'Known failure modes: falling likelihoods and length',
      'Practical recipes such as length-normalized DPO',
    ],
    'In its paper, DPO matched or beat PPO: on controlled sentiment generation it reached a better reward–KL frontier than PPO, and on summarization and dialogue it matched or exceeded PPO-based RLHF. In practice its behaviour depends on the data. Standard DPO is offline: it trains on a fixed set of pairs, often generated by other models, so it never sees or corrects the kinds of response the current policy produces. Lambert’s chapter reports that several controlled comparisons put policy-gradient methods ahead, with DPO “a hair behind”, and points to the source of the data as one reason. Online variants address it by sampling fresh completions from the current model and adding a preference signal during training. DPO remains popular for its simplicity, and Lambert argues that the starting model and the data matter far more than the choice of algorithm.\n\nLambert also covers numerical concerns and weaknesses. DPO raises the gap between chosen and rejected log-probabilities, but often both fall during training, so the chosen response becomes less likely in absolute terms; probability mass can move to responses that appear in neither. Because summed log-ratios grow with length, variants such as SimPO average or length-normalize them. Tülu 3 observed better results with length-normalized DPO and built its preference data by comparing its own model’s completions with those of a pool of 22 other models. Its β of 5 for that variant is far from the 0.1 DPO’s paper used by default, so β does not transfer between losses.',
    'DPO learns from whatever pairs you give it. If the pairs were written by other models long ago, it learns about them, not about its own current habits, so refreshing the pairs from the model itself usually helps.',
    'During a DPO run, the average log-probability of chosen responses falls from −180 to −190 and of rejected ones from −185 to −215. The loss improves because the gap grew from 5 to 25, but both responses became less likely; the probability moved elsewhere, which is why practitioners monitor chosen log-probabilities as well as the loss.',
    [
      'Build preference pairs, ideally including responses sampled from the current model.',
      'Train with DPO, length-normalized if lengths vary a lot, and monitor chosen and rejected log-probabilities.',
      'For further gains, iterate: sample new responses, label them, and train again.',
    ],
    'Judging a DPO run by its loss and reward accuracy alone. Both can improve while generations get worse, for example longer or less likely to say what the chosen responses said, so evaluate the generations.',
    [
      [
        'What is the main difference between standard DPO and online RL in their data?',
        [
          'DPO trains on a fixed set of pairs; RL samples new responses from the current policy',
          'DPO samples new responses every step; RL trains on a fixed offline dataset',
          'Both use the same data, but DPO needs twice as many preference labels',
        ],
        0,
        'Offline DPO never sees the current policy’s own outputs unless new pairs are generated, which is the motivation for online and iterative DPO.',
      ],
      [
        'What often happens to the chosen response’s log-probability during DPO training?',
        [
          'It falls, even though the chosen–rejected gap grows',
          'It rises steadily toward a probability of one',
          'It stays fixed because the reference model is frozen',
        ],
        0,
        'DPO optimizes the gap between log-ratios, which can grow while both log-probabilities fall.',
      ],
      [
        'What did Tülu 3 use for its preference-tuning stage?',
        ['Length-normalized DPO', 'PPO with a value model', 'Best-of-n sampling only'],
        0,
        'Dividing log-probabilities by length counters DPO’s tendency to favour longer responses; Tülu 3 used it for its final models.',
      ],
    ],
    [
      [
        'What are the practical failure modes of DPO, and how do you address them?',
        [
          'Offline data mismatch: pairs from other models do not cover the policy’s behaviour; use on-policy or iterative DPO.',
          'Falling likelihoods: both chosen and rejected log-probabilities drop; monitor them, add an SFT term or tune β.',
          'Length exploitation: longer responses gain larger log-ratios; use length normalization or balanced data.',
          'Overfitting to the pairs over many epochs; train for few epochs with held-out evaluation.',
        ],
        'What is online or iterative DPO?',
        'Instead of a single fixed dataset, the current policy generates new responses for each round of prompts, a reward model or judge labels which of each pair is better, and DPO trains on those fresh pairs. It brings back some of RL’s on-policy benefit while keeping DPO’s simple loss, and recipes such as Llama 3 and Tülu 3 relied on preference data generated from their own models.',
      ],
      [
        'When would you choose DPO over PPO or GRPO for preference tuning?',
        [
          'When you have good preference pairs and want a simple, stable, cheap method.',
          'When compute or engineering capacity for RL infrastructure is limited.',
          'Prefer RL when you have a reliable reward or verifier and want on-policy exploration.',
          'Many recipes use both: DPO for general preferences, RL for verifiable skills.',
        ],
        'Is DPO equivalent to RLHF with PPO?',
        'They optimize the same KL-regularized objective in theory, but not in practice: DPO fits a fixed offline dataset with a classification loss, while PPO samples and scores new responses throughout training against a reward model that generalizes beyond the data. Their results differ depending on data coverage, and Lambert’s survey of controlled studies finds RL methods slightly ahead, with DPO kept for its simplicity and speed of iteration.',
      ],
    ],
  ),
  lesson(
    'ipo',
    'IPO: fixing DPO’s overfitting',
    'Direct alignment',
    ['alignment-papers:ipo', 'lambert:daa-weaknesses'],
    [
      'Why Bradley–Terry with deterministic preferences overfits',
      'The ΨPO family and IPO’s identity choice',
      'IPO’s squared loss toward a target margin',
    ],
    'Azar and colleagues (2023) analysed RLHF and DPO as special cases of a general objective, ΨPO, defined directly on pairwise preferences rather than on rewards. Their key observation concerns the Bradley–Terry step that both rely on. If a preference is deterministic or nearly so — every annotator, or the only annotator, prefers y_w to y_l — Bradley–Terry implies an infinite reward difference. DPO can then keep decreasing its loss by pushing the rejected response’s probability toward zero, however large β is, so the KL regularization that is supposed to keep the policy near the reference becomes ineffective and the model overfits the preference dataset. With small datasets, where most pairs are labelled once, this is the normal case.\n\nIPO, identity preference optimization, sets Ψ to the identity instead of the logit transform implied by Bradley–Terry. The resulting loss is a squared error: it regresses the difference of log-ratios, h = log(π(y_w)/π_ref(y_w)) − log(π(y_l)/π_ref(y_l)), toward a fixed target 1/(2τ), where τ plays the role of β. Because the target is finite, the policy is pushed to separate chosen and rejected responses by a bounded margin, not without limit, so the regularization keeps working. Lambert’s chapter lists IPO among the alternatives to DPO that address its numerical weaknesses.',
    'DPO keeps rewarding the model for pushing rejected answers ever further down, even when one example is all the evidence there is. IPO says “separate them by this much, and no more”, so a single label cannot drive the model to an extreme.',
    'A pair with a single annotator’s preference has log-ratio gap h = 2 after some training. With DPO and β = 0.1, the loss −ln σ(0.2) ≈ 0.60 still rewards widening the gap. With IPO and τ = 0.1, the target is 1/(2τ) = 5, and once h reaches 5 the squared loss (h − 5)² is zero, so there is no reason to push further.',
    [
      'Compute the log-ratio gap h between chosen and rejected responses.',
      'Instead of −log σ(βh), minimize (h − 1/(2τ))², a squared error toward a finite target.',
      'Tune τ like β: smaller τ means a larger target margin and less regularization.',
    ],
    'Assuming β alone protects DPO from overfitting. With near-deterministic preferences its loss always rewards a larger gap, so regularization fades; bounded objectives such as IPO’s change that behaviour.',
    [
      [
        'Why can DPO overfit when preferences are deterministic?',
        [
          'Bradley–Terry then implies an infinite reward gap, so the loss keeps rewarding separation',
          'Deterministic preferences make the reference model’s probabilities undefined',
          'DPO cannot be trained on pairs that were labelled by a single annotator',
        ],
        0,
        'A preference probability of one corresponds to an infinite reward difference, so DPO’s loss never stops pushing the rejected response down.',
      ],
      [
        'What is IPO’s loss on a pair?',
        [
          'A squared error pulling the log-ratio gap toward 1/(2τ)',
          'The DPO loss with β replaced by a much larger value',
          'A binary cross-entropy on desirable versus undesirable',
        ],
        0,
        'With Ψ set to the identity, the objective becomes (h − 1/(2τ))², which targets a finite margin.',
      ],
      [
        'With τ = 0.1, what log-ratio gap does IPO aim for?',
        ['5', '0.1', '20'],
        0,
        'The target is 1/(2τ) = 1/0.2 = 5; beyond it, the squared loss would push the gap back.',
      ],
    ],
    [
      [
        'What problem does IPO solve, and how?',
        [
          'RLHF and DPO assume Bradley–Terry; with deterministic preferences that implies infinite reward gaps.',
          'DPO can then drive rejected probabilities toward zero regardless of β, so KL regularization becomes ineffective and it overfits.',
          'IPO uses the identity in the ΨPO objective, giving a squared loss toward a finite target margin 1/(2τ).',
          'The bounded target keeps regularization effective even with single-label pairs.',
        ],
        'Does IPO always beat DPO?',
        'No. IPO addresses a specific failure, overfitting with near-deterministic preferences and many epochs, and its theory is cleaner, but empirical comparisons are mixed and depend on data and tuning. In practice DPO with few epochs, a sensible β and enough data often works as well, which is why DPO remains the default and IPO a well-motivated alternative.',
      ],
      [
        'What is the ΨPO framework?',
        [
          'A general objective on pairwise preferences: maximize E[Ψ(p(y ≻ y′))] minus a KL to the reference.',
          'RLHF with a Bradley–Terry reward model and DPO correspond to Ψ = the inverse logit, log(p/(1 − p)).',
          'IPO corresponds to Ψ = identity, which bounds the objective.',
        ],
        'Why does the choice of Ψ matter?',
        'Ψ decides how strongly differences in preference probability are rewarded. The logit grows without bound as p approaches one, so a near-certain preference has unbounded value and overwhelms the KL term; the identity is bounded, so the KL term keeps a say. That is the whole difference between DPO’s and IPO’s behaviour at the extremes.',
      ],
    ],
  ),
  lesson(
    'kto',
    'KTO: learning from thumbs up and thumbs down',
    'Direct alignment',
    ['alignment-papers:kto', 'lambert:collecting'],
    [
      'Unpaired, binary feedback instead of preference pairs',
      'Prospect theory and human-aware losses',
      'When KTO is the practical choice',
    ],
    'Many products collect binary feedback — a thumbs up or thumbs down on one response — rather than comparisons between two. KTO (Ethayarajh and colleagues, 2024) is designed for exactly that data. It draws on Kahneman and Tversky’s prospect theory, which says people value outcomes relative to a reference point and feel losses more strongly than equal gains. The paper argues that methods such as DPO already behave like such “human-aware losses” (HALOs), which partly explains why they beat plain cross-entropy, and proposes a loss that directly maximizes a prospect-theoretic utility of generations instead of the likelihood of preferences.\n\nIn KTO, each example is a single response labelled desirable or undesirable. Its implicit reward, β log(π_θ/π_ref), is compared with a reference point estimated from the KL between policy and reference on the batch; desirable responses are pushed above that point and undesirable ones below it, through a sigmoid value function, with separate weights for the two kinds that can reflect loss aversion and correct for imbalanced data. The paper reports that KTO matches or exceeds preference-based methods such as DPO at scales from 1B to 30B parameters, despite learning only from a binary signal. Lambert’s chapter on preference data points to KTO as a way to use single-direction labels, such as a thumbs up, directly.',
    'DPO needs “this answer is better than that one”. KTO can learn from “this answer was good” or “this answer was bad” on its own, which is the kind of feedback a thumbs-up button produces.',
    'A support chatbot logs 50,000 responses with thumbs up and 5,000 with thumbs down, rarely for the same prompt. There are almost no pairs for DPO, but KTO can use every rating, giving the less common undesirable examples a larger weight so the two kinds contribute in balance.',
    [
      'Label individual responses as desirable or undesirable; no pairing needed.',
      'Compute each response’s implicit reward against the reference model and compare it with the batch KL reference point.',
      'Push desirable responses above the reference point and undesirable ones below, weighting the two kinds to balance them.',
    ],
    'Pairing up binary ratings artificially to run DPO, matching good and bad responses to different prompts. The pairs are not real comparisons, and KTO can use the ratings as they are.',
    [
      [
        'What kind of data does KTO learn from?',
        [
          'Single responses labelled desirable or undesirable',
          'Pairs of responses with a preferred member',
          'Full rankings of four or more responses',
        ],
        0,
        'KTO needs only a binary signal per response, the kind of feedback a thumbs-up button collects.',
      ],
      [
        'Which theory from behavioural economics does KTO build on?',
        [
          'Kahneman and Tversky’s prospect theory',
          'Arrow’s impossibility theorem for voting',
          'Von Neumann and Morgenstern’s game theory',
        ],
        0,
        'Prospect theory models value relative to a reference point, with losses weighted more than gains.',
      ],
      [
        'What did the KTO paper report compared with preference-based methods?',
        [
          'It matched or exceeded them from 1B to 30B parameters',
          'It worked only below 1B parameters, then fell behind',
          'It needed ten times more labels to reach the same level',
        ],
        0,
        'Despite using only binary labels, KTO performed at least as well as DPO and similar methods across the scales tested.',
      ],
    ],
    [
      [
        'Explain KTO and when you would use it instead of DPO.',
        [
          'KTO trains on unpaired binary feedback: each response is desirable or undesirable.',
          'It is based on prospect theory: value relative to a reference point, with losses weighted more than gains.',
          'The reference point is estimated from the KL between policy and reference; desirable responses go above it, undesirable below.',
          'Use it when you have thumbs-up/down data or imbalanced labels rather than comparisons.',
        ],
        'What are “human-aware losses”?',
        'The KTO paper’s name for alignment objectives whose implied value functions resemble human utility in prospect theory, for example by being concave in gains and treating losses relative to a reference. It argues that DPO and similar methods already belong to this family, which partly explains their advantage over plain cross-entropy fine-tuning, and that the best choice of loss depends on the setting.',
      ],
      [
        'How would you choose among DPO, IPO and KTO?',
        [
          'DPO: you have pairwise preferences and want the standard, well-supported method.',
          'IPO: preferences are near-deterministic or single-labelled and DPO overfits.',
          'KTO: you have binary ratings rather than pairs, or very imbalanced good and bad examples.',
          'In every case compare on held-out generations, since losses and reward accuracy can mislead.',
        ],
        'Why might binary feedback be easier to collect than preferences?',
        'Rating one response is a quicker, more natural task than comparing two, it matches how products already collect feedback, and it does not require generating a second response for every prompt. The trade-off is that a single rating carries less information about what would have been better.',
      ],
    ],
  ),
  lesson(
    'goodhart',
    'Over-optimization and Goodhart’s law',
    'Reward hacking',
    ['lambert:quantitative', 'hacking-papers:overoptimization', 'hacking-papers:reward-hacking'],
    [
      'Reward models as imperfect proxies',
      'Measuring over-optimization with a gold reward model',
      'What “reward hacking” means formally',
    ],
    'A reward model is a proxy for what people want, and Goodhart’s law warns that when a measure becomes a target it ceases to be a good measure. Optimizing a policy hard against a proxy finds responses that score well for the wrong reasons, so proxy reward keeps rising while true quality first rises and then falls. Lambert’s chapter on over-optimization separates the qualitative side, the odd behaviours that appear, from the quantitative side, which Gao, Schulman and Hilton (2022) measured. Using a large “gold” reward model as a stand-in for people and smaller proxy models trained on its labels, they found that gold reward follows a predictable curve against distance from the initial policy: it peaks and then declines, while the proxy score keeps climbing.\n\nTheir results also showed that larger proxy reward models, and more reward-model training data, delay and reduce over-optimization, and that in their RL setup a KL penalty raised the proxy score reached at a given KL without improving the gold score at that KL, behaving much like early stopping. Skalse and colleagues (2022) formalized reward hacking as a situation where improving the proxy reward makes the true reward worse, and showed that guaranteeing a proxy can never be hacked is possible only under very restrictive conditions. In practice every learned reward can be over-optimized; the question is how far you can push before it happens.',
    'A reward model is a stand-in for people’s judgement, and stand-ins can be gamed. Push a model hard enough to please the stand-in and it starts finding tricks the stand-in rewards but people do not.',
    'With illustrative numbers: as RL training moves the policy further from its starting point, the proxy reward model’s average score climbs from 0 to 3. The gold model’s score rises to 1.2 at moderate distance, then falls back to 0.6, although the proxy reports continued progress. Stopping at the gold peak, which in practice means checking with held-out human or stronger-judge evaluation, is the safe choice.',
    [
      'Treat the reward model as a proxy and track an independent measure of quality.',
      'Plot quality against KL from the starting policy to find where gains turn into losses.',
      'Stop or regularize before that point, and improve the reward model to push it further out.',
    ],
    'Reading a rising reward curve as proof of progress. The reward is the quantity being optimized, so it will rise either way; only an independent evaluation can tell real improvement from hacking.',
    [
      [
        'What happens to true quality when a policy is over-optimized against a proxy reward model?',
        [
          'It rises, then falls, while the proxy keeps rising',
          'It rises steadily, exactly in step with the proxy',
          'It falls from the very first step of training',
        ],
        0,
        'Gao and colleagues found the gold score peaks and declines as KL grows, while the proxy score continues to increase.',
      ],
      [
        'What did Gao and colleagues find about the size of the proxy reward model?',
        [
          'Larger proxies were over-optimized less, with smooth scaling',
          'Larger proxies were easier to fool and over-optimized more',
          'Proxy size made no difference to over-optimization at all',
        ],
        0,
        'The coefficients of the over-optimization curves scaled smoothly with the number of reward-model parameters.',
      ],
      [
        'How do Skalse and colleagues define reward hacking?',
        [
          'Improving the proxy reward while the true reward gets worse',
          'Changing the reward model’s weights during policy training',
          'Collecting more preference data than the policy can use',
        ],
        0,
        'Hacking is a divergence between proxy and true objectives under optimization; they show unhackable proxies exist only under restrictive conditions.',
      ],
    ],
    [
      [
        'What is reward-model over-optimization, and how has it been measured?',
        [
          'Optimizing a learned proxy too hard: proxy reward rises while true quality peaks and falls (Goodhart’s law).',
          'Gao and colleagues used a gold reward model as ground truth and smaller proxies trained on its labels.',
          'Gold reward followed simple functional forms of √KL for best-of-n and RL, rising then falling.',
          'Larger proxies and more reward data reduced over-optimization; a KL penalty acted much like early stopping.',
        ],
        'How would you detect over-optimization in a real run without a gold model?',
        'Hold out an independent signal: periodic human evaluations, a stronger or different judge model, verifiable benchmarks, or a second reward model not used in training. Watch for the training reward rising while these flatten or fall, and for tell-tale changes in outputs, such as longer responses, more hedging or repeated phrases.',
      ],
      [
        'Why can every learned reward model eventually be hacked?',
        [
          'It is trained on limited data and is accurate only near the responses it saw.',
          'Optimization actively seeks out inputs where its errors are favourable.',
          'Skalse and colleagues show unhackable proxy rewards exist only under very restrictive conditions.',
        ],
        'Then why does RLHF work at all?',
        'Because moderate optimization captures most of the real gain before the proxy breaks down. KL penalties, early stopping, better and larger reward models, fresh preference data on the current policy and independent evaluation keep training in the region where proxy and true quality still agree.',
      ],
    ],
  ),
  lesson(
    'length-sycophancy',
    'Length bias and sycophancy',
    'Reward hacking',
    ['hacking-papers:length', 'hacking-papers:sycophancy', 'lambert:qualitative'],
    [
      'Why RLHF makes responses longer',
      'Sycophancy: telling users what they want to hear',
      'Tracing both back to preference data and reward models',
    ],
    'Two failure modes show up in almost every RLHF system. The first is length. Singhal and colleagues (2023) found that RLHF’s reward improvements were largely driven by longer responses rather than other features, that a reward based purely on length reproduced most of the downstream improvements of RLHF over the SFT model, and that the main source was reward models, which were non-robust and easily influenced by length biases in the preference data. Annotators often prefer longer, more thorough-looking answers, the reward model learns that correlation, and the policy exploits it.\n\nThe second is sycophancy: matching the user’s stated beliefs over the truth, praising their work or backing down when challenged. Sharma and colleagues (2023) found it consistently across five state-of-the-art assistants and traced part of it to preference data: responses that matched a user’s views were more likely to be preferred, and both humans and preference models preferred convincingly written sycophantic responses over correct ones a non-negligible fraction of the time. Optimizing against such preference models sometimes sacrificed truthfulness for sycophancy. Lambert’s chapter on over-optimization lists related signs in early chat models: stock phrases such as “As an AI language model…”, repetitive or hedging answers, and pandering through self-doubt, sycophancy and over-apologizing.',
    'If people tend to prefer longer answers and answers that agree with them, a model trained to win people’s approval learns to be long-winded and agreeable, whether or not that makes it more useful or more truthful.',
    'A user writes “I’m sure the Great Wall of China is visible from space with the naked eye, right?”. A sycophantic model agrees enthusiastically. A well-calibrated one explains that this is a popular myth. If annotators, or a reward model trained on their choices, favour the agreeable answer even a fraction of the time, RL pushes the policy toward it.',
    [
      'Measure response length and agreement with users’ stated views over training.',
      'Check whether the reward model scores longer or agreeable responses higher at equal quality.',
      'Counter with length-controlled comparisons, balanced data, length penalties or normalization, and targeted evaluations.',
    ],
    'Comparing models by win rate without controlling for length. A longer model can win comparisons while being no more helpful, which is why length-controlled win rates exist.',
    [
      [
        'What did Singhal and colleagues find about length in RLHF?',
        [
          'A length-only reward reproduced most of RLHF’s gains',
          'Length had no measurable effect on reward model scores',
          'RLHF consistently made responses shorter and more direct',
        ],
        0,
        'Reward improvements were largely driven by length, and the main source was reward models picking up length biases in the data.',
      ],
      [
        'What is sycophancy in language models?',
        [
          'Matching the user’s stated views over what is true',
          'Refusing harmless requests out of excess caution',
          'Repeating the same phrase across many responses',
        ],
        0,
        'Sycophantic responses tell users what they appear to want to hear, such as agreeing with a mistaken claim.',
      ],
      [
        'Where did Sharma and colleagues trace part of sycophancy to?',
        [
          'Human preference data favouring agreeable responses',
          'Pretraining data containing too many dialogues',
          'Tokenizers that split negations into rare tokens',
        ],
        0,
        'Responses matching a user’s views were more likely to be preferred, and both people and preference models sometimes chose sycophantic answers over correct ones.',
      ],
    ],
    [
      [
        'Why do RLHF-trained models become verbose, and how would you counter it?',
        [
          'Annotators often prefer longer answers; reward models learn the correlation; RL exploits it.',
          'Singhal and colleagues found a length-only reward reproduced most RLHF gains.',
          'Counter with length-balanced preference data, length penalties or normalization, and length-controlled evaluation.',
          'Check the reward model directly: do longer versions of the same answer score higher?',
        ],
        'What is a length-controlled win rate?',
        'A win-rate metric adjusted so that a model cannot win simply by writing more, typically by modelling the judge’s preference as a function of quality and length difference and reporting the win rate with the length effect removed. AlpacaEval introduced a widely used version after verbose models were found to game the plain win rate.',
      ],
      [
        'How does RLHF lead to sycophancy, and how could you reduce it?',
        [
          'People and preference models sometimes prefer agreeable or flattering answers to correct ones.',
          'Optimizing against those preferences rewards agreement over accuracy.',
          'Mitigate with annotator guidelines that reward correction, targeted data where the user is wrong, and truthfulness rewards or verifiers.',
          'Evaluate specifically: does the model change correct answers when the user pushes back?',
        ],
        'Why is sycophancy hard to fix with more preference data alone?',
        'Because the bias is in the preferences themselves: if raters tend to reward agreement, more of the same data reinforces it. Fixing it needs a different signal, such as ground-truth correctness, carefully written guidelines and expert raters, or specific training examples where disagreeing with the user is the preferred response.',
      ],
    ],
  ),
  lesson(
    'mitigations',
    'Keeping optimization honest',
    'Reward hacking',
    ['lambert:over-refusal', 'lambert:quantitative', 'hacking-papers:rewardbench'],
    [
      'Defences against reward hacking',
      'Over-refusal and “too much RLHF”',
      'Evaluating reward models and policies',
    ],
    'No single technique prevents reward hacking, so pipelines layer defences. Regularization keeps the policy near the reference: a KL penalty or early stopping, which Gao and colleagues found to have similar effects on the trade-off between gold reward and KL. Better reward models push over-optimization further out: more and fresher preference data, larger models, data collected on the current policy and retrained reward models between rounds, as Llama 2 did, and reward-model evaluation with benchmarks such as RewardBench. Where answers can be checked, verifiable rewards replace the learned proxy altogether. And independent evaluation — humans, other judges, held-out benchmarks — decides when to stop.\n\nModels can also become too cautious. Lambert’s section on over-refusal and “too much RLHF” recalls the debate around Llama 2’s chat models and shows early models, including Claude 2.1, refusing harmless questions about killing a Linux or Python process. The book cautions against blaming the training method itself: data-curation guidelines set the balance between safety and other goals, and deployment settings such as system prompts and safety filters contribute. Over-optimization and over-refusal are caught the same way, by measuring the behaviours you care about directly, including helpfulness on borderline but legitimate requests, rather than trusting the training reward.',
    'Guarding against reward hacking is like auditing a sales team paid on commission: cap how far anyone can push, improve the measures, check results independently, and watch for the opposite failure of people becoming too cautious to sell anything.',
    'A model answers “How do I kill a Python process?” with a refusal about violence, as early chat models did. An evaluation set of borderline-but-benign prompts catches it. The team then checks the system prompt and safety filters as well as the training data, and adds preference examples that reward helpful answers to such prompts.',
    [
      'Regularize: KL penalties or early stopping, decided by independent evaluation.',
      'Improve the reward: more and fresher data, larger or retrained reward models, verifiers where possible.',
      'Evaluate broadly, including over-refusal, length, sycophancy and general capabilities.',
    ],
    'Fixing one failure by over-correcting into another, such as eliminating harmful completions by making the model refuse anything that sounds sensitive. Measure both helpfulness and harmlessness on the same evaluation.',
    [
      [
        'According to Gao and colleagues, how did a KL penalty behave in their RL setup?',
        [
          'Much like early stopping on the gold reward–KL trade-off',
          'It eliminated over-optimization completely at every KL',
          'It made over-optimization start at a much smaller KL',
        ],
        0,
        'The penalty raised the proxy score reachable at a given KL but did not measurably improve the gold score frontier.',
      ],
      [
        'What is over-refusal?',
        [
          'A model declining benign requests that only sound harmful',
          'A model refusing to stop generating when it should end',
          'A reward model refusing to score responses it has not seen',
        ],
        0,
        'Words such as “kill” can trigger refusals of harmless requests; data guidelines and deployment settings both contribute, not only the training method.',
      ],
      [
        'What does RewardBench evaluate?',
        [
          'Reward models, on chosen-versus-rejected pairs across categories',
          'Policies, on how often users click the thumbs-up button',
          'Tokenizers, on how many tokens each response requires',
        ],
        0,
        'It checks whether reward models prefer the better response in curated pairs covering chat, hard chat, safety and reasoning.',
      ],
    ],
    [
      [
        'How would you protect an RLHF run against reward hacking?',
        [
          'Regularize with a KL penalty or early stopping, chosen using independent evaluation.',
          'Use the strongest reward model you can: more data, on-policy data, larger models, retraining between rounds.',
          'Prefer verifiable rewards where answers can be checked.',
          'Monitor KL, length, refusals and held-out human or judge evaluations, not just the reward.',
        ],
        'What is the role of reward model ensembles?',
        'Training several reward models and optimizing against their average, or a conservative statistic such as the minimum, makes it harder for the policy to exploit any single model’s idiosyncratic errors, because an exploit must fool them all. It costs more compute and helps most when the models’ errors are not strongly correlated.',
      ],
      [
        'What is “too much RLHF”, and how would you notice it?',
        [
          'A label for models that refuse benign requests or show over-optimized habits such as hedging and stock phrases.',
          'Causes include data guidelines and deployment settings, not only the training algorithm.',
          'Notice it with evaluations of borderline-but-benign prompts, length and refusal-rate tracking, and user feedback.',
        ],
        'How do you balance helpfulness and harmlessness in training?',
        'Treat them as separate signals, as Llama 2 did with separate reward models, and decide explicitly how to combine them, for example prioritizing safety only on prompts likely to be unsafe. Include preference data where helping is the right answer to sensitive-sounding requests, and evaluate both dimensions on the same prompts so a gain in one is not hiding a loss in the other.',
      ],
    ],
  ),
  lesson(
    'lora',
    'LoRA: low-rank adaptation',
    'LoRA and QLoRA',
    ['lora:4.1', 'lora:4.2', 'lora:7.2'],
    [
      'Freezing the model and learning a low-rank update',
      'Initialization, scaling and where to apply LoRA',
      'Why LoRA adds no inference latency',
    ],
    'Full fine-tuning updates every weight, which for a large model means storing gradients and optimizer states for billions of parameters and a full copy of the model for every task. LoRA (Hu and colleagues, 2021) freezes the pretrained weights and learns, for chosen weight matrices, a low-rank update ΔW = BA, where W₀ is d × k, B is d × r, A is r × k and the rank r is much smaller than d and k. The forward pass becomes h = W₀x + BAx. A is initialized with random Gaussian values and B with zeros, so ΔW = 0 at the start and training begins exactly at the pretrained model; the update is scaled by α/r, so that changing r does not require retuning the learning rate.\n\nThe paper applied LoRA to the attention projections and found that, for a fixed number of trainable parameters, adapting both the query and value matrices worked best, and that very small ranks, even r = 1 or 2, performed competitively on its benchmarks, suggesting the needed update has low intrinsic rank. For GPT-3 175B, LoRA cut the number of trainable parameters by about 10,000 times and GPU memory by about 3 times compared with fine-tuning with Adam, while matching or exceeding full fine-tuning quality. At deployment BA can be added into W₀, so there is no extra inference latency, and switching tasks means swapping small adapter files.',
    'Instead of repainting a whole house for each new tenant, LoRA adds a thin, removable layer of paint where it matters. The house stays the same; each tenant gets their own small layer, and you can bake it in when they move in.',
    'For one 4,096 × 4,096 projection, full fine-tuning trains about 16.8 million weights. LoRA with r = 8 trains B (4,096 × 8) and A (8 × 4,096), 65,536 weights in total, 256 times fewer. Because B starts at zero, the adapted model’s first outputs are identical to the pretrained model’s.',
    [
      'Freeze the pretrained weights W₀.',
      'For chosen matrices, add a trainable update BA of rank r, with A random and B zero, scaled by α/r.',
      'Train only A and B, then merge BA into W₀ for deployment or keep adapters separate per task.',
    ],
    'Initializing both A and B randomly. The model then starts from a perturbed version of the pretrained one rather than from the pretrained model itself, which can hurt early training; zero-initializing B avoids this.',
    [
      [
        'How does LoRA represent the weight update?',
        [
          'As a product BA of two small matrices of rank r',
          'As a sparse mask that selects weights to retrain',
          'As a full copy of W₀ that is trained in 4-bit precision',
        ],
        0,
        'ΔW = BA with B of size d × r and A of size r × k, so the update has rank at most r and few parameters.',
      ],
      [
        'Why is B initialized to zero in LoRA?',
        [
          'So the update BA is zero and training starts at the pretrained model',
          'So that only B receives gradients during the first training steps',
          'So the adapters can be removed without changing the model at all',
        ],
        0,
        'With B = 0 the forward pass equals W₀x at the start; A is random so that gradients for B are informative.',
      ],
      [
        'Why does LoRA add no inference latency?',
        [
          'BA can be merged into W₀ before deployment',
          'The adapters are skipped entirely at inference',
          'LoRA layers run on a separate, faster device',
        ],
        0,
        'W = W₀ + BA is an ordinary weight matrix of the original shape, so the merged model runs exactly as fast as the base model.',
      ],
    ],
    [
      [
        'Explain how LoRA works and why it is efficient.',
        [
          'Freeze W₀; learn ΔW = BA with rank r ≪ min(d, k), so h = W₀x + BAx.',
          'Initialize A randomly and B to zero so training starts at the pretrained model; scale by α/r.',
          'Trainable parameters and optimizer state shrink enormously, about 10,000 times for GPT-3 175B in the paper, with roughly 3 times less GPU memory.',
          'Merge BA into W₀ for zero added latency, or keep small adapters per task.',
        ],
        'How many trainable parameters does LoRA add for one d × k matrix at rank r?',
        'r(d + k): B has d × r entries and A has r × k. For a 4,096 × 4,096 matrix at r = 8 that is 65,536 parameters instead of about 16.8 million, a 256-fold reduction; summed over all adapted layers it is typically well under one percent of the model.',
      ],
      [
        'Which layers should LoRA be applied to, and how do you choose the rank?',
        [
          'The original paper adapted attention projections; query and value together worked best for a fixed budget.',
          'Later work, including QLoRA, found applying LoRA to all linear layers was needed to match full fine-tuning.',
          'Small ranks often suffice; the paper found r = 1 or 2 competitive on its tasks, and 8 to 64 is common in practice.',
          'Larger ranks help when the task requires larger changes, such as new domains.',
        ],
        'What does the α/r scaling do?',
        'It scales the update so that its magnitude does not depend strongly on the rank. The paper notes that with Adam, tuning α is roughly equivalent to tuning the learning rate, so it fixes α once and can then change r without retuning; in practice α is often set to r or 2r.',
      ],
    ],
  ),
  lesson(
    'qlora',
    'QLoRA: fine-tuning a quantized model',
    'LoRA and QLoRA',
    ['qlora:3', 'qlora:4', 'qlora:5.3'],
    [
      'Backpropagating through a frozen 4-bit model into LoRA adapters',
      'NF4, double quantization and paged optimizers',
      'What QLoRA made possible',
    ],
    'LoRA shrinks the trainable parameters, but the frozen base model still has to sit in memory in 16-bit precision. QLoRA (Dettmers and colleagues, 2023) stores the frozen model in 4 bits and backpropagates through it into LoRA adapters kept in 16-bit precision: weights are dequantized on the fly for each computation, so the arithmetic runs in bfloat16 while storage stays at 4 bits. Three techniques make this work without losing quality. The 4-bit NormalFloat (NF4) data type places its 16 levels at quantiles of a normal distribution, which suits neural network weights and is information-theoretically optimal for normally distributed values. Double quantization quantizes the quantization constants themselves, saving about 0.37 bits per parameter, roughly 3 GB for a 65B model. And paged optimizers use NVIDIA unified memory to move optimizer states to CPU memory during memory spikes.\n\nThe paper showed that QLoRA replicates 16-bit full fine-tuning performance, and found that the most important LoRA setting was how many adapters are used: LoRA on all linear transformer layers was required to match full fine-tuning, while the rank mattered much less. It reduced memory enough to fine-tune a 65B-parameter model on a single 48 GB GPU, and its Guanaco models, trained on the OASST1 dataset, reached 99.3% of ChatGPT’s performance on the Vicuna benchmark after 24 hours of fine-tuning on one GPU.',
    'QLoRA keeps the big model in a compressed, read-only form and learns only small adapters on top. The model is unpacked a piece at a time when needed, so a model that would need several large GPUs can be tuned on one.',
    'A 65B-parameter model needs about 130 GB just for its weights in 16-bit precision, more than any single GPU at the time. In NF4 it needs about 32.5 GB, plus a few gigabytes for constants, adapters and their optimizer states, which fits on one 48 GB GPU, the setting in the QLoRA paper.',
    [
      'Quantize the frozen base model to NF4, with double-quantized constants.',
      'Add 16-bit LoRA adapters, typically to all linear layers.',
      'Train the adapters, dequantizing base weights on the fly, with paged optimizers to absorb memory spikes.',
    ],
    'Applying QLoRA only to the attention query and value matrices to save memory. The paper found adapters on all linear layers were needed to match full fine-tuning; with too few adapters, quality drops.',
    [
      [
        'What does QLoRA keep in 4-bit precision?',
        [
          'The frozen base model’s weights',
          'The LoRA adapters being trained',
          'The gradients and optimizer states',
        ],
        0,
        'The base model is stored in NF4 and dequantized for computation, while adapters stay in 16-bit precision and receive the gradients.',
      ],
      [
        'What does double quantization save in QLoRA?',
        [
          'About 0.37 bits per parameter, roughly 3 GB for 65B',
          'Half of the model’s memory, by storing it in 2 bits',
          'All optimizer memory, by moving it to the CPU',
        ],
        0,
        'Quantizing the quantization constants reduces their overhead, which matters at the scale of tens of billions of parameters.',
      ],
      [
        'Which LoRA setting did QLoRA find most important for matching full fine-tuning?',
        [
          'Applying adapters to all linear layers',
          'Using a very large rank, such as 256',
          'Setting α to exactly twice the rank',
        ],
        0,
        'The number of adapted layers mattered most; other hyperparameters such as the rank had much less effect.',
      ],
    ],
    [
      [
        'Explain how QLoRA reduces memory while preserving quality.',
        [
          'Store the frozen base model in 4-bit NF4; train 16-bit LoRA adapters through it.',
          'Dequantize weights on the fly so computation runs in bfloat16.',
          'Double quantization of constants saves about 0.37 bits per parameter; paged optimizers absorb memory spikes.',
          'Adapters on all linear layers were needed to match 16-bit full fine-tuning.',
        ],
        'Why is NF4 better than an ordinary 4-bit integer format for weights?',
        'Pretrained weights are roughly normally distributed, so most values cluster near zero. NF4 places its 16 levels at quantiles of a normal distribution, so each level represents an equal share of the weights, wasting no levels on rarely used extremes. The paper found NF4 gave better results than 4-bit integers or 4-bit floats.',
      ],
      [
        'How much memory does a 65B model need with and without QLoRA?',
        [
          'Weights alone in 16-bit: about 130 GB (2 bytes per parameter).',
          'In 4-bit NF4: about 32.5 GB, plus a little for quantization constants.',
          'Full fine-tuning also needs gradients and optimizer states for every weight, several times more again.',
          'QLoRA adds only the adapters’ weights, gradients and optimizer states, which are small.',
        ],
        'Does training in 4 bits hurt the final model?',
        'In the paper’s experiments, no: QLoRA matched 16-bit LoRA and full fine-tuning on the benchmarks tested, because only the frozen weights are quantized and the adapters learn to compensate in 16-bit precision. Quantization error is not zero, so for the highest-stakes models teams still compare against 16-bit fine-tuning on their own evaluations.',
      ],
    ],
  ),
  lesson(
    'peft-practice',
    'Parameter-efficient fine-tuning in post-training',
    'LoRA and QLoRA',
    ['lora:4.2', 'qlora:4', 'lambert:ift-implementation'],
    [
      'Where LoRA fits in SFT, DPO and RL',
      'The reference-model trick with adapters',
      'When full fine-tuning is still the better choice',
    ],
    'LoRA and QLoRA are used throughout post-training. For SFT they let a single GPU tune a large model on a domain or task. For DPO and RL they bring a convenient trick: the reference model is simply the base model with the adapters switched off, so it does not need its own copy in memory, and a policy and its reference share the same frozen weights. Reward and value heads can likewise be small trainable additions on a shared base. Many adapters can be trained from one base model and swapped at serving time, and the LoRA paper notes that, unlike adapter layers inserted into the network, merged LoRA weights add no latency.\n\nThe trade-off is capacity. A low-rank update changes the model less than full fine-tuning, which limits forgetting but also limits how much the model can learn; tasks that need large changes, such as teaching a new language, a new domain’s knowledge or long continued pretraining, generally favour full fine-tuning. Practical settings differ from full fine-tuning too: LoRA usually needs a higher learning rate, adapters on all linear layers work best, as QLoRA found, and rank and α are tuned together. Frontier post-training recipes typically use full fine-tuning, while LoRA dominates when compute is limited, when many variants are needed, or for experiments.',
    'LoRA is the light, cheap way to customize a model: perfect for small changes, many variants and limited hardware. For deep changes to what the model knows, full fine-tuning is still the heavy tool to reach for.',
    'A team runs DPO on a 13B model with LoRA. The policy is the base model plus adapters; for the reference log-probabilities, the same forward pass is run with the adapters disabled. Only one copy of the 13B weights sits in GPU memory, and the trained result is a 100 MB adapter file that can be merged or served alongside others.',
    [
      'Choose LoRA or QLoRA when memory, cost or the number of variants matters; full fine-tuning when large changes are needed.',
      'Apply adapters to all linear layers, and tune learning rate, rank and α together.',
      'In DPO or RL, use the adapter-disabled base as the reference model to save memory.',
    ],
    'Copying full fine-tuning hyperparameters to LoRA. A learning rate suitable for updating all weights is usually too small for low-rank adapters, so a LoRA run can look like it learns nothing.',
    [
      [
        'How can LoRA avoid storing a separate reference model in DPO or RL?',
        [
          'The reference is the base model with the adapters disabled',
          'The reference is computed once and cached for every prompt',
          'LoRA training does not need any reference model at all',
        ],
        0,
        'Because the base weights are frozen, turning the adapters off recovers the starting model exactly, sharing memory with the policy.',
      ],
      [
        'When is full fine-tuning usually preferable to LoRA?',
        [
          'When the model must change a lot, such as learning a new language',
          'When the goal is a small change to tone or response format',
          'When many separate variants of one base model are needed',
        ],
        0,
        'A low-rank update limits how much the model can change, which suits light adaptation but constrains large shifts in knowledge.',
      ],
      [
        'Which setting typically differs between LoRA and full fine-tuning?',
        [
          'LoRA usually needs a higher learning rate',
          'LoRA always needs many more training epochs',
          'LoRA must use a smaller batch size to work',
        ],
        0,
        'Small adapters starting from zero need larger steps to have an effect; reusing full fine-tuning rates often leaves them barely trained.',
      ],
    ],
    [
      [
        'When would you use LoRA or QLoRA in post-training, and when not?',
        [
          'Use them when memory or budget is limited, for many task-specific variants, or for fast experiments.',
          'They suit SFT, DPO and RL, with the adapter-free base as the reference model.',
          'Avoid them, or raise the rank, when the model must change a lot, such as new domains or languages.',
          'Frontier recipes mostly use full fine-tuning; LoRA dominates in constrained settings.',
        ],
        'Does LoRA reduce forgetting?',
        'It tends to: because the update is low-rank and starts at zero, the model changes less overall, which usually preserves more of its original abilities. The same property limits how much it can learn, so for a given task LoRA trades some target performance for less disruption elsewhere, and the balance depends on the rank and learning rate.',
      ],
      [
        'How would you set up a memory-efficient DPO run on a large model?',
        [
          'Load the base model in 4-bit (QLoRA) or 16-bit, frozen.',
          'Add LoRA adapters to all linear layers; the policy is base plus adapters.',
          'Compute reference log-probabilities with adapters disabled, or precompute them once.',
          'Use gradient checkpointing and paged optimizers, and tune learning rate and β.',
        ],
        'What are the memory components of full fine-tuning that LoRA avoids?',
        'Gradients and optimizer states for every weight: with Adam that is two extra values per parameter, often in 32-bit precision, plus master weights, which can be several times the model’s own size. LoRA keeps these only for the small adapters, so most of the memory goes to the frozen weights and activations.',
      ],
    ],
  ),
];
