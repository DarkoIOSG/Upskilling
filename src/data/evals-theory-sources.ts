import type { TheoryBook, TheoryReading } from '../lib/theory-types';

// Every URL was checked when this track was written (November 2026).
// AI Engineering is a paid book. Its units are mapped by printed page from the
// table of contents the author publishes on GitHub; the book’s own text was not
// read, so lessons attribute to it only what the author’s public chapter
// summaries say. The key papers link straight to the page in the arXiv PDF.
export const AIE_TOC = 'https://github.com/chiphuyen/aie-book/blob/main/ToC.md';
const pdfPage = (id: string, page: number) => `https://arxiv.org/pdf/${id}#page=${page}`;
const ARXIV_LICENCES = 'https://info.arxiv.org/help/license/index.html';

const keyNames: Record<string, string> = {
  mtbench: 'MT-Bench',
  errorbars: 'Adding Error Bars',
  illusion: 'Leaderboard Illusion',
  gsm1k: 'GSM1k',
  lee: 'Deduplicating Training Data',
  fineweb: 'FineWeb',
};
const keyPaper = (
  id: string,
  title: string,
  authors: string,
  arxiv: string,
  description: string,
): TheoryBook => ({
  id,
  kind: 'reference',
  eyebrow: 'KEY PAPER · FREE ON ARXIV',
  title,
  authors,
  url: `https://arxiv.org/abs/${arxiv}`,
  description,
  license: 'Free to read on arXiv. Copyright stays with the authors.',
  licenseUrl: ARXIV_LICENCES,
  licenseLabel: 'arXiv licences',
  short: keyNames[id],
  linkLabel: 'Read the paper',
});
const paperGroup = (
  id: string,
  title: string,
  authors: string,
  url: string,
  description: string,
  linkLabel: string,
  license = 'Free to read on arXiv. Copyright stays with the authors.',
): TheoryBook => ({
  id,
  kind: 'reference',
  title,
  authors,
  url,
  description,
  license,
  licenseUrl: ARXIV_LICENCES,
  licenseLabel: 'arXiv licences',
  short: 'Paper',
  linkLabel,
});

export const evalsBooks: TheoryBook[] = [
  {
    id: 'huyen',
    kind: 'book',
    eyebrow: 'CORE TEXT · PAID BOOK',
    title: 'AI Engineering',
    authors: 'Chip Huyen · O’Reilly · 2025',
    url: 'https://huyenchip.com/books/',
    description:
      'The main text for this track. Chapters 3 and 4 cover evaluation methodology and evaluating AI systems; chapter 8 covers dataset engineering. Sections are mapped by printed page, and each link opens the author’s public table of contents. The author also publishes chapter summaries and study notes free on GitHub.',
    license:
      'A paid, copyrighted book. The table of contents, chapter summaries and study notes are public on the author’s GitHub; the app links to them and uses original explanations and questions.',
    licenseUrl: 'https://github.com/chiphuyen/aie-book',
    licenseLabel: 'Book resources on GitHub',
    short: 'Huyen',
    linkLabel: 'About the book',
  },
  keyPaper(
    'mtbench',
    'Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena',
    'Lianmin Zheng, Wei-Lin Chiang, Ying Sheng and others · 2023',
    '2306.05685',
    'The study that made LLM judges standard practice: it measures position and verbosity bias and weak grading of maths, tests fixes such as swapping positions and reference answers, and finds agreement with humans comparable to human–human agreement.',
  ),
  keyPaper(
    'errorbars',
    'Adding Error Bars to Evals: A Statistical Approach to Language Model Evaluations',
    'Evan Miller · Anthropic · 2024',
    '2411.00640',
    'Treats eval questions as a sample from a larger population: standard errors, clustered questions, resampling, paired comparison of two models and power analysis, each with a formula and a recommendation.',
  ),
  keyPaper(
    'illusion',
    'The Leaderboard Illusion',
    'Shivalika Singh, Yiyang Nan, Alex Wang and others · 2025',
    '2504.20879',
    'A study of Chatbot Arena: private testing of many variants with selective disclosure, unequal access to data and the resulting inflation of scores — the multiple-testing problem on a leaderboard.',
  ),
  keyPaper(
    'gsm1k',
    'A Careful Examination of Large Language Model Performance on Grade School Arithmetic',
    'Hugh Zhang, Jeff Da, Dean Lee and others · Scale AI · 2024',
    '2405.00332',
    'A new set of problems written to mirror GSM8k, used to measure how much of a model’s GSM8k score survives on questions it cannot have seen.',
  ),
  keyPaper(
    'lee',
    'Deduplicating Training Data Makes Language Models Better',
    'Katherine Lee, Daphne Ippolito, Andrew Nystrom and others · 2021',
    '2107.06499',
    'Exact substring and MinHash deduplication of language-model corpora, how much train–test overlap they reveal, and a tenfold drop in verbatim memorized output.',
  ),
  keyPaper(
    'fineweb',
    'The FineWeb Datasets: Decanting the Web for the Finest Text Data at Scale',
    'Guilherme Penedo, Hynek Kydlíček, Loubna Ben allal and others · Hugging Face · 2024',
    '2406.17557',
    'A 15-trillion-token web dataset built in the open: each filtering and deduplication choice is justified by training small models on the result, including the surprise that global deduplication did not help.',
  ),
  paperGroup(
    'contamination-papers',
    'Papers: contamination',
    'Yang · Golchin and Surdeanu · White',
    'https://arxiv.org/abs/2311.04850',
    'Why n-gram decontamination misses rephrased test items, how to detect contamination through a model’s own completions, and a benchmark refreshed with recent questions.',
    'Read “Rethinking benchmark and contamination”',
  ),
  paperGroup(
    'judge-papers',
    'Papers: judge biases',
    'Wang · Dubois · Panickssery · Verga',
    'https://arxiv.org/abs/2305.17926',
    'Order effects and how to calibrate for them, regression control for length, self-preference and self-recognition, and panels of smaller judges.',
    'Read “LLMs are not fair evaluators”',
  ),
  paperGroup(
    'stats-papers',
    'Papers: statistics and overfitting the eval',
    'Dror · Card · Dodge · Dwork · Blum and Hardt · Recht · Bailey and López de Prado',
    'https://arxiv.org/abs/2010.06595',
    'Choosing a significance test, statistical power, reporting tuning effort, reusing a holdout safely, reliable leaderboards, what re-created test sets showed, and the finance literature on backtest overfitting.',
    'Read “With little power comes great responsibility”',
    'Free on arXiv and the ACL Anthology; the two finance papers link to their DOI pages. Copyright stays with the authors.',
  ),
  paperGroup(
    'synthetic-papers',
    'Papers: synthetic data',
    'Wang · Xu · Xu · Ge · Gunasekar · Shumailov · Gerstgrasser',
    'https://arxiv.org/abs/2212.10560',
    'Generating instructions from seeds, by evolution, from an empty chat template and from personas; textbook-style synthetic pretraining data; and when training on generated data collapses.',
    'Read “Self-Instruct”',
  ),
  paperGroup(
    'data-papers',
    'Papers: deduplication, memorization and filtering',
    'Carlini · Abbas · Penedo · Li',
    'https://arxiv.org/abs/2202.07646',
    'What makes models memorize, removing semantic duplicates with embeddings, building a corpus from filtered web data alone, and a controlled benchmark for data filtering.',
    'Read “Quantifying memorization”',
  ),
];

