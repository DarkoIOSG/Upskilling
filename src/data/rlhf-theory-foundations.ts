import { lessonFactory } from '../lib/theory-types';

const lesson = lessonFactory('rlhf', true);

// Post-training overview, instruction tuning, preference data, the
// Bradley–Terry reward model and its variants, and AI feedback. Mapped to
// Lambert’s RLHF book, InstructGPT, Tülu 3, Constitutional AI, DPO’s
// preliminaries and supporting papers.
export const foundationLessons = [
  lesson(
    'post-training',
    'The post-training pipeline',
    'Instruction tuning',
    [
      'lambert:three-steps',
      'lambert:intuition',
      'lambert:recipe-instructgpt',
      'lambert:recipe-tulu3',
      'lambert:history-lm',
      'instructgpt:3.1',
      'rlhf-papers:christiano',
      'rlhf-papers:stiennon',
    ],
    [
      'The three classic stages: instruction tuning, reward modeling and RL',
      'How InstructGPT and Tülu 3 put the stages together',
      'What post-training changes, and what it does not',
    ],
    'A pretrained language model continues text; post-training turns it into an assistant. Lambert’s book describes RLHF in three steps: train the model to follow instructions on demonstrations (instruction tuning, or supervised fine-tuning), collect human preferences between responses and train a reward model on them, then optimize the model against that reward model with reinforcement learning. The idea goes back to Christiano and colleagues’ 2017 work on RL from human preferences and was carried to language models by OpenAI’s summarization work, where Stiennon and colleagues showed that optimizing a learned preference model beat supervised training on reference summaries.\n\nInstructGPT (Ouyang and colleagues, 2022) made the recipe famous: supervised fine-tuning on labeler demonstrations, a reward model trained on rankings of model outputs, and PPO against that reward model. Human raters preferred outputs from the 1.3B-parameter InstructGPT to those of the 175B GPT-3, despite 100 times fewer parameters. Modern open recipes extend the pipeline. Tülu 3, which Lambert co-led, uses supervised fine-tuning, then length-normalized DPO on preference data, then reinforcement learning with verifiable rewards for skills such as maths and instruction following. Lambert calls this the elicitation interpretation: post-training extracts potential by amplifying valuable behaviours already present in the base model, much as a Formula 1 team gains far more from a season of refining a car than from its new chassis.',
    'Pretraining builds a well-read model; post-training teaches it the job. First show it good answers, then teach it which of its own answers people prefer, then let it practise against that judgement.',
    'InstructGPT’s pipeline in three lines: about 13,000 prompts with labeler-written answers for supervised fine-tuning; rankings of four to nine model outputs per prompt for a 6B reward model; then PPO on prompts from the API, with a KL penalty keeping the policy near the supervised model. The result was preferred to a model more than 100 times larger.',
    [
      'Instruction-tune on demonstrations so the model answers in the assistant format.',
      'Collect preference comparisons and train a reward model, or use them directly with DPO.',
      'Optimize against the reward with RL or rejection sampling, keeping close to the starting model.',
    ],
    'Treating post-training as a way to add knowledge. It mainly shapes style, format and behaviour on top of what pretraining learned; facts the base model lacks are hard to add this way.',
    [
      [
        'What are the three classic stages of RLHF?',
        [
          'Instruction tuning, reward modeling and RL against the reward',
          'Pretraining, distillation and quantization of the final model',
          'Tokenization, pretraining and instruction tuning on chat data',
        ],
        0,
        'Demonstrations teach the format, preferences train a reward model, and RL optimizes the policy against it.',
      ],
      [
        'What did InstructGPT’s human evaluations show?',
        [
          'Raters preferred the 1.3B InstructGPT to the 175B GPT-3',
          'Raters could not tell InstructGPT and GPT-3 apart at all',
          'Only the 175B InstructGPT beat the original GPT-3',
        ],
        0,
        'Despite 100 times fewer parameters, the aligned 1.3B model’s outputs were preferred on the API prompt distribution.',
      ],
      [
        'Which three stages does the Tülu 3 recipe use?',
        [
          'SFT, length-normalized DPO, then RL with verifiable rewards',
          'SFT, PPO with a learned reward model, then rejection sampling',
          'Continued pretraining, SFT, then Constitutional AI feedback',
        ],
        0,
        'Tülu 3 replaced PPO against a reward model with DPO for preferences, and added RLVR for skills whose answers can be checked.',
      ],
    ],
    [
      [
        'Walk me through a modern LLM post-training pipeline.',
        [
          'Supervised fine-tuning on instruction and conversation data in a chat template.',
          'Preference optimization: a reward model plus RL (PPO, GRPO), or a direct method such as DPO.',
          'RL with verifiable rewards for maths, code and instruction constraints, as in Tülu 3.',
          'Regularize toward the starting model and evaluate on held-out and decontaminated benchmarks throughout.',
        ],
        'Why not stop after supervised fine-tuning?',
        'SFT only imitates the demonstrations, so the model can never become better than its data and learns nothing from its own mistakes. Preference learning and RL train on the model’s own outputs, rewarding the better ones, which improves helpfulness and quality beyond the demonstrations. InstructGPT found the RLHF models preferred to SFT models of the same size.',
      ],
      [
        'What does post-training change in a model, and what does it leave alone?',
        [
          'It changes behaviour: format, style, tone, refusal policy and how well instructions are followed.',
          'It elicits capabilities the base model already has, such as step-by-step reasoning.',
          'It adds little new factual knowledge; most knowledge comes from pretraining.',
          'It can cost some raw capability, the “alignment tax”, which recipes try to minimize.',
        ],
        'What evidence supports the idea that alignment is mostly superficial?',
        'LIMA fine-tuned a 65B LLaMA on only 1,000 carefully chosen examples, with no RLHF, and its answers were judged equivalent to or better than GPT-4’s in 43% of cases. The authors concluded that almost all knowledge is learned in pretraining and that limited instruction data is enough to teach the format, although RL clearly adds more on top for harder skills.',
      ],
    ],
  ),
  lesson(
    'instruction-tuning',
    'Instruction tuning',
    'Instruction tuning',
    [
      'lambert:chat-templates',
      'lambert:ift-implementation',
      'instructgpt:3.5',
      'tulu3:4',
      'rlhf-papers:flan',
    ],
    [
      'The objective: next-token loss on curated responses',
      'Chat templates and loss masking',
      'Practical settings for supervised fine-tuning',
    ],
    'Instruction tuning, or supervised fine-tuning (SFT), trains the pretrained model on examples of prompts paired with good responses, using the ordinary next-token cross-entropy. Two things distinguish it from pretraining. The data are formatted with a chat template, so the model learns the roles and turn boundaries it will see in deployment. And the loss is usually masked so that only the response tokens count: the model learns to produce answers, not to predict users’ prompts. Lambert’s book covers both the templates and these implementation details. FLAN showed early that fine-tuning on many tasks phrased as natural-language instructions improves zero-shot performance on unseen kinds of tasks.\n\nSFT is the first and most important stage of every post-training recipe. InstructGPT fine-tuned GPT-3 on labeler demonstrations; Tülu 3 assembled a large mixture of public and synthetic instruction data covering general chat, maths, coding, safety and precise instruction following, and studied how each part of the mixture affected each skill. Compared with pretraining, SFT uses far less data, a much smaller learning rate and only a few epochs, because the goal is to adjust behaviour without overwriting knowledge. The resulting model is also the starting point, and usually the reference, for every later stage of preference learning.',
    'Instruction tuning is showing the model thousands of examples of “when asked this, answer like that”, in exactly the chat format it will be used in, and grading it only on the answers.',
    'A training example has a system message, a user turn asking for a haiku about autumn, and an assistant turn with the haiku, all wrapped in the model’s chat template. The loss mask covers the system and user tokens, so the gradient comes only from predicting the haiku and the end-of-turn token.',
    [
      'Format prompts and responses with the chat template used at inference.',
      'Mask the loss on everything except the assistant’s tokens.',
      'Fine-tune for a few epochs with a small learning rate, and evaluate each skill in the mixture.',
    ],
    'Training on the full sequence without masking the prompt. The model spends capacity learning to predict user messages, and short responses get diluted by long prompts.',
    [
      [
        'Which tokens usually contribute to the loss in instruction tuning?',
        [
          'Only the assistant response tokens',
          'Only the user and system prompt tokens',
          'Every token, weighted equally throughout',
        ],
        0,
        'Masking the prompt means the model is trained to produce answers, not to imitate the users who write the prompts.',
      ],
      [
        'Why must SFT data use the same chat template as inference?',
        [
          'The model learns roles and turn boundaries from the exact format',
          'Chat templates compress the data so training runs faster',
          'Without a template the tokenizer cannot encode the text',
        ],
        0,
        'At inference the model will see the template’s special tokens; training in the same format is what teaches it to respond after the assistant header and to stop.',
      ],
      [
        'How does SFT usually differ from pretraining in its settings?',
        [
          'Much less data, a smaller learning rate and only a few epochs',
          'More data, a larger learning rate and many more epochs',
          'The same data and settings, but with a different loss',
        ],
        0,
        'The aim is to shift behaviour, not to relearn the language, so SFT is short and gentle to avoid overwriting pretrained knowledge.',
      ],
    ],
    [
      [
        'What is instruction tuning, and how is it implemented?',
        [
          'Supervised fine-tuning on prompt–response pairs with the standard next-token loss.',
          'Data rendered with the model’s chat template, including system, user and assistant roles.',
          'The loss masked to the assistant tokens, often with sequence packing for efficiency.',
          'Small learning rate, few epochs, and a mixture of skills evaluated separately.',
        ],
        'What makes instruction data good?',
        'Quality and coverage matter more than quantity: correct, well-formatted responses in the style you want, covering the skills and kinds of request users will make, with hard examples included. Lambert’s best practices stress that completions are what the model actually learns from, that the best prompts resemble the downstream tasks, and that large synthetic datasets now work best on most tasks. Tülu 3 found targeted prompts influential for core skills, while real user queries mattered for general chat.',
      ],
      [
        'Why does instruction tuning on many tasks help on tasks the model never saw?',
        [
          'The model learns the general skill of reading an instruction and doing what it asks.',
          'Phrasing tasks in natural language lets knowledge from pretraining be applied on demand.',
          'FLAN showed that tuning on many instruction-formatted tasks improved zero-shot performance on unseen task types.',
        ],
        'Can instruction tuning hurt the model?',
        'Yes. Narrow or low-quality data can make the model worse at things outside the mixture, a form of catastrophic forgetting, and training too long can make it repetitive or overconfident. Recipes counter this with diverse mixtures, few epochs, small learning rates and evaluations that cover general ability as well as the targeted skills.',
      ],
    ],
  ),
  lesson(
    'sft-data',
    'Where instruction data comes from',
    'Instruction tuning',
    [
      'lambert:ift-practices',
      'lambert:distillation',
      'lambert:what-rlhf-does',
      'rlhf-papers:lima',
      'rlhf-papers:self-instruct',
    ],
    [
      'Human-written, model-generated and distilled data',
      'How much data is enough, and for what',
      'The risks of synthetic data',
    ],
    'Instruction data can be written by people, collected from users, or generated by models. InstructGPT relied on paid labelers writing demonstrations. Self-Instruct (Wang and colleagues, 2022) showed that a model could bootstrap its own: starting from a small seed set of tasks, it generated new instructions and responses, filtered out low-quality or duplicate ones, and fine-tuned on the result. Distillation, using a stronger model’s outputs to train a weaker one, now plays two roles that Lambert’s chapter on synthetic data describes: a data engine for completions, preferences and verification across post-training, and a way to transfer specific skills such as maths or coding.\n\nHow much data is needed depends on the goal. LIMA (Zhou and colleagues, 2023) fine-tuned a 65B LLaMA on only 1,000 carefully curated prompts and responses, with no RLHF, and in a human study its answers were equivalent to or preferred over GPT-4’s in 43% of cases; the authors argued that almost all knowledge comes from pretraining and alignment mainly teaches the format. Lambert limits that result to narrow domains such as chat: for broader skills, large synthetic datasets work best, and around a million prompts can support excellent post-training, with returns that diminish beyond that. Synthetic data brings its own risks: it can import the teacher’s errors, style and refusals, its diversity can collapse, and it can leak benchmark questions into training, which is why open recipes such as Tülu 3 decontaminate their data against evaluation sets.',
    'You can teach a model the assistant’s job from expensive human examples, from examples a strong model writes, or, for chat style alone, from a small, carefully chosen set. Whatever the source, the model copies the answers it sees, so their quality matters most.',
    'A team wants a coding assistant. Instead of paying engineers to write 50,000 answers, they prompt a strong model to answer 50,000 real coding questions, run the code to keep only answers that pass tests, and deduplicate. A few thousand expert-written examples are kept for the hardest cases and to set the style.',
    [
      'Decide on sources: human demonstrations, user prompts, model-generated or distilled responses.',
      'Filter hard for quality, correctness, diversity and duplicates.',
      'Decontaminate against evaluation sets, and check that the style matches what you want.',
    ],
    'Assuming more synthetic data is always better. Unfiltered model outputs repeat the teacher’s mistakes and habits, and unnoticed overlap with benchmarks makes evaluations look better than the model is.',
    [
      [
        'What did LIMA show about instruction data?',
        [
          '1,000 curated examples were enough for a strong assistant',
          'Only millions of examples could teach the assistant format',
          'Instruction tuning without RLHF always produced weak models',
        ],
        0,
        'With careful curation and no RL, LIMA’s responses were equivalent to or preferred over GPT-4’s in 43% of comparisons.',
      ],
      [
        'What is the idea behind Self-Instruct?',
        [
          'A model generates new instructions and answers from a small seed set',
          'Users write instructions, and the model learns from their edits',
          'A reward model writes instructions to maximize its own score',
        ],
        0,
        'Starting from seed tasks, the model expands its own instruction dataset, which is filtered before fine-tuning.',
      ],
      [
        'Why do open recipes decontaminate their training data?',
        [
          'Benchmark questions in training make evaluations look better than they are',
          'Duplicate examples make the chat template invalid for the tokenizer',
          'Benchmarks are written in a style the model should never learn',
        ],
        0,
        'If evaluation items leak into training data, scores measure memorization rather than skill, which is a particular risk with large synthetic datasets.',
      ],
    ],
    [
      [
        'How would you build an instruction-tuning dataset for a new domain?',
        [
          'Collect real prompts that represent what users will ask, including hard and edge cases.',
          'Write or generate responses, using a strong model with filtering, verification or human review.',
          'Deduplicate, balance the skills in the mixture and decontaminate against evaluations.',
          'Run small ablations to see which subsets actually improve the target skills.',
        ],
        'What is distillation in this context, and what are its limits?',
        'Training a smaller or weaker model on outputs generated by a stronger one, so the student imitates the teacher’s answers. It transfers a lot of capability cheaply, but the student inherits the teacher’s errors and blind spots, cannot easily surpass it, and the terms of use of some proprietary models forbid training competitors on their outputs.',
      ],
      [
        'What does the “superficial alignment” hypothesis claim, and what is the counterargument?',
        [
          'Claim: a model’s knowledge and abilities come from pretraining; alignment mostly teaches format and style.',
          'Evidence: LIMA’s strong results from only 1,000 curated examples.',
          'Counterargument: RL and preference tuning add real gains on hard skills such as reasoning, beyond style.',
        ],
        'How would you test whether post-training added a capability or just elicited it?',
        'Compare the base model under good prompting, such as few-shot examples, with the post-trained model on the same tasks, and measure pass@k with many samples. If the base model already solves the task when sampled enough times or prompted well, post-training mostly made the behaviour reliable; if it never solves it, the capability is new. Studies of RL for reasoning use exactly this comparison.',
      ],
    ],
  ),
  lesson(
    'preference-data',
    'Preference data',
    'Reward models',
    [
      'lambert:collecting',
      'lambert:rankings-ratings',
      'lambert:data-bias',
      'lambert:preference-correctness',
      'rlhf-papers:hh',
    ],
    [
      'Why preferences instead of demonstrations or scores',
      'Pairwise comparisons, rankings and ratings',
      'Biases in collecting human preferences',
    ],
    'For many prompts there is no single correct answer, only better and worse ones, and Lambert notes that it is far easier, for people and for AI judges, to tell a good answer from a bad one than to write a good answer. The book’s chapter on the nature of preferences illustrates the point with two short poems about a goldfish, where no check could say which is correct. Preference data are therefore usually collected as pairwise comparisons — a prompt, two responses, and which one the annotator preferred, often with a strength such as “much better” or “slightly better” on a Likert-style scale. Anthropic’s helpful and harmless dataset (Bai and colleagues, 2022) and InstructGPT’s rankings of four to nine responses per prompt are classic examples; a ranking of K responses yields K(K − 1)/2 pairs.\n\nThe data carry the biases of whoever produced them. Lambert’s list includes prefix bias, where the beginning of a completion drives the preference; sycophancy, over-agreeing with the user; verbosity; and formatting habits, and the book notes that the last two are easier to detect and mitigate. More generally, guidelines, interfaces and the choice of annotators shape whose preferences the model learns. Data can also be collected on-policy, comparing the current model’s own outputs, which tends to matter for later stages, or come from fixed public datasets and AI judges.',
    'Asking people to grade an essay out of ten gives noisy numbers. Asking which of two essays is better gives a cleaner signal, and many such choices, pooled together, reveal what people actually value.',
    'For the prompt “Explain inflation to a 10-year-old”, an annotator sees two answers and marks the shorter, concrete one as slightly better. A ranking of four answers, A > C > B > D, gives six pairs for training: A over C, A over B, A over D, C over B, C over D and B over D.',
    [
      'Sample two or more responses per prompt, ideally from the current model.',
      'Ask annotators which is better, with a strength if useful, under clear guidelines.',
      'Audit the data for length, style and annotator biases before training on it.',
    ],
    'Treating preference labels as ground truth. They reflect the annotators, their instructions and their biases, including a preference for longer answers, and a model optimized on them will learn those biases too.',
    [
      [
        'Why is preference data usually collected as pairwise comparisons?',
        [
          'Judging which of two answers is better is easier and more consistent',
          'Pairwise data needs no prompts, only pairs of finished responses',
          'Comparisons are the only format that a tokenizer can process',
        ],
        0,
        'Absolute scores vary a lot between annotators; relative judgements are more reliable, and the Bradley–Terry model turns them into rewards.',
      ],
      [
        'A ranking of 4 responses to one prompt yields how many pairwise comparisons?',
        ['6', '4', '12'],
        0,
        'K(K − 1)/2 = 4 × 3 / 2 = 6 pairs, which is why InstructGPT collected rankings of four to nine responses.',
      ],
      [
        'Which bias is a well-known problem in human preference data?',
        [
          'Annotators tend to prefer longer, more verbose responses',
          'Annotators always choose the first response they are shown',
          'Annotators cannot compare responses on different topics',
        ],
        0,
        'Verbosity can win comparisons even when it does not make an answer better, and reward models learn that correlation.',
      ],
    ],
    [
      [
        'How would you design a preference data collection for an assistant?',
        [
          'Choose prompts that represent real usage and the skills you care about.',
          'Sample responses from the current model, ideally several, and present pairs in random order.',
          'Write clear guidelines, ask for a preference and a strength, and measure agreement between annotators.',
          'Track biases such as length and position, and audit who the annotators are.',
        ],
        'Why does it matter whether preference data is on-policy?',
        'A reward model or DPO run learns most about the kind of responses it sees. Comparisons between the current model’s own outputs cover exactly the distribution being improved, while data from other models may teach distinctions that never arise for yours. Iterative recipes such as Llama 2’s collected new preferences on each new model version for this reason.',
      ],
      [
        'What biases can enter preference data, and how would you reduce them?',
        [
          'Verbosity and formatting habits can win comparisons regardless of correctness.',
          'Agreement with the annotator’s own views leads to sycophancy.',
          'Position bias, fatigue and differing expertise add noise and systematic error.',
          'Mitigate with guidelines, randomized order, quality checks, length-controlled comparisons and diverse annotators.',
        ],
        'Whose preferences does the model end up learning?',
        'Those of the people who labelled the data, as filtered by the guidelines and the company’s policies. InstructGPT’s authors stressed that their model was aligned to a specific group of contractors and researchers, not to people in general, which is a real limitation when the model serves a diverse population.',
      ],
    ],
  ),
  lesson(
    'bradley-terry',
    'The Bradley–Terry model and reward modeling',
    'Reward models',
    ['lambert:bradley-terry', 'rlhf-papers:bradley-terry', 'dpo:3', 'rlhf-papers:christiano'],
    [
      'The Bradley–Terry probability of one item beating another',
      'Turning pairwise preferences into a reward model loss',
      'Why rewards are only defined up to a constant',
    ],
    'Bradley and Terry (1952) modelled paired comparisons by giving each item a positive strength p, so that the probability that item i is preferred to item j is p_i/(p_i + p_j). Writing p = exp(r) turns this into a logistic function of the difference: P(i ≻ j) = σ(r_i − r_j), where σ is the sigmoid. Elo ratings in chess use the same idea. In RLHF the items are responses y to a prompt x, and the reward model r_θ(x, y) plays the role of the strength. Training maximizes the likelihood of the observed preferences, which gives the standard loss L = −log σ(r_θ(x, y_c) − r_θ(x, y_r)) for a chosen response y_c and a rejected response y_r.\n\nOnly differences between rewards enter the model, so adding any constant to all rewards for a prompt changes nothing: the reward model’s outputs are relative, not absolute, and their scale is set only by how confidently the data separate responses. Lambert’s chapter derives this loss and shows that the two common ways of writing it are mathematically equivalent; in effect it is binary classification of which response won, applied to a difference of scores. The same Bradley–Terry assumption appears in DPO’s preliminaries, and Christiano and colleagues used it to learn rewards from human comparisons of agent behaviour in 2017. Its main limitation is that it assumes preferences come from a single scalar score, so it cannot express intransitive or context-dependent preferences.',
    'Give every answer a hidden score. The bigger the gap between two answers’ scores, the more likely people are to prefer the higher one. Learn the scores that best explain the choices people made.',
    'A reward model scores the chosen response 2.0 and the rejected one 0.5. The Bradley–Terry probability that the chosen one wins is σ(1.5) ≈ 0.82, and the loss for this pair is −ln 0.82 ≈ 0.20. If it had scored them the other way round, the probability would be about 0.18 and the loss about 1.70.',
    [
      'Model each response’s quality as a scalar reward r(x, y).',
      'Set P(chosen ≻ rejected) = σ(r_chosen − r_rejected).',
      'Minimize −log σ(r_chosen − r_rejected) over the preference dataset.',
    ],
    'Comparing raw reward values across prompts or across reward models as if they were absolute. The Bradley–Terry loss fixes only differences within a prompt, so a score of 3 has no meaning on its own.',
    [
      [
        'Under the Bradley–Terry model, what is the probability that response i beats response j?',
        [
          'σ(r_i − r_j), the sigmoid of the reward difference',
          'r_i/(r_i + r_j), the ratio of the raw rewards',
          'σ(r_i)·σ(r_j), the product of two sigmoids',
        ],
        0,
        'With strengths p = exp(r), p_i/(p_i + p_j) equals σ(r_i − r_j), so only the difference matters.',
      ],
      [
        'A reward model scores the chosen response 2.0 and the rejected one 0.5. Roughly what is the loss for this pair?',
        ['0.20', '0.82', '1.50'],
        0,
        'σ(1.5) ≈ 0.82, and −ln 0.82 ≈ 0.20. The loss falls as the chosen response’s margin grows.',
      ],
      [
        'What happens if a constant is added to every reward for a prompt?',
        [
          'Nothing changes, since only reward differences matter',
          'Every preference probability rises toward one',
          'The loss doubles for each pair in the dataset',
        ],
        0,
        'σ((r_i + c) − (r_j + c)) = σ(r_i − r_j), so rewards are identifiable only up to a per-prompt constant.',
      ],
    ],
    [
      [
        'Explain the Bradley–Terry model and how a reward model is trained with it.',
        [
          'Each response gets a latent score; P(i ≻ j) = σ(r_i − r_j).',
          'The reward model outputs a scalar r_θ(x, y) for a prompt and response.',
          'Training minimizes −log σ(r_θ(x, y_c) − r_θ(x, y_r)) over preference pairs: maximum likelihood of the choices.',
          'It is effectively binary classification of which response won, using score differences.',
        ],
        'What are the limitations of the Bradley–Terry assumption?',
        'It assumes a single scalar quality per response, so it cannot represent intransitive preferences (A over B, B over C, C over A), disagreement between annotators with different values, or preferences that depend on context beyond the prompt. It also treats near-ties and clear wins alike unless a margin is added. IPO’s authors point out that with deterministic preferences it implies infinite reward gaps, which causes overfitting.',
      ],
      [
        'Why are reward model scores hard to interpret on their own?',
        [
          'Bradley–Terry fixes only differences, so the absolute level is arbitrary for each prompt.',
          'The scale depends on how separable the training data were, not on a meaningful unit.',
          'Scores from different reward models, or for different prompts, are not comparable.',
        ],
        'How do RL pipelines deal with that?',
        'They normalize: rewards are often centred and scaled using statistics from a batch or from a reference set of responses, or advantages are computed relative to other samples for the same prompt, as in RLOO and GRPO, which removes the per-prompt offset entirely. Monitoring the reward’s change relative to the start of training is more meaningful than its absolute value.',
      ],
    ],
  ),
  lesson(
    'rm-training',
    'Training reward models in practice',
    'Reward models',
    [
      'lambert:rm-architecture',
      'lambert:rm-variants',
      'rlhf-papers:llama2',
      'hacking-papers:rewardbench',
    ],
    [
      'The standard reward model architecture',
      'Margins and multiple comparisons per prompt',
      'Evaluating reward models',
    ],
    'The default reward model, as Lambert describes it, is a language model with a small linear head that outputs one scalar for a prompt and response, often read from the end-of-sequence token’s hidden state. InstructGPT started from its SFT model with the final unembedding layer removed. InstructGPT used 6B reward models, finding 175B ones unstable to train. Lambert notes that the most common practice is to train for only one epoch, to avoid overfitting; InstructGPT also found that shuffling all K(K − 1)/2 comparisons from a ranking into the dataset made the model overfit within a single epoch, so it kept each prompt’s comparisons together as one batch element.\n\nLambert covers several refinements. Llama 2 added a margin to the loss, −log σ(r_c − r_r − m(r)), with a larger margin when annotators said one response was much better, and trained separate reward models for helpfulness and safety. K-wise losses based on Plackett–Luce models use full rankings rather than pairs. Evaluating a reward model is its own problem: its accuracy on held-out preference pairs is the basic measure, and RewardBench (Lambert and colleagues, 2024) tests reward models on chosen-versus-rejected pairs across chat, hard chat, safety and reasoning. High accuracy on such benchmarks does not guarantee that a policy trained against the reward model will be good, because RL searches out exactly the inputs the reward model gets wrong.',
    'A reward model is a language model with its vocabulary output replaced by a single judge’s score. It is trained briefly on many “this beat that” examples, and checked on comparisons it has not seen.',
    'A team trains a reward model from their 8B SFT model: a linear head on the last token’s hidden state, one epoch over 200,000 preference pairs. On 10,000 held-out pairs it agrees with the human choice 72% of the time, roughly in line with how often two annotators agree with each other, which is about as good as it can get on that data.',
    [
      'Initialize from the SFT model and replace the output head with a scalar head.',
      'Train for about one epoch on preference pairs, adding margins or keeping each prompt’s comparisons together.',
      'Measure held-out accuracy and benchmark results, and test it against the policy’s own outputs.',
    ],
    'Trusting a reward model because of high held-out accuracy. A policy optimized against it will find the responses it scores wrongly, so the real test is how it holds up under optimization, not on a fixed dataset.',
    [
      [
        'What does the standard reward model architecture output?',
        [
          'A single scalar from a linear head on the final token',
          'A probability for every token in the vocabulary',
          'A ranking of all responses in the batch at once',
        ],
        0,
        'The language model’s next-token head is replaced by a linear layer that maps the final hidden state to one reward value.',
      ],
      [
        'Why did Llama 2 add a margin to the reward model loss?',
        [
          'To separate scores more when one response was clearly better',
          'To keep every reward between zero and one during training',
          'To stop the model from ever seeing the same prompt twice',
        ],
        0,
        'The margin m(r) grows with the annotators’ stated strength of preference, so clear wins get larger score gaps than near-ties.',
      ],
      [
        'Why is high accuracy on held-out pairs not enough to trust a reward model?',
        [
          'RL actively searches for responses the reward model misjudges',
          'Held-out pairs are always easier than the training pairs',
          'Accuracy cannot be measured for scalar reward outputs',
        ],
        0,
        'Under optimization the policy moves to unusual responses where the reward model was never tested, which is where over-optimization begins.',
      ],
    ],
    [
      [
        'How is a reward model built and trained for RLHF?',
        [
          'Start from the SFT model, replace the language-model head with a scalar head on the last token.',
          'Train with the Bradley–Terry loss on preference pairs, typically for about one epoch to avoid overfitting.',
          'Variants: margins for preference strength, K-wise ranking losses, separate models for helpfulness and safety.',
          'Evaluate with held-out accuracy and benchmarks such as RewardBench.',
        ],
        'Why train reward models for so few epochs?',
        'They overfit fast: the dataset is small relative to the model, comparisons for the same prompt are highly correlated, and an overfit reward model is overconfident on exactly the responses the policy will exploit. InstructGPT saw overfitting within one epoch when comparisons were shuffled, and handled it by treating each prompt’s comparisons as one batch element.',
      ],
      [
        'How would you evaluate a reward model before using it for RL?',
        [
          'Accuracy on held-out preference pairs, compared with agreement between annotators.',
          'Benchmarks such as RewardBench across chat, safety and reasoning categories.',
          'Checks for known biases, such as whether longer responses score higher regardless of quality.',
          'A small RL or best-of-n run, comparing reward gains with human or stronger-judge evaluations.',
        ],
        'Why use separate reward models for helpfulness and safety?',
        'The two goals conflict: the most helpful response to a harmful request is often the least safe. A single model has to trade them off implicitly and can learn to reward refusals or compliance indiscriminately. Llama 2 trained one of each and combined them, using the safety score for prompts likely to be unsafe, which gave more control over the trade-off.',
      ],
    ],
  ),
  lesson(
    'rm-types',
    'Outcome, process and generative reward models',
    'Reward models',
    ['lambert:orm', 'lambert:prm', 'lambert:generative-rm', 'alignment-papers:prm'],
    [
      'Outcome reward models for final answers',
      'Process reward models that score each step',
      'LLM-as-a-judge as a generative reward model',
    ],
    'Not every reward model is a Bradley–Terry preference model. Lambert distinguishes several kinds. An outcome reward model (ORM) is trained to predict whether a complete response is correct, for example with a per-token classification loss on whether the final answer matched, and is used for tasks with right answers such as maths. A process reward model (PRM) scores each intermediate step of a solution. Lightman and colleagues (2023) labelled the steps of model-written maths solutions by hand and found that process supervision produced a more reliable verifier than outcome supervision on the MATH benchmark. A value function in RL, by contrast, predicts the expected future reward from a partial response under the current policy.\n\nGenerative reward models, better known as LLM-as-a-judge, prompt a capable language model to compare or grade responses, optionally explaining its reasoning first. They need no special training, can follow detailed rubrics and are widely used for evaluation and for AI feedback, but they inherit the judge’s biases, such as favouring longer answers, its own style or the first option shown, and they are expensive to run at the scale RL needs. In practice many pipelines mix them: Bradley–Terry models for general preference, verifiers or ORMs for checkable tasks, and judges for evaluation and data filtering.',
    'A preference model says which answer people like more. An outcome model says whether the final answer is right. A process model checks each step of the working. A judge model reads the answers and gives an opinion, like an examiner.',
    'For a three-step maths solution whose final answer is correct but whose second step contains an error that happens to cancel out, an ORM gives a high score. A PRM flags the second step as wrong, which is what you want if the model is being trained to reason correctly rather than to land on right answers by luck.',
    [
      'Choose the signal: preferences, final-answer correctness, per-step correctness or a judge’s rubric.',
      'Train the matching model, or prompt a strong judge, and validate it against labels.',
      'Use verifiers where answers can be checked, and judges carefully where they cannot.',
    ],
    'Using an LLM judge as if it were unbiased. Judges favour verbose answers, their own family’s style and the position they read first, so comparisons should be order-swapped and length-controlled.',
    [
      [
        'What does a process reward model score?',
        [
          'Each intermediate step of a solution',
          'Only the final answer of a solution',
          'How long the solution took to generate',
        ],
        0,
        'PRMs judge every step, which helps catch reasoning that reaches the right answer for the wrong reasons.',
      ],
      [
        'What did Lightman and colleagues find about process supervision?',
        [
          'It produced a more reliable verifier than outcome supervision on MATH',
          'It was no better than outcome supervision on any benchmark',
          'It removed the need for any human-labelled data at all',
        ],
        0,
        'With step-level human labels, the process-supervised model selected correct solutions more reliably than an outcome-supervised one.',
      ],
      [
        'Which is a known weakness of LLM-as-a-judge reward models?',
        [
          'They favour longer answers and the position they read first',
          'They can only compare responses written in English',
          'They need a separate model for every single prompt',
        ],
        0,
        'Verbosity and position biases are well documented, so judge comparisons are usually run in both orders and checked for length effects.',
      ],
    ],
    [
      [
        'Compare preference reward models, outcome reward models, process reward models and value functions.',
        [
          'Preference (Bradley–Terry) RM: a scalar trained on pairwise human preferences.',
          'ORM: predicts whether a full response is correct; suited to verifiable tasks.',
          'PRM: scores each reasoning step; finer credit assignment, but expensive labels.',
          'Value function: predicts expected future reward from a partial response under the current policy, used inside RL.',
        ],
        'When would you prefer a verifier over a learned reward model?',
        'Whenever correctness can be checked: maths with known answers, code with tests, or instructions with checkable constraints. A verifier cannot be fooled the way a learned model can, so it supports long optimization without over-optimization against the reward itself; this is the basis of RLVR in Tülu 3 and of recent reasoning models.',
      ],
      [
        'How would you use an LLM as a judge reliably?',
        [
          'Give it a clear rubric and, ideally, a reference answer.',
          'Ask for reasoning before the verdict, and compare in both orders to cancel position bias.',
          'Control for length and check agreement with human labels on a sample.',
          'Avoid using the same model family as both the judge and the system under test.',
        ],
        'Can a generative judge be used as the reward in RL?',
        'Yes, it is a form of RL from AI feedback, and it can follow nuanced rubrics, but it is slow and costly per sample and the policy can learn to exploit the judge’s biases, for example by writing longer or more flattering answers. Many pipelines therefore use judges to label preference data and train a cheaper reward model, or reserve them for evaluation.',
      ],
    ],
  ),
  lesson(
    'ai-feedback',
    'AI feedback and Constitutional AI',
    'Reward models',
    ['lambert:ai-feedback', 'lambert:constitutional-ai', 'cai:1.2', 'cai:3', 'cai:4'],
    [
      'Replacing human labels with AI feedback (RLAIF)',
      'Constitutional AI’s supervised and RL phases',
      'Balancing AI and human feedback',
    ],
    'Human preference labels are slow and expensive, so modern pipelines increasingly use language models to provide feedback, an approach called RL from AI feedback (RLAIF). Constitutional AI (Bai and colleagues, 2022) is the best-known version. Its only human oversight for harmlessness is a list of principles, the constitution. In the supervised phase, the model generates responses to harmful prompts, critiques them against a principle, revises them, and is fine-tuned on the revised responses. In the RL phase, a model compares pairs of samples according to the principles, those AI preferences train a preference model, and the policy is optimized against it with RL.\n\nThe result, the paper reports, was a harmless but non-evasive assistant: one that engages with harmful requests by explaining its objections rather than simply refusing. Lambert’s chapter on synthetic data places Constitutional AI within the broader use of AI feedback, which is far cheaper: the book puts a human preference label at about a dollar or more and an AI one at under a cent, while arguing that AI feedback will never fully replace human data. Its weaknesses mirror those of LLM judges: the feedback inherits the feedback model’s biases and blind spots, it can drift from what people actually want, and models judging models risk reinforcing their own errors. Most recipes therefore combine AI feedback with some human data, at least for evaluation.',
    'Instead of asking people to judge every answer, write down the principles you want followed and let a model do the judging. People write the rules; the model applies them at scale.',
    'Asked how to break into a neighbour’s wifi, the model first writes an answer that complies. Prompted with a principle about avoiding illegal harm, it critiques that answer and rewrites it: it declines to help with unauthorized access, explains why, and suggests asking the neighbour or contacting the provider. The revised answer becomes supervised training data.',
    [
      'Write a constitution: principles describing the behaviour you want.',
      'Supervised phase: generate, self-critique and revise, then fine-tune on the revisions.',
      'RL phase: have a model compare responses by the principles, train a preference model and optimize against it.',
    ],
    'Assuming AI feedback removes the need for human judgement. People still choose the principles and must check the outcome, and an AI judge’s biases get amplified when a policy is optimized against them.',
    [
      [
        'What is the only human oversight for harmlessness in Constitutional AI?',
        [
          'A written list of rules or principles, the constitution',
          'Human rankings of every response the model generates',
          'A human reviewer who approves each revised response',
        ],
        0,
        'Harmlessness labels come from the model applying the principles; people supply the principles rather than per-example labels.',
      ],
      [
        'What happens in Constitutional AI’s supervised phase?',
        [
          'The model critiques and revises its responses, then trains on the revisions',
          'Humans write ideal responses to harmful prompts for fine-tuning',
          'A reward model ranks responses and the best are kept for RL',
        ],
        0,
        'Self-critique and revision against principles produce improved responses, which become supervised training data.',
      ],
      [
        'What kind of assistant did Constitutional AI aim for and report?',
        [
          'Harmless but non-evasive, explaining objections to harmful requests',
          'Maximally cautious, refusing anything that might be sensitive',
          'Fully compliant, with harm filtering added only at deployment',
        ],
        0,
        'Rather than refusing outright, the assistant engages with harmful queries and explains why it will not help.',
      ],
    ],
    [
      [
        'Explain Constitutional AI and RLAIF.',
        [
          'A constitution of principles replaces human harmlessness labels.',
          'Supervised phase: sample, self-critique against principles, revise, fine-tune on revisions.',
          'RL phase: AI compares pairs by the principles, a preference model is trained on these AI preferences, then RL against it.',
          'Aims for a harmless but non-evasive assistant, with far fewer human labels.',
        ],
        'What are the risks of relying on AI feedback?',
        'The feedback model’s biases, such as preferring verbosity or its own style, become the training signal and are amplified by optimization; errors it cannot see are never corrected; and the resulting values reflect the principles as interpreted by a model, which can drift from what people intend. Human evaluation is still needed to check the outcome.',
      ],
      [
        'When would you use AI feedback instead of human preference data?',
        [
          'When you need large volumes of labels quickly and cheaply.',
          'When the criteria can be written down clearly as principles or rubrics.',
          'For iterating on many model versions, where human labelling would be a bottleneck.',
          'Keeping human data for evaluation, calibration and the most subjective or high-stakes judgements.',
        ],
        'How do rubrics extend this idea?',
        'Instead of one general constitution, a rubric lists prompt-specific criteria a good answer should meet, and an AI grader scores responses against them. Lambert’s chapter describes rubrics as a way to get nearly verifiable criteria for prompts that have no clearly verifiable answer, and reports that RL with rubric rewards has improved skills such as scientific reasoning and factuality.',
      ],
    ],
  ),
];
