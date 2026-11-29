import { lessonFactory } from '../lib/theory-types';

const lesson = lessonFactory('evals', true);

// Evaluation design, benchmark contamination and LLM judges. Mapped to AI
// Engineering chapters 3 and 4 (by the author’s public contents and summaries),
// MT-Bench, GSM1k, the deduplication paper and supporting papers.
export const designLessons = [
  lesson(
    'why-evals',
    'Why evaluating language models is hard',
    'Evaluation design',
    ['huyen:challenges', 'huyen:criteria', 'huyen:pipeline', 'mtbench:3.1'],
    [
      'Why open-ended output breaks the usual accuracy metric',
      'What an evaluation pipeline contains and what it is for',
      'How to turn a vague goal into criteria you can score',
    ],
    'A classifier is easy to score: compare its label with the right one. A language model writes open-ended text, where many different answers are good, some fluent answers are wrong, and a better model is often harder to grade than a weak one because its mistakes are subtler. Chip Huyen’s AI Engineering makes evaluation one of its central topics; its summary of chapter 4 says that not having a reliable evaluation pipeline is one of the biggest blockers to adopting AI, and that no perfect method exists, because a high-dimensional system cannot be captured by one or a few scores. The answer it gives is to combine methods rather than to give up.\n\nA workable pipeline has four parts. Criteria say what good means for this application: domain capability, quality of generation such as factual consistency, instruction following, safety, and cost and latency. A method scores each criterion: exact checks where an answer can be verified, similarity to references, an AI judge, or people. A dataset supplies the cases, drawn from the traffic you expect and including the failures you fear. A decision rule says what result would make you ship, roll back or investigate, written before you see the numbers. A trader will recognise the discipline: you fix the hypothesis, the sample and the acceptance rule first, because everything you decide after seeing results is fitted to those results.',
    'Marking a multiple-choice test is easy; marking essays is not. Language models write essays. So first write the marking scheme, then choose how each item will be marked, then collect questions that look like real ones.',
    'A support assistant might be scored on five criteria: is the answer grounded in the help-centre articles (judge, checked against the source), does it contain the correct refund amount (exact match), does it follow the required format (schema check), is the tone acceptable (judge, spot-checked by people), and is it fast enough (measured latency). Five numbers with five methods say far more than one overall grade.',
    [
      'List the criteria that decide whether users are well served, including safety and latency.',
      'Choose the cheapest trustworthy method for each: exact check, similarity, judge or person.',
      'Build a dataset from realistic cases and fix the decision rule before running it.',
    ],
    'Collapsing everything into one score too early. An average can rise while safety or a minority of important cases gets worse, and nobody can tell from the number alone.',
    [
      [
        'Why is evaluating open-ended generation harder than evaluating a classifier?',
        [
          'Many different answers can be good, so there is no single label to match',
          'Generated text is always longer than the labels used in classification',
          'Language models do not produce probabilities that a metric can use',
        ],
        0,
        'A classifier’s output can be compared with one correct label; open-ended text needs criteria and a way to judge them.',
      ],
      [
        'When should the decision rule of an evaluation be fixed?',
        [
          'Before the results are seen, together with the criteria and data',
          'After the first run, once the typical size of the scores is known',
          'After the launch, when user feedback shows which scores matter',
        ],
        0,
        'A rule chosen after seeing results is fitted to those results, just like a strategy rule chosen after seeing the backtest.',
      ],
      [
        'What does the book’s public summary say about evaluation methods?',
        [
          'No perfect method exists, so combining several methods is the way',
          'Human review is the one method that gives a fully reliable score',
          'One well-chosen public benchmark can replace a custom pipeline',
        ],
        0,
        'A high-dimensional system cannot be captured by one score; several methods together offset each other’s weaknesses.',
      ],
    ],
    [
      [
        'How would you design an evaluation for an LLM feature from scratch?',
        [
          'Start from the user outcome and list the criteria that decide it: correctness, grounding, format, safety, latency and cost.',
          'Pick a method for each criterion, preferring exact checks, then judges calibrated against people.',
          'Build a dataset from real or realistic traffic, with hard and adversarial cases, kept away from prompt tuning.',
          'Fix the decision rule and the sample size in advance, and report uncertainty.',
        ],
        'Where would the first test cases come from before launch?',
        'From people who know the domain writing typical and difficult requests, from similar existing products or support logs, and from synthetic cases reviewed by a person. After launch, sample real traffic, with privacy safeguards, and add every failure you find, keeping a separate part that nobody tunes on.',
      ],
      [
        'Why is a single aggregate score a poor summary of an LLM system?',
        [
          'It mixes criteria with different meanings and different costs of failure.',
          'Improvements on easy, frequent cases can hide regressions on rare, important ones.',
          'It gives no direction for debugging, unlike scores per criterion and per slice.',
        ],
        'When is an aggregate still useful?',
        'For a quick regression alarm or a first ranking of candidates, provided the weights reflect real costs and were fixed in advance. The decision should still look at the parts, with hard limits on criteria such as safety that must not be traded against style.',
      ],
    ],
  ),
  lesson(
    'exact-evaluation',
    'Exact evaluation, similarity and judges',
    'Evaluation design',
    ['huyen:exact', 'huyen:functional', 'huyen:similarity', 'huyen:judge'],
    [
      'Functional correctness and exact matching',
      'Lexical and semantic similarity to a reference',
      'When each method can be trusted',
    ],
    'AI Engineering divides the methods for open-ended answers into exact and subjective: its chapter 3 summary says that functional correctness and similarity scores are exact, while AI as a judge is subjective. Functional correctness asks whether the output does its job. Code is run against unit tests, SQL is executed and the rows compared, a tool call is checked against a schema, and a maths answer is compared with the known result. When such a check exists it is the best metric you have: cheap, repeatable and tied to the outcome. Its weakness is coverage. Passing a few tests does not prove that code is right, and most of what assistants do has no test.\n\nSimilarity compares the output with a reference. Exact match suits short answers after normalizing case, spacing and number formats. Lexical similarity counts overlapping words or n-grams, as BLEU and ROUGE do; semantic similarity compares embeddings, as BERTScore does. Both depend on the references: a correct answer that is phrased differently, or that the reference set does not contain, scores badly, while a fluent answer with one wrong word, such as a missing “not”, can score well. Similarity is therefore useful for ranking systems on constrained tasks and for catching regressions, and weak as proof that an individual answer is right. When neither works, people or an AI judge apply a written rubric, and the judge becomes an instrument that must itself be measured.',
    'If you can run the answer, run it. If you have a model answer, compare with it. Only when neither is possible, ask a judge, and then check the judge.',
    'Reference: “The deposit is not refundable.” Answer A: “You cannot get the deposit back.” Answer B: “The deposit is refundable.” Counting shared words prefers B, which says the opposite; a reader, or a check for the required fact, prefers A.',
    [
      'Look for a check that executes or verifies the result, and write it first.',
      'Use normalized exact match or similarity where good references exist.',
      'Use a judge or people for the rest, with a rubric and a measured error rate.',
    ],
    'Trusting a similarity score on individual answers. One changed word can reverse the meaning while barely moving the score, and a correct paraphrase can be marked down.',
    [
      [
        'Which evaluation method is functional correctness?',
        [
          'Running generated SQL and comparing the returned rows',
          'Counting the n-grams shared with a reference query text',
          'Asking another model which of two queries looks better',
        ],
        0,
        'It tests whether the output does its job, here by executing it, rather than how it looks.',
      ],
      [
        'Why can lexical similarity prefer a wrong answer?',
        [
          'A wrong answer can share more words with the reference',
          'It can only compare answers of exactly the same length',
          'It compares the meaning of sentences, not their wording',
        ],
        0,
        'Overlap counts surface words, so dropping “not” changes the meaning while leaving most words shared.',
      ],
      [
        'According to the book’s public summary, which method is subjective?',
        [
          'AI as a judge, unlike similarity scores and functional correctness',
          'Similarity scores, unlike AI judges and unit tests on the output',
          'Functional correctness, since someone has to write the unit tests',
        ],
        0,
        'A judge’s score depends on the judge model and its prompt; a similarity formula or a test gives the same result each time.',
      ],
    ],
    [
      [
        'Compare exact match, BLEU-style overlap and embedding similarity as eval metrics.',
        [
          'Exact match is strict and reliable for short answers once formats are normalized.',
          'N-gram overlap rewards shared wording and misses paraphrases and negations.',
          'Embedding similarity tolerates paraphrase but is insensitive to small factual changes.',
          'All three depend on the quality and coverage of the references.',
        ],
        'How would you score numeric answers inside long explanations?',
        'Ask the model for a final answer in a fixed format, extract it with a parser, normalize units and rounding, and compare with a tolerance. Track extraction failures separately: a model that answers correctly in the wrong format has a formatting problem, not a reasoning problem.',
      ],
      [
        'How would you evaluate generated code beyond unit tests?',
        [
          'Use hidden tests with edge cases, not only the examples in the prompt.',
          'Check other properties: security scanning, style, dependencies, running time and memory.',
          'Review a sample by hand, since tests that were too weak give false passes.',
        ],
        'Why might a high unit-test pass rate overstate quality?',
        'The tests may be thin, the problems may have leaked into training data, or the model may exploit the checks, for example by special-casing the visible inputs. Adding hidden tests, fresh problems and human review of passing solutions reveals how much of the score is real.',
      ],
    ],
  ),
  lesson(
    'choosing-models',
    'Public benchmarks, leaderboards and your own eval',
    'Evaluation design',
    ['huyen:selection', 'huyen:benchmarks', 'huyen:comparative', 'illusion:2.1'],
    [
      'What public benchmarks can and cannot tell you',
      'How comparative rankings such as Elo-style scores work',
      'Building a private leaderboard for a decision',
    ],
    'Public benchmarks are a screening tool. The chapter 4 summary of AI Engineering puts it plainly: they can help weed out bad models but will not find the best model for your application, they are likely contaminated because their data is included in the training data of many models, and it is often unclear how leaderboards choose and combine them. Selecting a model is akin to building a private leaderboard: choose tasks that look like yours, weight them by what matters, and measure candidates under the prompts, tools, quantization and latency you will actually use. The same benchmark can also differ between reports through the prompt format, the number of examples in the prompt and how answers are parsed, so compare only numbers produced by one harness.\n\nComparative evaluation ranks models by preference instead of scoring each alone. People, or a judge, see two answers and choose one; the outcomes are fitted with a rating model. Chatbot Arena used ratings based on the Bradley–Terry model, in which the probability that one model beats another depends only on the difference between their scores, expressed on an Elo-like scale. On that scale a lead of 100 points means winning about 64 percent of the decisive votes. Comparison suits tasks without right answers and never saturates, but it measures preference rather than correctness, gives only relative scores, and depends on who votes, on which prompts, and on which models are sampled against each other.',
    'Public benchmarks tell you who failed the entrance exam. To choose whom to hire, set your own interview based on the job.',
    'A 100-point rating gap: 1 / (1 + 10^(−100/400)) = 0.64. If the same model scores 1,250 and 1,235 in two weeks while the confidence interval is ±10, the difference of 15 points means a win rate of about 52 percent and is hardly a difference at all.',
    [
      'Use public benchmarks to remove clearly unsuitable models.',
      'Run the remaining candidates on private tasks under production settings.',
      'Decide on several criteria, including cost and latency, with uncertainty shown.',
    ],
    'Comparing numbers from different harnesses. A few points between two published scores may come from the prompt template or the answer parser rather than from the models.',
    [
      [
        'What are public benchmarks good for, according to the book’s summary?',
        [
          'Weeding out bad models, not finding the best one for your application',
          'Finding the best model for an application without any private testing',
          'Predicting what serving a model will cost in a production environment',
        ],
        0,
        'They screen candidates; the choice for a specific application needs tasks that represent that application.',
      ],
      [
        'On an Elo-like scale, what does a 100-point lead mean?',
        [
          'The leader wins about 64% of decisive comparisons',
          'The leader wins about 90% of decisive comparisons',
          'The leader is correct on 100 more test questions',
        ],
        0,
        '1 / (1 + 10^(−100/400)) ≈ 0.64: a clear preference, but far from always better.',
      ],
      [
        'What is a limitation of comparative (preference) evaluation?',
        [
          'It measures relative preference rather than absolute correctness',
          'It needs a reference answer for every prompt that is compared',
          'It stops working as soon as the models become fairly strong',
        ],
        0,
        'Voters say which answer they prefer; both answers may be wrong, and the score says nothing absolute.',
      ],
    ],
    [
      [
        'A vendor shows you a benchmark table where their model leads. How do you respond?',
        [
          'Ask how each number was produced: harness, prompts, number of samples, temperature, tools, version.',
          'Ask about contamination, confidence intervals and how many variants were tried.',
          'Re-run the candidates on private tasks under your own settings, including cost and latency.',
        ],
        'Which of these questions usually changes the decision most?',
        'Testing on private, representative tasks. Public leads of a few points often vanish there, because of contamination, format differences or a mismatch with your use case; cost and latency under realistic load then often separate the remaining candidates.',
      ],
      [
        'How are Arena-style ratings computed and what can go wrong?',
        [
          'Pairwise votes are fitted with a Bradley–Terry model, so only rating differences matter.',
          'The model assumes unbiased sampling of matches and one strength per model.',
          'Voters can prefer length and style, the prompt mix drifts, and providers can test privately and publish the best variant.',
        ],
        'Why might one scalar rating per model be inadequate?',
        'Strength depends on the task: one model may win on coding and lose on writing, and preferences can be intransitive across prompts. Ratings per category, style control and reporting the prompt mix give a truer picture than a single scale.',
      ],
    ],
  ),
  lesson(
    'contamination',
    'What benchmark contamination is',
    'Benchmark contamination',
    ['huyen:benchmarks', 'lee:5.3', 'contamination-papers:rephrased', 'gsm1k:3'],
    [
      'How test data reaches training data',
      'Why contamination inflates scores, with a simple model',
      'The parallel with look-ahead bias in backtests',
    ],
    'A benchmark is contaminated for a model when the model has seen its questions, its answers or close relatives of them in training. The routes are mundane: the test set was published on the web and crawled; a solution was posted in a blog or a repository; the questions were themselves taken from web pages that are in the corpus; synthetic training data was generated by a model that had seen the benchmark; or a fine-tuning set contained it. It need not be deliberate. Lee and colleagues found that 4.6 percent of the C4 validation set and 14.4 percent of the RealNews validation set had an approximate duplicate in their own training sets, so even ordinary held-out splits leaked.\n\nIn trading terms this is look-ahead bias: information that should have been unavailable at decision time is in the training window, so the backtest measures memory instead of skill. The inflation is easy to model. If a fraction c of the questions leaked and the model answers those at rate m instead of its true rate p, the measured score is (1 − c)p + cm. The effect is not only to raise scores but to reorder models, because contamination differs between training sets. And it has a time stamp: a benchmark released after a model’s data cutoff cannot itself have leaked into its pretraining, while an old, popular benchmark is presumed to have leaked into everything since.',
    'A student who has seen the exam paper gets a good mark that says little about what they know. With models it usually happens by accident: the exam was lying about on the internet when they were reading everything.',
    'True ability 60 percent; 20 percent of the items leaked, and the model gets 95 percent of those right. Measured score: 0.8 × 0.60 + 0.2 × 0.95 = 0.67. A seven-point lead appears without any gain in skill, and a rival with clean data and a true 64 percent looks worse.',
    [
      'Ask when the benchmark was published relative to the model’s data cutoff.',
      'Ask whether questions, answers or paraphrases could be in pretraining, fine-tuning or synthetic data.',
      'Treat old public benchmarks as upper bounds and confirm with fresh or private items.',
    ],
    'Assuming only exact copies matter. Paraphrases, translations, solutions without the question, and synthetic data derived from the benchmark contaminate just as well.',
    [
      [
        'What is the closest trading analogue of benchmark contamination?',
        [
          'Look-ahead bias: future information inside the training window',
          'Slippage: the gap between the quoted and the executed price',
          'Regime change: the market behaves differently after a date',
        ],
        0,
        'In both cases the evaluation data was available during fitting, so performance measures memory.',
      ],
      [
        'A model is right on 50% of clean items and 90% of leaked ones; 25% of items leaked. What is the score?',
        ['60%', '70%', '65%'],
        0,
        '0.75 × 50% + 0.25 × 90% = 37.5% + 22.5% = 60%, ten points above the true ability.',
      ],
      [
        'What did Lee and colleagues find about ordinary validation splits?',
        [
          'Several percent of validation examples had near-duplicates in training',
          'Validation examples never appeared in training after random splitting',
          'Duplicates occurred only in the benchmark sets and not in web corpora',
        ],
        0,
        'They report 4.6% for C4 and 14.4% for RealNews, which rewards models that memorize.',
      ],
    ],
    [
      [
        'What is benchmark contamination and how does it happen?',
        [
          'Test questions, answers or near-copies are in the training data, so the score partly measures memory.',
          'Routes: crawled test sets and solutions, shared source documents, fine-tuning data, and synthetic data from contaminated models.',
          'It is often unintentional and differs between models, so it changes rankings as well as levels.',
        ],
        'How is it similar to and different from look-ahead bias in a backtest?',
        'Both let information from the evaluation into fitting. A backtest’s leak is usually in your own pipeline and can be audited; a language model’s training data is often undisclosed, the leak can be a paraphrase, and the model may have generalized from the item as well as memorized it, so the size of the bias has to be estimated indirectly.',
      ],
      [
        'A model gained eight points on a popular benchmark after new training data. How would you decide whether the gain is real?',
        [
          'Search the new data for exact, near-duplicate and rephrased versions of the test items.',
          'Compare performance on leaked and clean subsets, and on a fresh set matched in difficulty.',
          'Check related benchmarks and real tasks; a true capability gain should show up elsewhere too.',
        ],
        'What would convince you that it is contamination?',
        'A gain concentrated on items with matches in the training data, none on a matched fresh set, and completions that reproduce the reference wording. A gain that appears equally on clean items, rewritten items and neighbouring tasks would point to a real improvement.',
      ],
    ],
  ),
  lesson(
    'decontamination',
    'Why string matching is not enough',
    'Benchmark contamination',
    ['contamination-papers:rephrased', 'lee:4.1', 'lee:4.2', 'huyen:dedup'],
    [
      'How n-gram decontamination works',
      'Why rephrased samples defeat it',
      'Semantic checks and their costs',
    ],
    'The usual defence is to remove training documents that overlap the test set. A common rule drops a document if it shares a long n-gram, for example 13 words, with any test item; substring and MinHash matching work on the same principle of shared surface text. These checks are cheap, scale to trillions of tokens and should always be run. They have two errors. Common phrases and boilerplate trigger false positives, which is why the threshold is long. Anything that changes the wording slips through, which is the serious one.\n\nYang and colleagues demonstrated how serious. They rewrote test items by paraphrasing or translating them and fine-tuned on the result: a 13B model overfitted the test benchmark and reached scores on par with GPT-4 on MMLU, GSM8k and HumanEval, and the rewritten items slipped past n-gram checks. They then built a decontaminator that retrieves similar training samples by embedding and asks a strong model whether each is a rephrasing of the test item. On real data it reported that 8 to 18 percent of HumanEval overlapped with pretraining sets such as RedPajama-Data-1T and StarCoder-Data, and it found contamination in synthetic data generated by GPT-3.5 and GPT-4. The lesson for a data pipeline is layered: exact and n-gram matching first, embedding retrieval next, and a model or a person to decide the near misses, with the test sets themselves kept out of any prompt used to generate data.',
    'A plagiarism checker that looks for copied sentences misses a student who rewrites every sentence. To catch rewriting you must compare meaning, which costs more.',
    'Test item: “Write a function that returns the sum of even numbers in a list.” Training sample: “Given an array of integers, add up those divisible by two.” No 13-word overlap, almost the same problem: embedding search ranks it near the top, and a judge marks it as a rephrasing.',
    [
      'Remove exact and long n-gram matches between training data and all eval sets.',
      'Retrieve nearest neighbours by embedding for each test item.',
      'Have a model or a person decide whether the near matches are rephrasings, and log what was removed.',
    ],
    'Reporting “decontaminated with 13-gram overlap” as proof of cleanliness. It shows that verbatim copies were removed, not that the model has not seen the problems.',
    [
      [
        'Why do n-gram overlap checks miss rephrased test items?',
        [
          'Paraphrases share the meaning but few long word sequences',
          'They can only be computed on documents in the same language',
          'They remove rephrased items by design to save common phrases',
        ],
        0,
        'They compare surface text, so rewriting or translating an item removes the shared n-grams.',
      ],
      [
        'What did fine-tuning a 13B model on rephrased test samples show?',
        [
          'It reached benchmark scores on par with GPT-4',
          'It failed to change the benchmark scores at all',
          'It improved only tasks outside the benchmark',
        ],
        0,
        'Drastically high scores came from contamination that string matching did not detect.',
      ],
      [
        'What does the paper’s decontaminator add to string matching?',
        [
          'Embedding retrieval, then a model that judges rephrasing',
          'A longer n-gram window, then a manual list of exceptions',
          'A second tokenizer, then exact matching on byte sequences',
        ],
        0,
        'Candidates are found by semantic similarity and a strong model decides whether they rephrase the test item.',
      ],
    ],
    [
      [
        'How would you decontaminate a training set against your evaluation suite?',
        [
          'Normalize text and remove exact and long n-gram matches with every eval set, including answers.',
          'Run MinHash or embedding search for near matches, with a judge for borderline cases.',
          'Check synthetic data and its seeds too, and keep records so that results can be reproduced.',
          'Report scores on clean and flagged subsets instead of claiming perfection.',
        ],
        'How do you choose the n-gram length?',
        'It trades false positives against misses: short n-grams match common phrases and boilerplate, long ones miss edited copies. Values around 8 to 50 tokens are used in practice; inspect the matches at the threshold, and rely on semantic search rather than ever shorter n-grams for paraphrases.',
      ],
      [
        'Can synthetic data contaminate a benchmark?',
        [
          'Yes: the generator may have memorized benchmark items and reproduce them in other words.',
          'Seeds and prompts taken from benchmark-like data pull generations towards the test.',
          'Yang and colleagues found contamination in data generated by GPT-3.5 and GPT-4.',
        ],
        'What would you do about it in a data-generation pipeline?',
        'Keep eval sets out of seeds and few-shot prompts, run the same n-gram and embedding checks on generated data as on crawled data, and hold out a private eval written after the data was generated. If a generator is known to have memorized a benchmark, do not use its gains there as evidence.',
      ],
    ],
  ),
  lesson(
    'detecting-contamination',
    'Detecting contamination from outside',
    'Benchmark contamination',
    ['contamination-papers:time-travel', 'gsm1k:5', 'data-papers:memorization'],
    [
      'Guided completion as a contamination probe',
      'What likelihood evidence can and cannot show',
      'Reading evidence without access to training data',
    ],
    'Most model developers do not publish their training data, so outsiders need indirect evidence. One probe uses the model’s own memory. Golchin and Surdeanu give the model the dataset name, the split and the beginning of a test instance and ask for the rest; an output that matches the reference exactly or nearly flags that instance as contaminated. To judge a whole split they compare this guided instruction with a general instruction that omits the name: if overlap with the references is significantly better under guidance, the split is flagged. Against manual evaluation by experts, their best method was 92 to 100 percent accurate, and it found GPT-4 contaminated with AG News, WNLI and XSum.\n\nA second probe looks at probability: text seen in training tends to receive a higher likelihood. In GSM1k, Zhang and colleagues found a correlation between a model’s overfit, its gap between GSM8k and their new set, and the log-likelihood it assigns to the GSM8k test set, which suggests leakage. Neither probe is conclusive. A model may complete an item because it is easy to guess or widely quoted; alignment training can suppress verbatim completion; a failure to complete does not show that the item was never seen. Work on memorization, where Carlini and colleagues show that it grows with model capacity, with how often an example was duplicated and with the length of the prompt, also says what such probes detect best: repeated items, large models, long prefixes.',
    'You cannot read the student’s notes, so you read out the first half of an exam question and see whether they finish it word for word. If they do, they have probably seen it; if they do not, you have learned less.',
    'Prompt: “You are given the first part of an instance from the test split of dataset D. Finish it exactly as it appears.” If twelve of a hundred completions match word for word under this prompt and none match when the dataset’s name is left out, the name is acting as a key to memory.',
    [
      'Probe a sample of items with guided completion and an equivalent unguided prompt.',
      'Compare likelihoods of test items with matched items written later.',
      'Combine with fresh-set results, and report suspicion as evidence rather than proof.',
    ],
    'Reading a negative probe as a clean bill of health. Failing to recite an item does not mean the model was not trained on it, because alignment and rephrasing hide memory.',
    [
      [
        'How does the guided-instruction probe flag an instance as contaminated?',
        [
          'The model completes it exactly or nearly as in the dataset',
          'The model refuses to answer once the dataset is mentioned',
          'The model answers correctly but with a different wording',
        ],
        0,
        'The dataset name, split and first part are given; reproducing the rest indicates memory of the item.',
      ],
      [
        'What relationship did GSM1k report between overfit and likelihood?',
        [
          'More overfit models tend to assign the test set higher likelihood',
          'More overfit models tend to assign the test set lower likelihood',
          'Overfit and the likelihood of the test set proved to be unrelated',
        ],
        0,
        'The correlation suggests that parts of the GSM8k test set reached training data.',
      ],
      [
        'Which factors increase memorization, according to Carlini and colleagues?',
        [
          'Model capacity, duplication of an example and prompt length',
          'Lower learning rates, smaller batches and shorter contexts',
          'Weight decay, dropout and the number of tokenizer merges',
        ],
        0,
        'They describe log-linear relationships with all three, so probes work best on large models and repeated items.',
      ],
    ],
    [
      [
        'You suspect a closed model has seen your benchmark. How would you investigate?',
        [
          'Run guided-completion probes with and without the dataset name and compare overlap.',
          'Compare scores on items before and after the model’s data cutoff, and on rewritten variants.',
          'Use log-probabilities if the API exposes them, against matched new items.',
          'State the conclusion as evidence with uncertainty, since no probe is decisive.',
        ],
        'Why compare guided with general instructions rather than just counting exact matches?',
        'Some items are easy to complete for anyone, such as common sentences. The general instruction measures that baseline; the extra overlap produced by naming the dataset and split is what points to memory of that dataset rather than to predictability.',
      ],
      [
        'Why is likelihood an imperfect test for contamination?',
        [
          'High likelihood can come from easy, formulaic or widely quoted text.',
          'Rephrased training copies raise ability without raising the likelihood of the original wording much.',
          'Post-training changes likelihoods, and closed APIs rarely expose them.',
        ],
        'How could you make a likelihood test more convincing?',
        'Use controls: compare with items of the same style written after the cutoff, or with paraphrases of each item, and test whether the original is systematically preferred. A distribution-level comparison with a proper significance test is far stronger than one striking example.',
      ],
    ],
  ),
  lesson(
    'fresh-tests',
    'Fresh, matched and rotating test sets',
    'Benchmark contamination',
    ['gsm1k:3', 'gsm1k:5.1', 'gsm1k:5.3', 'contamination-papers:livebench'],
    [
      'How GSM1k measures overfitting to GSM8k',
      'What the results do and do not show',
      'Rotating benchmarks and their trade-offs',
    ],
    'The cleanest remedy is a test that could not have been seen. GSM1k is a new set of 1,205 grade-school problems written by human annotators without help from language models and matched to GSM8k in difficulty, using human solve rates and the rate at which people could tell the sets apart. Zhang and colleagues found drops of up to 8 percent, with the Phi and Mistral families systematically better on GSM8k across almost all sizes and releases. The paper’s other findings matter as much. Many models, and especially frontier models, show little sign of overfitting. And overfit models still reason: Phi-2 loses 6 percentage points but solves over half of the new problems. Contamination inflates a score; it does not mean there is nothing beneath it.\n\nLiveBench keeps a benchmark fresh instead: questions from recent competitions, papers and news, updated monthly, with answers scored against objective ground truth so that no judge is needed. Both approaches have costs. A matched set must really match, or a difficulty difference will masquerade as overfitting; that is why GSM1k’s authors tested difficulty with people. A rotating set changes over time, so scores from different months are not directly comparable. And every public release starts the clock again. The practical version for a team is a small private set, written after the model’s cutoff, matched to the public one and renewed on a schedule: the out-of-sample period that your strategy has never seen.',
    'To find out whether a student learned the subject or the past papers, set a new paper of the same difficulty. If the mark falls, the difference is how much was the papers.',
    'Model A: 80 percent on the public set and 79 on the matched private set. Model B: 83 and 74. On the leaderboard B leads by three points; on unseen items A leads by five. Only the second comparison predicts how they will do on your users’ problems.',
    [
      'Write or collect new items after the model’s data cutoff.',
      'Match difficulty and style to the public set and verify the match with people or pilot models.',
      'Report both scores and the gap, and replace items once they have been published or used for tuning.',
    ],
    'Calling a model useless because it drops on a fresh set. GSM1k shows that overfit models can still solve many unseen problems; the drop tells you how much to discount the headline number.',
    [
      [
        'What distinguishes GSM1k from GSM8k?',
        [
          'New human-written problems matched in difficulty and kept unseen',
          'A random subset of GSM8k that is translated into new languages',
          'Harder problems generated by models and then checked by humans',
        ],
        0,
        'Its 1,205 problems mirror GSM8k’s style and difficulty but cannot be in models’ training data.',
      ],
      [
        'What did GSM1k conclude about overfit models?',
        [
          'They are still able to solve many new problems',
          'They only repeat the memorized GSM8k solutions',
          'They performed better on the new GSM1k problems',
        ],
        0,
        'For example, Phi-2 dropped six points but still solved over half of the unseen problems.',
      ],
      [
        'Why must a fresh set be matched in difficulty?',
        [
          'Otherwise a harder set looks the same as overfitting on the old one',
          'Otherwise the models will recognize that the questions are all new',
          'Otherwise the scores cannot be reported with a confidence interval',
        ],
        0,
        'A drop can come from harder questions or from memorization; matching rules out the first explanation.',
      ],
    ],
    [
      [
        'Describe an experiment that estimates how much a model overfits a public benchmark.',
        [
          'Write new items that mirror the benchmark’s style and difficulty, after the model’s cutoff.',
          'Verify the match: human solve rates, discriminability, and pilot models.',
          'Compare paired performance, with confidence intervals, across models and families.',
          'Interpret the gap together with likelihood or completion evidence.',
        ],
        'The new set yields a 3-point drop with a confidence interval of ±4. What do you say?',
        'That the experiment cannot distinguish overfitting from noise. I would report the estimate and interval, compute the sample size needed to detect a gap of the size I care about, and enlarge the new set, since a gap that matters may be smaller than the one this test can see.',
      ],
      [
        'What are the trade-offs of a monthly rotating benchmark such as LiveBench?',
        [
          'It limits contamination because questions postdate training data.',
          'Objective ground truth avoids judge bias but limits the tasks that can be included.',
          'Comparability over time suffers as the questions change, and it needs sustained effort.',
        ],
        'How could you keep results comparable across rotations?',
        'Keep an unpublished anchor set of items in every edition, re-run older models on the new questions, or link editions statistically through common items as test publishers do. Otherwise a change in the score may reflect the questions rather than the model.',
      ],
    ],
  ),
  lesson(
    'llm-judges',
    'How LLM judges work and how well they agree with people',
    'LLM judges',
    ['huyen:judge', 'huyen:judge-how', 'mtbench:3.1', 'mtbench:4.2'],
    [
      'Pairwise, single-answer and reference-guided judging',
      'What agreement with humans was measured',
      'Why a judge score is not comparable across judges',
    ],
    'An LLM judge is a model prompted to score text. MT-Bench describes three forms: pairwise comparison, where the judge sees a question and two answers and chooses one or a tie; single-answer grading, where it scores one answer on a scale; and reference-guided grading, where it also sees a reference solution. Pairwise comparison is sensitive to small differences but the number of pairs grows quadratically with the number of systems; single-answer grading scales, but absolute scores drift and may not notice subtle differences. A good prompt gives the task, the criteria, the scale with a description of each level, examples, and asks for reasons before the verdict.\n\nThe evidence for using judges is agreement with people. Zheng and colleagues report that GPT-4 agreed with human experts on MT-Bench at 85 percent when ties are excluded, above the 81 percent agreement between humans themselves. That is persuasive and easily misread. It is one judge, one set of open-ended questions and an agreement rate, which says nothing about hard factual or mathematical items. AI Engineering’s chapter 3 summary adds the warning that matters for a team: a judge’s score depends on the judge model and its prompt, so scores from different judges may not be comparable, and judges themselves change over time, which makes them unreliable as a benchmark for tracking an application. It recommends supplementing them with exact or human evaluation.',
    'An LLM judge is a fast, tireless marker whose marks mostly agree with human markers’. It is still a marker, with habits of its own, so you calibrate it, write down which marker it was, and do not swap markers mid-term.',
    'Pairwise: “Question. Answer A. Answer B. Which is better, and why? Reply [[A]], [[B]] or [[C]] for a tie.” Single answer: “Rate 1 to 5 using this rubric: 5 = complete and grounded, 3 = partly correct, 1 = wrong or unsupported.” Reference-guided: the same, plus the worked solution.',
    [
      'Choose pairwise for close comparisons and single-answer grading for scale.',
      'Give a rubric, require reasons before the verdict, and parse a fixed output format.',
      'Pin the judge model and prompt version, and record both with every score.',
    ],
    'Changing the judge model or prompt between two measurements and reading the difference as progress. The yardstick changed, so the two scores are no longer on one scale.',
    [
      [
        'Which judging formats does MT-Bench describe?',
        [
          'Pairwise comparison, single-answer and reference-guided grading',
          'Majority voting, adversarial grading and a live human debate',
          'Likelihood scoring, perplexity scoring and embedding distance',
        ],
        0,
        'Reference-guided grading adds a reference solution to either of the other formats.',
      ],
      [
        'What did MT-Bench find about GPT-4’s agreement with human experts?',
        [
          'About 85% without ties, against 81% between the humans',
          'About 50% without ties, the level expected from chance',
          'About 99% without ties, with no disagreements of note',
        ],
        0,
        'Judge–human agreement was at least as high as human–human agreement on these open-ended questions.',
      ],
      [
        'Why are scores from two different LLM judges hard to compare?',
        [
          'The score depends on the judge model and the prompt it is given',
          'Judges give a score only for answers that have the same length',
          'Judges produce probabilities, which cannot be averaged together',
        ],
        0,
        'Each judge defines its own scale, so mixing or changing judges changes the measurement.',
      ],
    ],
    [
      [
        'What is LLM-as-a-judge and when would you use it?',
        [
          'A model scores or compares outputs using a prompt with criteria and a fixed output format.',
          'Use it for open-ended quality where exact checks do not exist and human review is too slow.',
          'Validate it on human labels from your own task before trusting it.',
          'Pair it with exact checks and periodic human review.',
        ],
        'When would you not use one?',
        'When an exact check exists, when the judge lacks the knowledge or tools to verify claims, as in hard maths or current facts, when mistakes are costly and unreviewed, or when the judge is the model being judged. In those cases use tests, references, specialists or a different model family.',
      ],
      [
        'Pairwise or single-answer judging: how do you choose?',
        [
          'Pairwise is sensitive to small differences and mirrors preference, but needs more calls and suffers position bias.',
          'Single-answer grading scales and gives a number per system, but scores cluster and drift.',
          'Use pairwise against a fixed baseline for release decisions and single-answer grading for monitoring.',
        ],
        'How would you use a rubric to improve single-answer grading?',
        'Split quality into checks that can be answered yes or no, with definitions and examples for each, and let the judge answer each one with evidence. Aggregating several narrow decisions is more consistent than one holistic number and shows where an answer failed.',
      ],
    ],
  ),
  lesson(
    'position-bias',
    'Position bias',
    'LLM judges',
    ['mtbench:3.3', 'mtbench:3.4', 'judge-papers:fair-evaluators', 'huyen:judge-limits'],
    [
      'What position bias is and how large it can be',
      'Measuring it by swapping the order',
      'Conservative and statistical corrections',
    ],
    'A judge with position bias prefers an answer partly because of where it appears. The test is simple: show the same two answers in both orders and see whether the verdict follows the answer or the slot. MT-Bench did this with pairs of very similar answers. With the default prompt GPT-4 gave consistent verdicts in 65.0 percent of cases, GPT-3.5 in 46.2 percent and Claude-v1 in 23.8 percent; the inconsistent ones mostly favoured the first answer. The authors note that this test is hard, since the answers are nearly equal, so the rates describe close calls rather than all comparisons.\n\nWang and colleagues showed what that means for a conclusion: merely by changing the order, with ChatGPT as the evaluator, Vicuna-13B could be made to beat ChatGPT on 66 of 80 queries. The standard fix is to judge both orders. MT-Bench’s conservative rule counts a win only if the same answer wins in both orders and otherwise calls a tie; the alternative is to assign positions at random, which balances the bias over a large sample but leaves each verdict noisy. Wang and colleagues aggregate scores over both orders, ask for several pieces of evidence before scoring, and send the most uncertain items to people. Few-shot examples raised GPT-4’s consistency from 65.0 to 77.5 percent in MT-Bench, but the authors caution that consistency does not necessarily imply a better judge.',
    'Some judges tend to favour whoever sings first. Let both singers perform in both orders, and only call a winner when the same one wins twice.',
    'One hundred pairs, two orders each. Answer X wins both orders in 45 pairs, Y in 30, and 25 pairs flip with the order. Report 45 wins, 30 losses and 25 ties; counting only the first order might have shown 62 to 38 simply because X was always listed first.',
    [
      'Evaluate every pair in both orders, or randomize positions at scale.',
      'Report the flip rate as a measure of the judge’s reliability.',
      'Treat flips as ties, and route them to a stronger judge or a person if they matter.',
    ],
    'Always showing the new system first. A constant order turns the judge’s bias into a constant bonus for one side, which no sample size will remove.',
    [
      [
        'How do you detect position bias in a pairwise judge?',
        [
          'Judge each pair in both orders and count changed verdicts',
          'Judge each pair twice in one order and average the scores',
          'Judge each pair with longer answers placed second in line',
        ],
        0,
        'If the verdict changes when only the order changes, the judge responded to position.',
      ],
      [
        'What is MT-Bench’s conservative rule for using both orders?',
        [
          'Count a win only when an answer wins in both orders, else a tie',
          'Count a win whenever an answer wins in at least one of two orders',
          'Keep the first order’s verdict and discard the second one entirely',
        ],
        0,
        'An inconsistent verdict is treated as a tie, so order effects cannot create a winner.',
      ],
      [
        'What does assigning positions at random achieve?',
        [
          'It balances the bias on average but leaves each verdict noisy',
          'It removes the bias from every single verdict that is produced',
          'It makes the judge consistent whichever order it is shown in',
        ],
        0,
        'Random order stops the bias from favouring one system systematically; it does not make individual verdicts reliable.',
      ],
    ],
    [
      [
        'What is position bias in LLM judges and how do you handle it?',
        [
          'The verdict depends on the order in which the answers are shown.',
          'Measure it by swapping and reporting the flip rate.',
          'Require agreement in both orders, otherwise call a tie, or average the scores of both orders.',
        ],
        'Your judge flips on 35% of pairs. Is it useless?',
        'Not necessarily. If the flips occur mostly on close pairs, the consistent 65 percent can still separate systems that differ clearly. But the effective sample is smaller and a small difference between systems cannot be resolved, so I would look for a better judge or prompt, or use humans on the flips.',
      ],
      [
        'Does fixing position bias make a judge accurate?',
        [
          'No: a judge can be consistent and consistently wrong.',
          'Swapping removes one nuisance; length, style and self-preference remain.',
          'Accuracy has to be checked against human labels or ground truth.',
        ],
        'Can you think of a consistency fix that hides a bigger problem?',
        'Adding few-shot examples can make verdicts stable by teaching the judge a shortcut, for example always preferring structured answers. Consistency improves while agreement with humans may not, which is why both must be measured.',
      ],
    ],
  ),
  lesson(
    'verbosity-bias',
    'Verbosity and style bias',
    'LLM judges',
    ['mtbench:3.3', 'judge-papers:length-controlled', 'huyen:judge-limits'],
    [
      'How longer answers win without being better',
      'The repetitive-list attack and what it showed',
      'Length-controlled preference as a correction',
    ],
    'Judges tend to reward length. To isolate the effect, MT-Bench’s authors took answers that contained a numbered list and had GPT-4 rephrase the list without adding any information, then placed the rephrased list before the original. The new answer is twice as long and no better. Under this repetitive-list attack, GPT-3.5 and Claude-v1 preferred the padded answer in 91.3 percent of cases; GPT-4 in 8.7 percent. The gap between models is a caution against generalizing either way: verbosity bias is real and depends strongly on the judge. Related surface features, such as headings, bullet points, confident tone and citations, can influence verdicts in the same way.\n\nWhen a metric rewards length, developers optimize length. AlpacaEval’s win rate was known to favour models with longer outputs, so Dubois and colleagues built a length-controlled version. They fit a generalized linear model that predicts the judge’s preference from the length difference and other features, then ask what the preference would be if the difference were zero. The correction made the ranking harder to game and raised the Spearman correlation with Chatbot Arena from 0.94 to 0.98. A quantitative reader will see a familiar technique: regress out a known confounder and look at what remains. The same caveat applies as in factor models: only the confounders you thought of are removed, and if long answers really are more useful in some tasks, part of a true effect goes with them.',
    'If a marker gives extra marks for a thicker pile of pages, students write more pages. You can correct for pages, but better is a rubric that says repeating yourself earns nothing.',
    'Original: “Three steps: export the data, check the totals, submit.” Padded: the same three steps stated twice in different words. Nothing was added. A judge that prefers the padded answer is measuring length, and a model tuned against that judge will learn to pad.',
    [
      'Test the judge with padded and reformatted copies of the same content.',
      'Report output length beside the win rate and compare at equal length.',
      'Use a length-controlled metric, or a rubric that penalizes repetition.',
    ],
    'Optimizing against an uncorrected judge. Length bias then becomes a training objective, and the system grows wordier while the score climbs.',
    [
      [
        'What was the repetitive-list attack?',
        [
          'Adding a rephrased copy of a list with no new information',
          'Asking the judge the same question many times in one chat',
          'Removing lists from answers so that they become shorter',
        ],
        0,
        'The answer gets longer but not better, so preferring it reveals verbosity bias.',
      ],
      [
        'How does length-controlled AlpacaEval correct the win rate?',
        [
          'A regression predicts the preference at zero length difference',
          'Answers are cut to the same number of tokens before judging',
          'The judge is instructed to ignore length inside its prompt',
        ],
        0,
        'A generalized linear model includes the length difference, and the prediction is made with it set to zero.',
      ],
      [
        'What is a risk of controlling away length statistically?',
        [
          'Part of a genuine benefit of fuller answers may be removed as well',
          'The correlation with human preference inevitably falls afterwards',
          'The judge starts to prefer answers that contain no text whatsoever',
        ],
        0,
        'If length and quality are related in truth, conditioning on length removes some real effect with the bias.',
      ],
    ],
    [
      [
        'How would you find out whether your judge is biased towards long answers?',
        [
          'Run controlled edits: padded, reformatted and shortened versions with the same content.',
          'Regress the verdicts on the length difference while controlling for quality labels from people.',
          'Compare win rates within length-matched subsets.',
        ],
        'You find a strong bias. What are your options?',
        'Change the judge or the rubric, for example with explicit criteria that repetition earns nothing; report length-controlled results; or judge at matched length. If the metric is also used for training, fix it there first, because optimization exploits whatever the judge rewards.',
      ],
      [
        'A new model wins 58% against the baseline but writes 40% longer answers. What do you conclude?',
        [
          'The win rate is confounded with length, so the size of the gain is unknown.',
          'Estimate the length-controlled win rate, or judge length-matched pairs.',
          'Check with users or exact metrics whether the additional text helps.',
        ],
        'If the length-controlled win rate is 50.5%, would you ship?',
        'Not on the strength of quality. The controlled result is consistent with no difference, and longer answers add latency, cost and reading time. I would look for a task where extra detail helps and otherwise keep the baseline or train the model towards concision.',
      ],
    ],
  ),
  lesson(
    'self-preference',
    'Self-preference and juries',
    'LLM judges',
    ['judge-papers:self-preference', 'judge-papers:juries', 'mtbench:3.3', 'huyen:judge-models'],
    [
      'Self-preference and its link to self-recognition',
      'Why this matters for model comparison and training',
      'Panels of diverse judges',
    ],
    'A judge may favour outputs that come from itself or its family. MT-Bench looked for self-enhancement and was careful about it: GPT-4 favoured its own answers with a win rate about 10 percent higher than humans gave, and Claude-v1 25 percent higher, but the judges also favoured other models and the authors concluded that their limited data could not settle the question. Panickssery and colleagues studied it directly. They define self-preference as scoring one’s own outputs higher than others’ when human annotators consider them of equal quality, show that models such as GPT-4 and Llama 2 recognise their own text with non-trivial accuracy out of the box, and, by fine-tuning models to recognise themselves better or worse, find a linear correlation between self-recognition and the strength of self-preference. Controlled experiments support a causal reading.\n\nThe consequence is that a judge should not be related to one of the contestants. That rules out the convenient habit of grading a fine-tuned model with the model whose outputs it was trained on. Verga and colleagues propose a panel instead: several smaller models from different families vote or average. Across three settings and six datasets, their panel outperformed a single large judge, showed less intra-model bias because it draws on disjoint families, and cost over seven times less. Panels reduce idiosyncratic error, as diversification does, and do nothing about errors that all members share, such as a common taste for long or fluent text.',
    'A chef judging a blind tasting may still recognise and prefer their own dish. Use a panel of chefs from different kitchens, and remember that they may all like salt.',
    'Model X is compared with model Y. With judge X, X wins 57 percent; with judge Y, Y wins 54 percent; with a panel of three unrelated models, X wins 49 percent. The two single-judge results mostly measured the judges.',
    [
      'Exclude judges from the same family as any system being compared.',
      'Use a panel of different families, with majority vote or averaging.',
      'Check the panel against human labels for the biases its members share.',
    ],
    'Assuming that a panel removes bias. It averages out what differs between judges; a preference that all of them share survives any vote.',
    [
      [
        'What did fine-tuning experiments reveal about self-preference?',
        [
          'Its strength grows linearly with the ability to recognise oneself',
          'It disappears once a model has been trained to recognise itself',
          'It depends only on the length of the answers that are compared',
        ],
        0,
        'Panickssery and colleagues changed self-recognition by fine-tuning and self-preference moved with it.',
      ],
      [
        'What did a panel of smaller, diverse judges achieve in the PoLL study?',
        [
          'It outperformed a single large judge at over seven times lower cost',
          'It matched a single large judge at roughly the same cost per item',
          'It underperformed a single large judge but ran many times faster',
        ],
        0,
        'It also showed less intra-model bias, because the members come from disjoint model families.',
      ],
      [
        'Which bias can a panel of judges not remove?',
        [
          'A preference that all the members of the panel share',
          'A preference that only one of the members displays',
          'A random error that changes from vote to vote a lot',
        ],
        0,
        'Averaging cancels errors that differ between judges, as diversification does; common errors remain.',
      ],
    ],
    [
      [
        'Why should a model not judge its own outputs?',
        [
          'Evidence shows self-preference: own outputs score higher than humans think they should.',
          'It is linked to self-recognition, so it does not vanish by anonymizing the answers.',
          'It corrupts both comparisons and any training loop that uses the score as reward.',
        ],
        'How does this affect Constitutional-AI-style or self-refinement pipelines?',
        'A model that critiques and prefers its own text can reinforce its habits rather than improve. Using a judge from a different family, exact checks where possible, and periodic human audits limits the effect; so does watching whether scores rise while independent measures do not.',
      ],
      [
        'What are the pros and cons of replacing one large judge with a jury?',
        [
          'Pros: cheaper, less dependence on one family, a natural uncertainty estimate from disagreement.',
          'Cons: more engineering, different output scales to reconcile, shared biases remain.',
          'Quality depends on the members being competent at the task at all.',
        ],
        'What would you do with items on which the jury disagrees?',
        'Treat disagreement as information: send these items to people or to a stronger judge, report them separately, and look for patterns, because they often mark ambiguous criteria or a systematic weakness in one member.',
      ],
    ],
  ),
  lesson(
    'validating-judges',
    'Validating a judge before you trust it',
    'LLM judges',
    [
      'huyen:judge-limits',
      'mtbench:3.3',
      'mtbench:3.4',
      'mtbench:4.2',
      'judge-papers:fair-evaluators',
    ],
    [
      'Agreement, chance agreement and Cohen’s kappa',
      'What judges cannot grade well, and reference answers',
      'Calibrating a judge on your own task',
    ],
    'Before a judge decides anything, measure it like any other classifier. Have two people label a sample of your own data with the rubric, measure how often they agree with one another, then measure the judge against them. Agreement alone can mislead when one label dominates. If 90 percent of answers pass and the judge says pass 90 percent of the time, chance alone gives 0.9 × 0.9 + 0.1 × 0.1 = 82 percent agreement, so an observed 85 percent is barely better than guessing. Cohen’s kappa corrects for this: κ = (observed − expected) / (1 − expected) = (0.85 − 0.82) / 0.18 ≈ 0.17. Report the confusion matrix too: passing bad answers and failing good ones have different costs.\n\nSome tasks defeat judges. MT-Bench found weak grading of maths and reasoning, including problems the judge could solve itself: shown a wrong solution, it was led astray by it. On ten maths questions, with both positions tested, GPT-4’s failure rate was 14 of 20 with the default prompt, 6 of 20 with chain of thought, and 3 of 20 when it was given a reference answer it had produced independently first. The general pattern is to give the judge something to check against: a reference, retrieved sources, tool results, unit tests. Use the labelled sample to tune the prompt, hold out a second sample to report the final agreement, and repeat the check when the judge model, the prompt or the traffic changes. Otherwise you have overfitted the judge to your labels.',
    'A new marker is trained on papers marked by people, then tested on papers they have not seen. If they agree mainly because almost everyone passes, they have not been tested at all.',
    'Out of 200 answers, people passed 180 and failed 20. The judge passes 170 of the good ones and 12 of the bad ones. Agreement is (170 + 8) / 200 = 89 percent, yet it caught only 8 of the 20 failures. If catching failures is the point, recall of 40 percent is the number that matters.',
    [
      'Label a sample with two people and measure human–human agreement first.',
      'Measure the judge with a confusion matrix and kappa on held-out labels.',
      'Give it references or sources for tasks it cannot verify, and re-validate after changes.',
    ],
    'Reporting raw agreement on an imbalanced sample. A judge that always says “pass” scores 90 percent when 90 percent of answers pass, and is worthless for finding failures.',
    [
      [
        'Observed agreement is 85% and chance agreement is 82%. What is Cohen’s kappa?',
        ['About 0.17', 'About 0.85', 'About 0.66'],
        0,
        '(0.85 − 0.82) / (1 − 0.82) = 0.03 / 0.18 ≈ 0.17: only slightly better than chance.',
      ],
      [
        'What most improved GPT-4’s grading of maths in MT-Bench?',
        [
          'Giving it a reference answer it produced independently first',
          'Asking it to grade the answers without showing any reasoning',
          'Showing it both answers twice, in the same order, every time',
        ],
        0,
        'Failures fell from 14/20 to 6/20 with chain of thought and to 3/20 with a reference.',
      ],
      [
        'Why hold out a second labelled sample when tuning a judge prompt?',
        [
          'The tuned prompt fits the first sample, so its agreement is optimistic',
          'The second sample is needed in order to compute the length correction',
          'The judge needs to see every one of the labels before it is deployed',
        ],
        0,
        'Tuning on labels and reporting agreement on the same labels overfits the judge to them.',
      ],
    ],
    [
      [
        'How do you decide that an LLM judge is good enough to use?',
        [
          'Label a representative sample with two people and measure their own agreement.',
          'Compare the judge with the labels: confusion matrix, kappa, and errors by type.',
          'Check the biases that matter: order, length, style, self-preference.',
          'Compare with the cost of errors in the decision it will support.',
        ],
        'Humans agree only 70% of the time. What does that imply for the judge?',
        'The task or rubric is ambiguous, so agreement above 70 percent with one person may just reflect their habits. I would clarify the rubric, adjudicate disagreements, and judge against the consensus; a judge cannot be more reliable than the standard it is measured against.',
      ],
      [
        'Why can a judge grade maths incorrectly even when it can solve the problem?',
        [
          'The proposed solution anchors it, so it follows the given reasoning instead of checking.',
          'The judge prompt asks for a verdict, not for an independent derivation.',
          'Chain of thought and especially an independently produced reference reduce the failures.',
        ],
        'How would you build that into a grading pipeline?',
        'First solve the problem without showing the candidate answer, verify the solution with a tool or a second sample when possible, then compare the candidate with it. When a checkable answer exists, skip the judge and compare exactly, using the judge only for the explanation.',
      ],
    ],
  ),
];