// [id, chapter, section, printed page]
const huyenUnits: [string, string, string, number][] = [
  ['challenges', 'Evaluation Methodology', 'Challenges of Evaluating Foundation Models', 114],
  ['exact', 'Evaluation Methodology', 'Exact Evaluation', 125],
  ['functional', 'Evaluation Methodology', 'Functional Correctness', 126],
  ['similarity', 'Evaluation Methodology', 'Similarity Measurements Against Reference Data', 127],
  ['judge', 'Evaluation Methodology', 'AI as a Judge', 136],
  ['judge-how', 'Evaluation Methodology', 'How to Use AI as a Judge', 138],
  ['judge-limits', 'Evaluation Methodology', 'Limitations of AI as a Judge', 141],
  ['judge-models', 'Evaluation Methodology', 'What Models Can Act as Judges?', 145],
  ['comparative', 'Evaluation Methodology', 'Ranking Models with Comparative Evaluation', 148],
  ['criteria', 'Evaluate AI Systems', 'Evaluation Criteria', 160],
  ['selection', 'Evaluate AI Systems', 'Model Selection', 179],
  ['benchmarks', 'Evaluate AI Systems', 'Navigate Public Benchmarks', 191],
  ['pipeline', 'Evaluate AI Systems', 'Design Your Evaluation Pipeline', 200],
  ['curation', 'Dataset Engineering', 'Data Curation', 365],
  ['quality', 'Dataset Engineering', 'Data Quality', 368],
  ['coverage', 'Dataset Engineering', 'Data Coverage', 370],
  ['quantity', 'Dataset Engineering', 'Data Quantity', 372],
  ['why-synthesis', 'Dataset Engineering', 'Why Data Synthesis', 381],
  ['ai-synthesis', 'Dataset Engineering', 'AI-Powered Data Synthesis', 386],
  ['distillation', 'Dataset Engineering', 'Model Distillation', 395],
  ['inspect', 'Dataset Engineering', 'Inspect Data', 397],
  ['dedup', 'Dataset Engineering', 'Deduplicate Data', 399],
  ['clean', 'Dataset Engineering', 'Clean and Filter Data', 401],
];

