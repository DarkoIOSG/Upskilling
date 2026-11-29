import { lessonFactory } from '../lib/theory-types';

const lesson = lessonFactory('evals', true);

// Dataset design, synthetic data, deduplication and filtering. Mapped to AI
// Engineering chapter 8 (by the author’s public contents and summary), the
// deduplication paper, FineWeb and supporting papers.
export const datasetLessons = [
  lesson(
    'dataset-criteria',
    'Quality, coverage and quantity',
    'Synthetic data',
    ['huyen:curation', 'huyen:quality', 'huyen:coverage', 'huyen:quantity', 'huyen:inspect'],
    [
      'The three criteria for a training set and how they interact',
      'Why less but better data can win',
      'Why looking at the data comes first',
    ],
    'AI Engineering’s chapter 8 summary says that dataset design across training phases shares three criteria: quality, coverage and quantity. Quality means that examples are correct, relevant, consistently formatted and annotated, unique and compliant with privacy and licence rules. Coverage means that the set spans the situations the model will meet: topics, languages, lengths, difficulty, formats, and the behaviours you want, including refusing and asking for clarification. Quantity matters but with diminishing returns. The summary states that a small amount of high-quality data can outperform a large amount of noisy data, and that diversity is often the key to improvement. What data you need also depends on the phase: pretraining, instruction tuning and preference tuning each have different requirements.\n\nFollowing from this, the order of work is to write down the behaviours first, collect examples that demonstrate them, and inspect them before processing anything. Looking at examples yourself, with counts by source, length, language and label, finds problems no metric will: templates that repeat, wrong labels, leaked answers, a category that is missing. To decide whether more data would help, fine-tune on increasing subsets, such as 25, 50 and 100 percent, and look at the learning curve: if it is still rising at the end more of the same will help, and if it is flat the bottleneck is quality or coverage. A useful habit from research applies here as well: each dataset change is a hypothesis, tested with a fixed model and eval.',
    'A good cookbook is correct, covers the dishes you need and has enough recipes. Ten times more recipes that are wrong, or all for soup, help nobody. And before printing it, read it.',
    'An instruction set has 20,000 examples, 90 percent of them short factual questions. Replacing 5,000 of those with multi-turn and refusal cases improves the product more than adding 50,000 new short questions, because coverage was the limit and not quantity.',
    [
      'List the behaviours and situations the model must handle and the tests for each.',
      'Inspect samples by hand and fix quality problems before scaling anything.',
      'Use a learning curve to decide whether to add data, diversity or cleaning.',
    ],
    'Measuring a dataset by its size. A large set with a few dominant templates teaches those templates; unique, varied and correct examples are what count.',
    [
      [
        'Which three criteria does the book’s summary give for datasets?',
        [
          'Quality, coverage and quantity',
          'Size, speed and storage format',
          'Accuracy, recall and precision',
        ],
        0,
        'They apply across pretraining, instruction tuning and preference tuning, with different requirements in each.',
      ],
      [
        'A learning curve is flat from 50% to 100% of the data. What follows?',
        [
          'More of the same data is unlikely to help much',
          'Twice as much of the same data will help a lot',
          'The model needs a much smaller training set now',
        ],
        0,
        'A flat curve means quantity is no longer the bottleneck; quality or coverage probably is.',
      ],
      [
        'What is the first processing step with a newly collected dataset?',
        [
          'Looking at examples and simple statistics by hand',
          'Running the fastest possible deduplication on it',
          'Training a model on it and reading the final loss',
        ],
        0,
        'Reading samples reveals templates, errors and gaps that later steps would only hide.',
      ],
    ],
    [
      [
        'How would you decide between collecting more data and improving the data you have?',
        [
          'Plot a learning curve on subsets: rising means more helps, flat means it does not.',
          'Inspect errors: are they missing situations, wrong labels or noise?',
          'Compare the cost of adding varied examples with that of cleaning, and test both with the same model.',
        ],
        'What if the curve is rising but the new data is very expensive?',
        'Estimate the gain per example from the curve and compare it with alternatives such as synthetic augmentation, active selection of the examples the model fails on, or a better base model. Spend on the most informative examples first rather than uniformly.',
      ],
      [
        'What makes an instruction-tuning dataset good?',
        [
          'Correct, consistent answers in the target format and tone.',
          'Coverage of topics, lengths, difficulty, languages, multi-turn and refusals.',
          'Uniqueness, licences and privacy under control, and no overlap with the evals.',
        ],
        'How would you audit such a dataset in an afternoon?',
        'Read a stratified sample of a few hundred examples, check near-duplicates and template frequency, plot length and topic distributions, verify a sample of facts and maths by tool, and search the evaluation sets for overlaps. Record the failure rates, since they tell you what to clean first.',
      ],
    ],
  ),
  lesson(
    'synthetic-methods',
    'Generating synthetic data',
    'Synthetic data',
    [
      'huyen:why-synthesis',
      'huyen:ai-synthesis',
      'synthetic-papers:self-instruct',
      'synthetic-papers:evol-instruct',
      'synthetic-papers:magpie',
      'synthetic-papers:personas',
      'synthetic-papers:phi',
    ],
    [
      'Why teams generate data',
      'Five recipes: seeds, evolution, empty templates, personas and textbooks',
      'How each recipe gets diversity',
    ],
    'Synthetic data is used when real data is scarce, sensitive, expensive to label or lacks a behaviour you want. The chapter summary in AI Engineering notes that generating data programmatically is an old goal which became practical for many more uses once AI could create realistic, complex data. Several recipes are standard. Self-Instruct starts from a few human-written seed tasks and asks a model to write new instructions and answers, filtering near-duplicates. Evol-Instruct rewrites each instruction into a harder one, by adding constraints, deepening, requiring more reasoning steps or complicating the input, or into a new one for breadth, and eliminates failed evolutions; Xu and colleagues report that humans preferred the evolved instructions to human-written ones.\n\nMagpie needs no seeds. It feeds an aligned model only the left part of its chat template, up to where the user message would start, and the model generates a plausible user query, then its answer; from 4 million generations 300,000 were selected. Persona Hub attaches a persona to the prompt, such as “a nurse in a rural clinic”, drawn from one billion personas curated from web data, to make the same request produce varied questions. Phi-1 was trained on filtered web data and a billion tokens of generated textbooks and exercises, and attained 50.6 percent on HumanEval with 1.3 billion parameters. The choice of recipe decides where diversity comes from: seeds, rewriting, the model’s own distribution, personas or topics. Without a source of diversity a generator repeats its favourite examples.',
    'You cannot interview a million customers, so you ask a good writer to imagine them. If you always say “write a question”, the writer keeps asking the same one. Give the writer a character, a subject and a difficulty, and the questions vary.',
    'Seed: “Write a function that sorts a list.” Deepened: “…and keep equal items in their original order.” Constrained: “…without using the built-in sort, in O(n log n).” Broadened: “Write a function that merges overlapping time intervals.” Each step is checked, and unsolvable or trivial versions are dropped.',
    [
      'Choose the source of diversity: seeds, evolution, personas, topics or the model itself.',
      'Generate instructions and answers separately and filter near-duplicates and failures.',
      'Verify what can be checked automatically and review a sample by hand.',
    ],
    'Sampling a generator many times from the same prompt and calling it a dataset. The outputs cluster around its favourite examples, so the size grows but the coverage does not.',
    [
      [
        'How does Evol-Instruct produce harder instructions?',
        [
          'A model rewrites existing instructions to add constraints or reasoning',
          'A model is trained from scratch on the hardest human-written questions',
          'A model translates instructions into several languages and back again',
        ],
        0,
        'In-depth evolution adds constraints and reasoning steps; in-breadth evolution creates new instructions.',
      ],
      [
        'What does Magpie give the model as input?',
        [
          'Only the start of the chat template, with no user message',
          'A long list of seed instructions written by human experts',
          'A set of wrong answers that it has to correct one by one',
        ],
        0,
        'An aligned model continues the template by writing a user query, which then receives an answer.',
      ],
      [
        'What role do personas play in Persona Hub?',
        [
          'They vary the perspective so that the same prompt yields diverse data',
          'They verify that each generated answer is correct for its reader',
          'They replace the model by simulating human preferences for tuning',
        ],
        0,
        'One billion web-derived personas act as carriers of different perspectives, increasing diversity.',
      ],
    ],
    [
      [
        'Describe two ways to generate instruction data and their trade-offs.',
        [
          'Seed-based generation such as Self-Instruct: cheap and controllable, but tied to the seeds’ variety.',
          'Evolution such as Evol-Instruct: produces difficulty and breadth, but needs filtering of broken evolutions.',
          'Template or persona methods avoid seeds and use the model’s own distribution, with less control over topics.',
        ],
        'How would you keep generated data diverse over a million examples?',
        'Condition generations on varied topics, personas, formats and difficulties sampled from a planned grid, cap near-duplicates with embeddings or MinHash, track topic and length distributions as the set grows, and add real seeds regularly. Temperature alone does not produce breadth.',
      ],
      [
        'When would you prefer synthetic data to human-written data?',
        [
          'When human data is unavailable, sensitive, slow or costly, or lacks rare cases.',
          'When the outputs can be verified automatically, such as code, maths or structured extraction.',
          'When you can check licences and model-output terms, and quality on real data.',
        ],
        'When would you avoid it?',
        'When nobody can verify the outputs, when the target is knowledge or style that the generator lacks, when diversity of human viewpoints is the point, or when the generator’s licence forbids it. Synthetic data also copies a generator’s errors and biases, so mixing with real data is safer.',
      ],
    ],
  ),
  lesson(
    'verify-synthetic',
    'Verifying synthetic data, and distillation',
    'Synthetic data',
    [
      'huyen:ai-synthesis',
      'huyen:distillation',
      'contamination-papers:rephrased',
      'synthetic-papers:phi',
    ],
    [
      'Ways to verify generated data',
      'Distillation and its limits',
      'Contamination, licences and bias',
    ],
    'Generation is the easy half. The chapter 8 summary says that synthetic data must be evaluated before it is used for training, that evaluating it is as tricky as evaluating any AI output, and that people tend to use generated data they can reliably evaluate. The best verification is execution: run the code, check the maths, validate the schema, solve the problem twice and keep answers that agree. When nothing can be executed, use a judge with a rubric, validated on human labels, and a person for a random sample. Then filter for format, length, refusals, near-duplicates and overlap with evals, and keep the rejection rate, because a rising rate warns that the prompt or the generator is drifting.\n\nDistillation trains a smaller student on a larger teacher’s outputs, sometimes its probabilities and sometimes only its text. It works well for narrow, checkable tasks, and it transfers style very readily. Transferring capability is harder: a student that has learned to imitate the teacher’s confident tone may not have learned the reasoning, so test it on new problems rather than on similarity to the teacher. Three risks travel with the data. Errors and biases of the generator are copied, and since they are consistent they look like truth. Benchmark items that the generator memorized leak into the set: Yang and colleagues found contamination in data generated by GPT-3.5 and GPT-4. And the generator’s terms may restrict training on its outputs, so check the licence before spending money.',
    'A student copying a master’s paintings picks up the brushwork quickly. Whether they can paint something new is another matter; ask them to, before paying for more copies.',
    'Task: generate 50,000 SQL questions with answers. Verification: run each query against a sample database, require a non-empty result for most and the same result from two independent generations, drop near-duplicates, check against the eval set. Of 50,000, perhaps 31,000 survive; the 38 percent rejection rate is itself a measure of the generator.',
    [
      'Verify by execution or an independent solution where possible, otherwise by a validated judge.',
      'Filter for format, duplicates, eval overlap and refusals, and log rejection reasons.',
      'Check licences, then compare the trained model on real held-out data.',
    ],
    'Judging synthetic data by how good it looks. Fluent, uniform answers can be wrong in the same way throughout, and the uniformity makes them look reliable.',
    [
      [
        'What does the book’s summary say about using synthetic data for training?',
        [
          'It must be evaluated first, just like real data and AI outputs',
          'It must be as large as the real data and cover the same topics',
          'It must be written by the same model that will be trained on it',
        ],
        0,
        'Quality has to be ensured before use, and people rely on generated data that they can evaluate.',
      ],
      [
        'What is the strongest way to verify a generated code solution?',
        ['Run it against tests', 'Ask a judge to read it', 'Compare its length'],
        0,
        'Execution checks the outcome directly; a judge’s opinion is a weaker substitute.',
      ],
      [
        'What is a typical limit of distillation from a teacher’s text?',
        [
          'The student may imitate style without gaining the reasoning',
          'The student always becomes larger than its teacher model',
          'The student can only learn tasks that a person has labelled',
        ],
        0,
        'Style transfers easily; capability has to be confirmed on new problems.',
      ],
    ],
    [
      [
        'You generated 100,000 examples with a strong model. What do you do before training?',
        [
          'Verify by execution, agreement between independent samples, or a validated judge.',
          'Deduplicate and check overlap with every eval and with existing data.',
          'Inspect a random sample and measure the rejection rate per generator and prompt.',
          'Check licence terms, then test a small training run on real held-out data.',
        ],
        'How would you estimate the error rate left after filtering?',
        'Label a random sample of the kept data by hand, with a confidence interval, and separately the rejected data to see what the filter removes. Estimated from a few hundred labels, the rate tells whether more filtering or a better generator is worth the money.',
      ],
      [
        'What are the risks of training on another model’s outputs?',
        [
          'Copied errors, biases and refusal behaviour, presented consistently.',
          'Loss of diversity, and in repeated loops a risk of collapse.',
          'Contamination with benchmarks the generator memorized, and licence restrictions.',
        ],
        'How could you get the benefit while reducing the risk?',
        'Mix real data in, use several generators and judges, verify outputs, keep human-written data for the areas you care most about, and evaluate on fresh real tasks. Record which examples came from which generator so that a problem can be traced and removed.',
      ],
    ],
  ),
  lesson(
    'model-collapse',
    'Model collapse and training on generated data',
    'Synthetic data',
    ['synthetic-papers:collapse', 'synthetic-papers:accumulate', 'huyen:ai-synthesis'],
    [
      'What model collapse is and why tails disappear',
      'Why replacing and accumulating differ',
      'Practical rules for mixing real and synthetic data',
    ],
    'Shumailov and colleagues studied what happens when models train on the output of earlier models, generation after generation. In variational autoencoders, Gaussian mixture models and language models, using model-generated content in training caused irreversible defects: the tails of the original distribution disappear. The mechanism is sampling loss. Each generation draws a finite sample from the last, rare events are under-represented or missed, and the next model sees a narrower world with slightly less variance. Over many rounds it converges to a confident caricature. Since language models will produce much of the text on the internet, the authors argue that data from genuine human interaction becomes more valuable, and provenance matters.\n\nThat result assumes new data replaces old. Gerstgrasser and colleagues asked what happens when data accumulates: each generation is trained on the original real data plus all synthetic data so far. Their experiments confirmed that replacement tends towards collapse and that accumulating avoids it; in a tractable linear case they proved that the error has a finite upper bound, independent of the number of rounds. A useful reading: synthetic data is not poison; replacing the real data with it is. The practical rules follow. Keep an anchor of real data in every round, track diversity measures such as the number of distinct n-grams and the tail of topics, filter generated data, tag provenance, and evaluate on rare cases, where collapse appears before averages show it.',
    'Photocopying a photocopy blurs the picture. If you always keep the original on the desk and add copies beside it, the picture stays sharp however many copies you make.',
    'An illustration. Original: 90 percent common questions, 10 percent rare ones. Generation 1 samples 1,000 and gets 70 rare instead of 100; generation 2, trained on that, makes 40; generation 3, 15. Nothing else changed: the rare cases were simply sampled away.',
    [
      'Keep real data in every training round and add synthetic data to it.',
      'Track diversity and performance on rare cases, not only the average.',
      'Tag provenance so that generated data can be filtered or removed later.',
    ],
    'Evaluating only averages after adding synthetic data. The first losses are in the rare cases, where a mean score can stay flat while the tail disappears.',
    [
      [
        'What happens in model collapse, according to Shumailov and colleagues?',
        [
          'Tails of the original distribution vanish over generations',
          'The vocabulary of the model grows faster than its training set',
          'Training loss rises until the model refuses to learn further',
        ],
        0,
        'Finite sampling loses rare events each round, so the distribution narrows.',
      ],
      [
        'What avoids collapse in Gerstgrasser and colleagues’ experiments?',
        [
          'Accumulating synthetic data alongside the original real data',
          'Replacing the original real data with newer synthetic data',
          'Training each generation with a larger model than the last',
        ],
        0,
        'With accumulation the error stays bounded; with replacement it tends towards collapse.',
      ],
      [
        'Why are rare cases the first to suffer?',
        [
          'Finite samples miss them, so the next model sees fewer',
          'They are longer, so they are cut off before training',
          'They are harder, so the model skips them while sampling',
        ],
        0,
        'Under-sampled events shrink with each generation, while common ones persist.',
      ],
    ],
    [
      [
        'What is model collapse, and does it mean that synthetic data should not be used?',
        [
          'Repeated training on model output loses distribution tails and diversity.',
          'It was shown for replacement of real data; accumulating synthetic data with real data avoids it.',
          'Use synthetic data with a real anchor, filters, provenance and tests of rare cases.',
        ],
        'Is collapse a concern for a single fine-tuning run on synthetic data?',
        'Much less. The strong result concerns generation after generation. A single run still inherits the generator’s biases and narrowness, so diversity checks and real data matter, but the runaway narrowing over many rounds is not the issue.',
      ],
      [
        'How would you detect the early signs of collapse in a training pipeline?',
        [
          'Track diversity statistics such as distinct n-grams, length spread and topic entropy over rounds.',
          'Measure performance on rare categories and low-frequency languages separately.',
          'Compare real and synthetic data with a classifier; falling distinguishability can accompany narrowing.',
        ],
        'What would you change if you saw them?',
        'Add real data back, lower the share of synthetic data, diversify the generators and prompts, weight the rare categories, and retrain from the last clean checkpoint. Provenance tags make it possible to remove the synthetic part that narrowed the set.',
      ],
    ],
  ),
  lesson(
    'why-deduplicate',
    'Why duplicates hurt',
    'Deduplication and filtering',
    ['lee:6.1', 'lee:6.2', 'lee:5.3', 'data-papers:memorization', 'huyen:dedup'],
    [
      'Memorization, wasted compute and leaked evaluation',
      'The evidence from the deduplication paper',
      'How duplication drives memorization',
    ],
    'Web corpora repeat themselves: mirrored sites, licences, templates, news syndication, auto-generated pages. Lee and colleagues measured how much. With near-duplicate matching, 3.04 percent of C4 and 13.63 percent of RealNews training examples were near duplicates, C4 had one 61-word sentence repeated over 60,000 times, and most of C4’s near-duplicate clusters were pairs, though one had over 250,000 members. Their experiments compare 1.5-billion-parameter models trained on the original and on deduplicated C4. On the model trained on the original, over 1 percent of generated tokens, without any prompt, belonged to sequences of 50 tokens copied verbatim from training, about ten times as many as with deduplicated data. The deduplicated models were trained on less text and had similar perplexity on unique validation examples.\n\nThere are three harms. Memorized text is a privacy and copyright risk, and Carlini and colleagues show that memorization grows with the number of times an example is duplicated, with model size and with prompt length. Duplicates waste compute, since repeating a document is an extra epoch on it that nobody chose. And duplicates across the train–test boundary inflate evaluation: the same paper finds that for a Transformer-XL model the perplexity is halved on validation examples with near-duplicates in training. The benefits of deduplication are therefore in cleaner measurement, safer models and fewer wasted tokens, sooner than in a spectacular gain in quality, which is what makes it a good default.',
    'If a school hands out the same worksheet fifty times, some pupils learn to recite it. They know that worksheet well and the subject a little, and the test that reuses its questions says they are excellent.',
    'Two models of the same size, with illustrative numbers. Trained on the original data, one copies 1.4 percent of its output from training; trained on deduplicated data, the other copies 0.14 percent. If a phone number was among the copied strings, deduplication also removed that risk.',
    [
      'Count duplicates within the training set and between training and evaluation.',
      'Remove or down-weight repeated examples, keeping one copy per cluster.',
      'Compare memorization and held-out scores before and after.',
    ],
    'Expecting deduplication to raise benchmark scores on its own. Its main gains are less memorization, honest evaluation and saved compute; the quality gain depends on what was removed.',
    [
      [
        'How much verbatim copying did the original-data model show, versus deduplicated?',
        ['About ten times more', 'About twice as much', 'About the same amount'],
        0,
        'Over 1% of unprompted tokens were in copied 50-token sequences, about 10× the deduplicated models.',
      ],
      [
        'What drives memorization, according to Carlini and colleagues?',
        [
          'Duplication, model capacity and context length',
          'Learning rate, weight decay and batch size',
          'Tokenizer, vocabulary and the embedding size',
        ],
        0,
        'Memorization grows with how often an example is repeated, with capacity and with the prompt.',
      ],
      [
        'How can train–validation duplicates mislead you?',
        [
          'They make the model look better on validation than it is on new text',
          'They make the model look worse on validation than it is on new text',
          'They make the training loss increase as the model keeps memorizing',
        ],
        0,
        'A memorized near-duplicate lowers validation perplexity without real generalization.',
      ],
    ],
    [
      [
        'Why deduplicate pretraining data?',
        [
          'It reduces verbatim memorization, which is a privacy and copyright risk.',
          'It avoids wasting compute on repeated text.',
          'It prevents evaluation leakage between training and test sets.',
        ],
        'Is there ever a reason to keep some duplicates?',
        'Yes. Frequency can signal importance or quality, such as widely quoted facts, and repeating a small high-quality set as deliberate upweighting can help. The choice is to make repetition explicit and controlled rather than an accident of how the web was crawled.',
      ],
      [
        'Explain how a duplicate leaks into an evaluation without anyone intending it.',
        [
          'Random document splits put copies of one page on both sides.',
          'The model memorizes the training copy and the test score measures memory.',
          'Splitting by source, time or cluster instead of by document avoids it.',
        ],
        'Which split would you use for a news corpus?',
        'By time, with the test set after the training period, and by cluster so that syndicated copies stay together. A time split also matches how the model will be used, and it is the equivalent of walk-forward validation for a trading strategy.',
      ],
    ],
  ),
  lesson(
    'dedup-methods',
    'Exact, MinHash and semantic deduplication',
    'Deduplication and filtering',
    ['lee:4.1', 'lee:4.2', 'data-papers:semdedup', 'fineweb:3.4'],
    [
      'Exact substring matching and suffix arrays',
      'MinHash: signatures, bands and the threshold curve',
      'Semantic deduplication with embeddings',
    ],
    'Three families of methods differ in what they call the same. Exact methods find identical documents or substrings; Lee and colleagues remove any repeated sequence of at least 50 tokens, using suffix arrays to avoid comparing all pairs. Fuzzy methods catch documents that differ in a few words, such as templates with changed names. Compare two documents by their sets of n-grams with the Jaccard similarity, |A ∩ B| / |A ∪ B|; comparing all pairs is impossible, so MinHash estimates it. Each of k hash functions keeps the smallest hash of the document’s n-grams, and the probability that two documents share a particular minimum equals their Jaccard similarity. Locality-sensitive hashing groups the k values into b bands of r; documents that agree on all r values of at least one band are candidates.\n\nThe probability of becoming a candidate is 1 − (1 − s^r)^b for similarity s: an S-curve. FineWeb used 112 hash functions in 14 bands of 8, targeting documents at least 75 percent similar; the curve gives 5 percent at s = 0.5, 77 percent at 0.75, 92 percent at 0.8 and 99.9 percent at 0.9. More bands catch more pairs, more rows per band demand closer ones. Candidates are then clustered transitively, so A and C can be in one cluster through B, and one document per cluster is kept. Semantic methods such as SemDeDup embed documents with a pretrained model, cluster them and drop those that are too close in meaning; on a subset of LAION it removed 50 percent of the data with minimal performance loss. They catch paraphrases but depend on the embedding and can remove useful variation.',
    'Exact matching finds identical twins, MinHash finds people who share most of their genes without sequencing everyone, and semantic matching finds people who tell the same story in other words.',
    'b = 14, r = 8, s = 0.75: s⁸ = 0.100; 1 − (1 − 0.100)¹⁴ = 0.77. At s = 0.5: s⁸ = 0.0039; 1 − (0.9961)¹⁴ = 0.053. Pairs at 75 percent are usually found, pairs at 50 percent rarely.',
    [
      'Remove exact duplicates, then long repeated substrings.',
      'Use MinHash with a band layout tuned to the similarity you want to call duplicate.',
      'Apply semantic deduplication where paraphrases matter, checking what it removes.',
    ],
    'Setting the threshold without looking at the clusters. Transitive chaining can merge documents that are not similar to one another, and a lax setting deletes legitimately different pages.',
    [
      [
        'What does the probability that two documents share a given MinHash equal?',
        ['Their Jaccard similarity', 'Their cosine similarity', 'Their combined length'],
        0,
        'For one hash function, the minima agree with probability |A ∩ B| / |A ∪ B|.',
      ],
      [
        'With 14 bands of 8 hashes, how likely is a pair at similarity 0.75 to be a candidate?',
        ['About 77%', 'About 25%', 'About 99%'],
        0,
        '1 − (1 − 0.75⁸)¹⁴ ≈ 0.77, so the curve crosses its steep part near there.',
      ],
      [
        'What does SemDeDup remove that MinHash may miss?',
        [
          'Documents with the same meaning in different words',
          'Documents that share long sequences of exact tokens',
          'Documents that are shorter than the n-gram length',
        ],
        0,
        'Embeddings compare meaning, so paraphrases can be close even when few n-grams match.',
      ],
    ],
    [
      [
        'How does MinHash deduplication scale to billions of documents?',
        [
          'Documents become short signatures whose agreement estimates Jaccard similarity.',
          'Band hashing turns comparison of all pairs into a bucket lookup.',
          'Candidates are verified and clustered; one document per cluster is kept.',
        ],
        'How do you choose the number of bands and rows?',
        'From the S-curve 1 − (1 − s^r)^b: pick the similarity you want to call duplicate and set b and r so that the curve rises near it, then check false positives and negatives on labelled pairs. More bands raise recall and cost; more rows raise precision.',
      ],
      [
        'What are the trade-offs between exact, fuzzy and semantic deduplication?',
        [
          'Exact is cheap and safe, but misses edited copies.',
          'MinHash catches near copies of wording, with tuning of thresholds.',
          'Semantic catches paraphrases but depends on embeddings, costs more and may drop useful variety.',
        ],
        'In what order would you run them and why?',
        'From cheapest and safest to most expensive and risky: exact document hashes, exact substrings or line removal, MinHash, then semantic clustering on the remainder. Each step shrinks the next one’s input, and the risky step has the fewest chances to remove good data.',
      ],
    ],
  ),
  lesson(
    'how-much-to-deduplicate',
    'How much deduplication helps: FineWeb’s surprise',
    'Deduplication and filtering',
    ['fineweb:3.1', 'fineweb:3.4', 'data-papers:semdedup'],
    [
      'Ablation models as the measure of a data decision',
      'Why deduplicating all snapshots together did not help',
      'What the finding says about decisions by assumption',
    ],
    'FineWeb shows how to choose data processing with evidence. The authors compare choices by training identical 1.71-billion-parameter models on 350 billion tokens of each version of the data and evaluating them on the same tasks. To limit noise they train two models per version, with different random subsets and seeds, and compare the averages. Their first approach was the natural one: deduplicate all 96 Common Crawl snapshots together with MinHash, newest to oldest. It removed as much as 90 percent of the oldest snapshots, left 4 trillion tokens, and the resulting model showed little improvement over the non-deduplicated one, far below RefinedWeb.\n\nTo see why, they trained on two slices of the 2013-48 snapshot: what global deduplication kept (about 31 billion tokens) and what it removed (171 billion tokens after deduplicating those alone). The kept 10 percent was worse than the removed 90 percent, and inspection confirmed more advertising, keyword lists and broken formatting. Their hypothesis: the gain from deduplication comes from removing very large clusters of hundreds of thousands of documents, while deduplicating the small ones, of fewer than about a hundred documents (the number of crawls), can harm. Deduplicating each snapshot independently gave 20 trillion tokens and matched RefinedWeb. The general lesson: every deduplication is also a selection rule, so test what it keeps.',
    'Throwing out every book you have seen before in another library sounds tidy. If the popular, good books are the ones that appear in many libraries, what remains on the shelf is the odd stuff.',
    'Four versions of the data, two models each, same size: no deduplication 41.5, global 41.9, per-snapshot 43.8, a rival corpus 43.8 (the numbers are illustrative). With two seeds each you can see that the 0.4 gain is within the spread and the 2.3 gain is not.',
    [
      'State the hypothesis about the data step, such as “global deduplication helps”.',
      'Train small models on each version, with repeated seeds, and compare.',
      'Inspect what was kept and what was removed before scaling the decision.',
    ],
    'Assuming that more deduplication is always better. Removing the copies of a good page shifts the balance towards the bad pages that were never copied.',
    [
      [
        'What did FineWeb’s global deduplication do to the oldest snapshots?',
        [
          'It removed up to 90% of them, keeping the worse pages',
          'It removed almost nothing, so it had no visible effect',
          'It removed the pages that were low quality and kept the rest',
        ],
        0,
        'The kept 10% of the 2013-48 snapshot trained a worse model than the removed 90%.',
      ],
      [
        'What was FineWeb’s final choice for MinHash deduplication?',
        [
          'Each snapshot separately, with the same parameters',
          'All snapshots together, from the newest to oldest',
          'Random halves of every snapshot, without clustering',
        ],
        0,
        'Individual deduplication left 20 trillion tokens and matched RefinedWeb’s performance.',
      ],
      [
        'Why did the authors train two models per dataset version?',
        [
          'To average out the noise of the random data subset and the seed',
          'To compare a small model with a much larger model of the same type',
          'To give the second model a longer context length than the first',
        ],
        0,
        'They used different random subsets and initialization seeds and compared average scores.',
      ],
    ],
    [
      [
        'How would you decide whether a data-processing step improves a pretraining corpus?',
        [
          'Train identical small models on each version of the data with a fixed token budget.',
          'Repeat with different seeds and subsets to estimate noise, and use several downstream tasks.',
          'Inspect what is removed, and confirm on a larger model before adopting it.',
        ],
        'What are the limits of ablations with small models?',
        'Small models may not show effects that appear at scale, benchmark-driven choices can overfit to those benchmarks, and the runs are still noisy. I would look for consistent direction across sizes and tasks, and watch for a step that helps the benchmark while harming other uses.',
      ],
      [
        'Why did global deduplication hurt FineWeb?',
        [
          'It removed copies of widely repeated, mostly decent pages, and what remained was disproportionately junk.',
          'The benefit came from very large clusters, not the small ones.',
          'Per-snapshot deduplication kept those benefits without the selection effect.',
        ],
        'What does this say about assumptions in data work?',
        'A step that sounds obviously good is still a filter that decides what remains, so it must be tested against the outcome and not against intuition. It is also a reminder to look at samples of what was kept and removed, since that inspection revealed the cause.',
      ],
    ],
  ),
  lesson(
    'quality-filtering',
    'Filtering: heuristics and learned quality',
    'Deduplication and filtering',
    [
      'fineweb:3.3',
      'fineweb:3.5',
      'fineweb:3.6',
      'fineweb:3.7',
      'fineweb:4',
      'data-papers:refinedweb',
      'data-papers:dclm',
      'huyen:clean',
    ],
    [
      'Heuristic filters and how thresholds are chosen',
      'Model-based filters such as FineWeb-Edu and DCLM',
      'What filters do to coverage and bias',
    ],
    'Filtering decides what remains after the crawl. The first layer is heuristic and cheap: URL blocklists, a language classifier (FineWeb kept English with a fastText score of at least 0.65), repetition and quality rules such as MassiveText’s, and line-level rules such as C4’s. FineWeb then designed further heuristics systematically: it measured over 50 statistics, from line length to the share of lines ending with punctuation, on a better and a worse version of a snapshot, its individually and globally deduplicated versions, looked for metrics whose distributions differed, and set thresholds where the low-quality data was more frequent. It found 16 candidate filters, tested them by ablation and kept the three that helped most. Each stage raised scores, and personal email and IP addresses were anonymized for the release.\n\nThe second layer is learned. FineWeb-Edu used Llama-3-70B-Instruct to score 460,000 pages for educational value from 0 to 5, trained a classifier on those scores, and kept pages scoring at least 3: 1.3 trillion tokens that outperformed all openly accessible web-based datasets on knowledge and reasoning benchmarks such as MMLU, ARC and OpenBookQA. DCLM, a controlled benchmark for data curation, concluded that model-based filtering is key to a high-quality set, and its baseline reached 64 percent on MMLU with a 7B model and 2.6 trillion tokens. RefinedWeb showed before that that properly filtered and deduplicated web data alone can beat mixtures with curated sources. Filters are opinions, however: an educational classifier shrinks coverage of chat, dialects and creative text, can favour some groups’ writing, and improves what its benchmark measures. Report what was removed, by topic and language, and not only the score gain.',
    'A sieve with fixed holes catches stones. A person who has read a lot can pick good pages, but keeps the kind they like. Use both, and look at what falls through.',
    'Share of lines ending with punctuation: in FineWeb’s comparison the better data had more documents at high values and the worse data far more below 0.12. A threshold of 0.12 therefore removes much of the bad data and little of the good, and it became one of the three filters that survived the ablations.',
    [
      'Apply cheap rule-based filters first and log how much each removes.',
      'Set thresholds from the distributions of good and bad data and test by ablation.',
      'Use a learned quality filter for the rest, and audit what it removes by topic and group.',
    ],
    'Tuning filters until the benchmark rises. The filter then learns the benchmark’s preferences, and abilities that it does not measure quietly disappear from the corpus.',
    [
      [
        'How did FineWeb-Edu choose which pages to keep?',
        [
          'A classifier trained on an LLM’s quality scores',
          'A list of sites chosen by a panel of experts',
          'The pages that were copied most often online',
        ],
        0,
        'Llama-3-70B-Instruct scored 460,000 pages; a classifier trained on the scores selected pages at 3 or above.',
      ],
      [
        'How did FineWeb set thresholds for its heuristics?',
        [
          'Where bad data becomes more frequent than good data on the metric',
          'Where the metric has its median over the entire set of documents',
          'Where the first document violates a rule written by the authors',
        ],
        0,
        'It compared distributions from better and worse versions of a snapshot, then ran ablations.',
      ],
      [
        'What is a risk of learned quality filters?',
        [
          'They shrink coverage and favour what their training labels liked',
          'They always remove the same amount of text from every website',
          'They cannot be applied to more than one language at any time',
        ],
        0,
        'Filters encode a preference, so dialects, informal text and other topics may be removed.',
      ],
    ],
    [
      [
        'How would you build a data-filtering pipeline for web text?',
        [
          'Start with URL, language, repetition and boilerplate rules and deduplicate per snapshot.',
          'Add heuristics with thresholds chosen from distributions and tested by training small models.',
          'Train a quality classifier on LLM or human labels, then set its threshold by ablation.',
          'Audit what each stage removed by topic, language and group, and remove personal data.',
        ],
        'How do you choose the threshold of a quality classifier?',
        'Train models on several thresholds with the same token budget and look at several benchmarks, not just the one it resembles. FineWeb-Edu chose a minimum score of 3 as the best trade-off between knowledge benchmarks and HellaSwag, which a stricter threshold would have harmed.',
      ],
      [
        'What would you report about a filtered corpus so that others can trust it?',
        [
          'The rules, thresholds and model prompts, with how much each removed.',
          'Before-and-after distributions by topic, language, source and length.',
          'Ablation results with seeds, and known biases and personal-data handling.',
        ],
        'Why is a single headline benchmark improvement insufficient?',
        'Because a filter can overfit the benchmark, reduce coverage of other uses and change who is represented. A range of tasks, long-tail checks, an audit of removed data and, where possible, human evaluation show whether the improvement is general.',
      ],
    ],
  ),
];