export const evalsArxivIds: Record<string, string> = {
  mtbench: '2306.05685',
  errorbars: '2411.00640',
  illusion: '2504.20879',
  gsm1k: '2405.00332',
  lee: '2107.06499',
  fineweb: '2406.17557',
};

// [paper, section, title, PDF page]
const keySections: [string, string, string, number][] = [
  ['mtbench', '3.1', 'Types of LLM-as-a-Judge', 4],
  ['mtbench', '3.3', 'Limitations of LLM-as-a-Judge', 4],
  ['mtbench', '3.4', 'Addressing limitations', 6],
  ['mtbench', '4.2', 'High agreement between GPT-4 and humans', 7],
  ['errorbars', '2.1', 'Independent questions', 2],
  ['errorbars', '2.2', 'Clustered questions', 4],
  ['errorbars', '3.1', 'Resampling', 5],
  ['errorbars', '3.2', 'Next-token probabilities', 6],
  ['errorbars', '3.3', 'Don’t touch the thermostat!', 6],
  ['errorbars', '4.1', 'Unpaired analysis', 7],
  ['errorbars', '4.2', 'Paired analysis', 7],
  ['errorbars', '5', 'Power analysis', 9],
  ['illusion', '2.1', 'Introduction to the Arena Score', 8],
  ['illusion', '3.1', 'Preferred providers frequently use private testing', 10],
  ['illusion', '3.2', 'Simulated experiments on private testing and retraction', 12],
  ['illusion', '3.3', 'Real-world Chatbot Arena experiment', 14],
  ['illusion', '4.2', 'Risk of potential overfitting', 17],
  ['illusion', '6', 'Recommendations and guidelines for improving leaderboards', 26],
  ['gsm1k', '3', 'GSM1k', 3],
  ['gsm1k', '5', 'Analysis', 7],
  ['gsm1k', '5.1', 'Some model families are systematically overfit', 7],
  ['gsm1k', '5.3', 'Overfit models are still capable of reasoning', 8],
  ['lee', '4.1', 'Exact substring duplication', 3],
  ['lee', '4.2', 'Approximate matching with MinHash', 4],
  ['lee', '5.3', 'Train/test set leakage', 6],
  ['lee', '6.1', 'Model perplexity', 6],
  ['lee', '6.2', 'Generated text', 7],
  ['fineweb', '3.1', 'Experimental setup', 3],
  ['fineweb', '3.3', 'Base filtering', 4],
  ['fineweb', '3.4', 'Deduplication', 4],
  ['fineweb', '3.5', 'Adding C4’s filters', 6],
  ['fineweb', '3.6', 'Developing additional heuristic filters', 7],
  ['fineweb', '3.7', 'The final FineWeb dataset', 7],
  ['fineweb', '4', 'FineWeb-Edu', 8],
];

// [group, id, label, url]
const papers: [string, string, string, string][] = [
  [
    'contamination-papers',
    'rephrased',
    'Yang et al. 2023 · Rethinking benchmark and contamination with rephrased samples',
    'https://arxiv.org/abs/2311.04850',
  ],
  [
    'contamination-papers',
    'time-travel',
    'Golchin and Surdeanu 2023 · Time travel in LLMs: tracing data contamination',
    'https://arxiv.org/abs/2308.08493',
  ],
  [
    'contamination-papers',
    'livebench',
    'White et al. 2024 · LiveBench: a contamination-limited benchmark',
    'https://arxiv.org/abs/2406.19314',
  ],
  [
    'judge-papers',
    'fair-evaluators',
    'Wang et al. 2023 · Large language models are not fair evaluators',
    'https://arxiv.org/abs/2305.17926',
  ],
  [
    'judge-papers',
    'length-controlled',
    'Dubois et al. 2024 · Length-controlled AlpacaEval',
    'https://arxiv.org/abs/2404.04475',
  ],
  [
    'judge-papers',
    'self-preference',
    'Panickssery et al. 2024 · LLM evaluators recognize and favor their own generations',
    'https://arxiv.org/abs/2404.13076',
  ],
  [
    'judge-papers',
    'juries',
    'Verga et al. 2024 · Replacing judges with juries',
    'https://arxiv.org/abs/2404.18796',
  ],
  [
    'stats-papers',
    'significance-tests',
    'Dror et al. 2018 · The hitchhiker’s guide to testing statistical significance in NLP',
    'https://aclanthology.org/P18-1128/',
  ],
  [
    'stats-papers',
    'power',
    'Card et al. 2020 · With little power comes great responsibility',
    'https://arxiv.org/abs/2010.06595',
  ],
  [
    'stats-papers',
    'show-your-work',
    'Dodge et al. 2019 · Show your work: improved reporting of experimental results',
    'https://arxiv.org/abs/1909.03004',
  ],
  [
    'stats-papers',
    'reusable-holdout',
    'Dwork et al. 2015 · Generalization in adaptive data analysis and holdout reuse',
    'https://arxiv.org/abs/1506.02629',
  ],
  [
    'stats-papers',
    'ladder',
    'Blum and Hardt 2015 · The Ladder: a reliable leaderboard for ML competitions',
    'https://arxiv.org/abs/1502.04585',
  ],
  [
    'stats-papers',
    'imagenet-v2',
    'Recht et al. 2019 · Do ImageNet classifiers generalize to ImageNet?',
    'https://arxiv.org/abs/1902.10811',
  ],
  [
    'stats-papers',
    'deflated-sharpe',
    'Bailey and López de Prado 2014 · The deflated Sharpe ratio',
    'https://doi.org/10.2139/ssrn.2460551',
  ],
  [
    'stats-papers',
    'pbo',
    'Bailey et al. 2015 · The probability of backtest overfitting',
    'https://doi.org/10.2139/ssrn.2326253',
  ],
  [
    'synthetic-papers',
    'self-instruct',
    'Wang et al. 2022 · Self-Instruct: aligning language models with self-generated instructions',
    'https://arxiv.org/abs/2212.10560',
  ],
  [
    'synthetic-papers',
    'evol-instruct',
    'Xu et al. 2023 · WizardLM: Evol-Instruct',
    'https://arxiv.org/abs/2304.12244',
  ],
  [
    'synthetic-papers',
    'magpie',
    'Xu et al. 2024 · Magpie: alignment data from aligned LLMs with nothing',
    'https://arxiv.org/abs/2406.08464',
  ],
  [
    'synthetic-papers',
    'personas',
    'Ge et al. 2024 · Scaling synthetic data creation with 1,000,000,000 personas',
    'https://arxiv.org/abs/2406.20094',
  ],
  [
    'synthetic-papers',
    'phi',
    'Gunasekar et al. 2023 · Textbooks are all you need',
    'https://arxiv.org/abs/2306.11644',
  ],
  [
    'synthetic-papers',
    'collapse',
    'Shumailov et al. 2023 · The curse of recursion: training on generated data',
    'https://arxiv.org/abs/2305.17493',
  ],
  [
    'synthetic-papers',
    'accumulate',
    'Gerstgrasser et al. 2024 · Is model collapse inevitable?',
    'https://arxiv.org/abs/2404.01413',
  ],
  [
    'data-papers',
    'memorization',
    'Carlini et al. 2022 · Quantifying memorization across neural language models',
    'https://arxiv.org/abs/2202.07646',
  ],
  [
    'data-papers',
    'semdedup',
    'Abbas et al. 2023 · SemDeDup: semantic deduplication',
    'https://arxiv.org/abs/2303.09540',
  ],
  [
    'data-papers',
    'refinedweb',
    'Penedo et al. 2023 · The RefinedWeb dataset',
    'https://arxiv.org/abs/2306.01116',
  ],
  ['data-papers', 'dclm', 'Li et al. 2024 · DataComp-LM', 'https://arxiv.org/abs/2406.11794'],
];

export const evalsReadings: TheoryReading[] = [
  ...huyenUnits.map(([id, chapter, section, page]): TheoryReading => ({
    id: `huyen:${id}`,
    book: 'huyen',
    label: `${chapter} · ${section} · p. ${page}`,
    url: AIE_TOC,
  })),
  ...keySections.map(([book, section, title, page]): TheoryReading => ({
    id: `${book}:${section}`,
    book,
    label: `${section} · ${title} · p. ${page}`,
    url: pdfPage(evalsArxivIds[book], page),
  })),
  ...papers.map(([book, id, label, url]): TheoryReading => ({
    id: `${book}:${id}`,
    book,
    label,
    url,
  })),
];

export const evalsFurtherReading = [
  {
    title: 'AI Engineering: chapter summaries and study notes',
    authors: 'Chip Huyen',
    url: 'https://github.com/chiphuyen/aie-book',
    why: 'The author’s own free summaries of every chapter, useful before or after reading the evaluation and dataset chapters.',
  },
  {
    title: 'Evaluation guidebook',
    authors: 'Hugging Face',
    url: 'https://github.com/huggingface/evaluation-guidebook',
    why: 'Practical notes from a team that ran a public leaderboard: designing automatic evals, human evaluation and LLM judges.',
  },
  {
    title: 'Your AI product needs evals',
    authors: 'Hamel Husain',
    url: 'https://hamel.dev/blog/posts/evals/',
    why: 'A short, concrete account of building an evaluation system for a product, from unit tests to human review.',
  },
  {
    title: 'DataTrove',
    authors: 'Hugging Face',
    url: 'https://github.com/huggingface/datatrove',
    why: 'The open library used to build FineWeb, with readable implementations of filtering and MinHash deduplication.',
  },
];
