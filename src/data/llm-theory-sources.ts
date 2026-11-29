import type { TheoryBook, TheoryReading } from '../lib/theory-types';

// Every URL was checked when this track was written (November 2026).
// Both books are paid; their authors publish the code for every chapter free on
// GitHub, so mapped units open the official notebook for that chapter.
// Raschka's section numbers and titles come from his chapter notebooks, which
// follow the book. Hands-On Large Language Models is mapped by the chapter
// titles in the authors' repository, with sections named only where the
// chapter notebook shows them; no page numbers are claimed for either book.
// The three key papers link straight to the page in the arXiv PDF.
export const RASCHKA_REPO = 'https://github.com/rasbt/LLMs-from-scratch';
export const RASCHKA_BOOK =
  'https://www.manning.com/books/build-a-large-language-model-from-scratch';
export const HOLM_REPO = 'https://github.com/HandsOnLLM/Hands-On-Large-Language-Models';
const raschkaChapter = (n: number) =>
  `${RASCHKA_REPO}/blob/main/ch0${n}/01_main-chapter-code/ch0${n}.ipynb`;
const raschkaBonus = (path: string) =>
  `${RASCHKA_REPO}/${path.endsWith('.ipynb') ? 'blob' : 'tree'}/main/${path}`;
const holmNotebooks: Record<number, string> = {
  1: 'chapter01/Chapter%201%20-%20Introduction%20to%20Language%20Models.ipynb',
  2: 'chapter02/Chapter%202%20-%20Tokens%20and%20Token%20Embeddings.ipynb',
  3: 'chapter03/Chapter%203%20-%20Looking%20Inside%20LLMs.ipynb',
  6: 'chapter06/Chapter%206%20-%20Prompt%20Engineering.ipynb',
  12: 'chapter12/Chapter%2012%20-%20Fine-tuning%20Generation%20Models.ipynb',
};
const holmChapter = (n: number) => `${HOLM_REPO}/blob/main/${holmNotebooks[n]}`;
const pdfPage = (id: string, page: number) => `https://arxiv.org/pdf/${id}#page=${page}`;
const ARXIV_LICENCES = 'https://info.arxiv.org/help/license/index.html';

export const llmBooks: TheoryBook[] = [
  {
    id: 'raschka',
    kind: 'book',
    eyebrow: 'PAID BOOK · FREE CODE NOTEBOOKS',
    title: 'Build a Large Language Model (From Scratch)',
    authors: 'Sebastian Raschka · Manning · 2024',
    url: RASCHKA_REPO,
    description:
      'The main text. It builds a GPT model step by step, from the tokenizer and attention through the transformer block to pre-training, decoding and instruction fine-tuning, so every idea in this track appears as working code. Each mapped section opens the official notebook for its chapter, and the repository’s bonus notebooks cover the KV cache, grouped-query attention and the move from GPT to Llama with RoPE. This track teaches the concepts; follow the notebooks when you want to implement them.',
    license:
      'A paid Manning book. The author publishes all of its code, with bonus material, free on GitHub under an Apache 2.0 licence. The app links to it and uses original explanations and questions.',
    licenseUrl: RASCHKA_BOOK,
    licenseLabel: 'Publisher page',
    short: 'Raschka',
    linkLabel: 'Open the free code notebooks',
  },
  {
    id: 'holm',
    kind: 'book',
    eyebrow: 'PAID BOOK · FREE CODE NOTEBOOKS',
    title: 'Hands-On Large Language Models',
    authors: 'Jay Alammar and Maarten Grootendorst · O’Reilly · 2024',
    url: HOLM_REPO,
    description:
      'The visual companion, with almost 300 figures building intuition for tokens and embeddings, what happens inside a transformer LLM, sampling, the KV cache and fine-tuning. Chapters are mapped by the titles in the authors’ repository, with sections named where the chapter notebooks show them.',
    license:
      'A paid O’Reilly book. The authors publish the code for every chapter free on GitHub under an Apache 2.0 licence. Linked, not reproduced.',
    licenseUrl: 'https://www.llm-book.com/',
    licenseLabel: 'Book website',
    short: 'Hands-On',
    linkLabel: 'Open the free code notebooks',
  },
  {
    id: 'transformer',
    kind: 'reference',
    eyebrow: 'KEY PAPER · FREE ON ARXIV',
    title: 'Attention Is All You Need',
    authors:
      'Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones, Aidan N. Gomez, Łukasz Kaiser and Illia Polosukhin · 2017',
    url: 'https://arxiv.org/abs/1706.03762',
    description:
      'The paper that introduced the transformer: scaled dot-product and multi-head attention, sinusoidal positional encodings and the case for dropping recurrence. It was written for translation with an encoder and a decoder; GPT-style models keep the decoder half.',
    license: 'Free to read on arXiv. Copyright stays with the authors.',
    licenseUrl: ARXIV_LICENCES,
    licenseLabel: 'arXiv licences',
    short: 'Transformer',
    linkLabel: 'Read the paper',
  },
  {
    id: 'chinchilla',
    kind: 'reference',
    eyebrow: 'KEY PAPER · FREE ON ARXIV',
    title: 'Training Compute-Optimal Large Language Models',
    authors: 'Jordan Hoffmann, Sebastian Borgeaud, Arthur Mensch and others · DeepMind · 2022',
    url: 'https://arxiv.org/abs/2203.15556',
    description:
      'The Chinchilla paper: for a fixed compute budget, grow model size and training data together. It changed how large models were trained, and it is the starting point for later decisions about model size, including Llama 3’s.',
    license: 'Free to read on arXiv. Copyright stays with the authors.',
    licenseUrl: ARXIV_LICENCES,
    licenseLabel: 'arXiv licences',
    short: 'Chinchilla',
    linkLabel: 'Read the paper',
  },
  {
    id: 'llama3',
    kind: 'reference',
    eyebrow: 'KEY PAPER · FREE ON ARXIV',
    title: 'The Llama 3 Herd of Models',
    authors: 'Llama Team, AI @ Meta · 2024',
    url: 'https://arxiv.org/abs/2407.21783',
    description:
      'A detailed modern recipe from end to end: a 128K-token vocabulary, RoPE with a base of 500,000, grouped-query attention, data curation and mixing, scaling laws, long-context training, post-training with supervised fine-tuning and DPO, and FP8 inference. The paper runs to 92 pages; the mapped sections are the ones this track draws on.',
    license: 'Free to read on arXiv. Copyright stays with the authors.',
    licenseUrl: ARXIV_LICENCES,
    licenseLabel: 'arXiv licences',
    short: 'Llama 3',
    linkLabel: 'Read the paper',
  },
  {
    id: 'attention-papers',
    kind: 'reference',
    title: 'Papers: attention and the transformer block',
    authors: 'Bahdanau · Dao · Shazeer · Olsson · Michel · Beltagy · Kaplan',
    url: 'https://arxiv.org/abs/2205.14135',
    description:
      'Where attention came from, why FlashAttention is fast, gated feed-forward layers, what attention heads learn, and where the compute in a transformer goes.',
    license: 'Free to read on arXiv. Copyright stays with the authors.',
    licenseUrl: ARXIV_LICENCES,
    licenseLabel: 'arXiv licences',
    short: 'Paper',
    linkLabel: 'Read the FlashAttention paper',
  },
  {
    id: 'position-papers',
    kind: 'reference',
    title: 'Papers: positional encodings and long context',
    authors: 'Su · Press · Chen · Peng · Liu',
    url: 'https://arxiv.org/abs/2104.09864',
    description:
      'RoPE itself, ALiBi, the two main ways of extending a RoPE model’s context window, and the evidence that models use the middle of long contexts poorly.',
    license: 'Free to read on arXiv. Copyright stays with the authors.',
    licenseUrl: ARXIV_LICENCES,
    licenseLabel: 'arXiv licences',
    short: 'Paper',
    linkLabel: 'Read the RoPE paper',
  },
  {
    id: 'token-papers',
    kind: 'reference',
    title: 'Papers: tokenization and training objectives',
    authors:
      'Sennrich · Radford · Kudo · Petrov · Land · Press · Devlin · Brown · Ouyang · Rafailov',
    url: 'https://arxiv.org/abs/1508.07909',
    description:
      'Subword tokenization and its failure modes, weight tying, masked and causal language modelling, in-context learning, and the post-training methods that turn a base model into an assistant.',
    license: 'Free to read on arXiv or from OpenAI. Copyright stays with the authors.',
    licenseUrl: ARXIV_LICENCES,
    licenseLabel: 'arXiv licences',
    short: 'Paper',
    linkLabel: 'Read the BPE paper',
  },
  {
    id: 'decoding-papers',
    kind: 'reference',
    title: 'Papers: decoding and serving',
    authors: 'Holtzman · Fan · Nguyen · Willard · Shazeer · Ainslie · Kwon · Pope · Leviathan',
    url: 'https://arxiv.org/abs/1904.09751',
    description:
      'Why maximizing probability produces poor text, top-k, nucleus and min-p sampling, grammar-constrained generation, and the inference work behind the KV cache: multi-query and grouped-query attention, paged memory and speculative decoding.',
    license: 'Free to read on arXiv. Copyright stays with the authors.',
    licenseUrl: ARXIV_LICENCES,
    licenseLabel: 'arXiv licences',
    short: 'Paper',
    linkLabel: 'Read the nucleus sampling paper',
  },
  {
    id: 'logprob-papers',
    kind: 'reference',
    title: 'Papers: log-probs and calibration',
    authors: 'Guo · Kadavath · OpenAI · Kuhn · Holtzman',
    url: 'https://arxiv.org/abs/2207.05221',
    description:
      'What calibrated probabilities mean, how well language models know what they know, how post-training changes that, and how to score answers fairly with log-probs.',
    license: 'Free to read on arXiv. Copyright stays with the authors.',
    licenseUrl: ARXIV_LICENCES,
    licenseLabel: 'arXiv licences',
    short: 'Paper',
    linkLabel: 'Read “Language models (mostly) know what they know”',
  },
];

// Raschka: [section, title] for the main chapters, from the chapter notebooks.
const raschkaSections: [string, string][] = [
  ['2.1', 'Understanding word embeddings'],
  ['2.2', 'Tokenizing text'],
  ['2.3', 'Converting tokens into token IDs'],
  ['2.4', 'Adding special context tokens'],
  ['2.5', 'Byte pair encoding'],
  ['2.6', 'Data sampling with a sliding window'],
  ['2.7', 'Creating token embeddings'],
  ['2.8', 'Encoding word positions'],
  ['3.1', 'The problem with modeling long sequences'],
  ['3.2', 'Capturing data dependencies with attention mechanisms'],
  ['3.3', 'Attending to different parts of the input with self-attention'],
  ['3.4', 'Implementing self-attention with trainable weights'],
  ['3.5', 'Hiding future words with causal attention'],
  ['3.6', 'Extending single-head attention to multi-head attention'],
  ['4.1', 'Coding an LLM architecture'],
  ['4.2', 'Normalizing activations with layer normalization'],
  ['4.3', 'Implementing a feed forward network with GELU activations'],
  ['4.4', 'Adding shortcut connections'],
  ['4.5', 'Connecting attention and linear layers in a transformer block'],
  ['4.6', 'Coding the GPT model'],
  ['4.7', 'Generating text'],
  ['5.1', 'Evaluating generative text models (5.1.2 covers cross-entropy and perplexity)'],
  ['5.2', 'Training an LLM'],
  ['5.3', 'Decoding strategies to control randomness (temperature and top-k)'],
];

// Raschka chapters without numbered sections here, and the repository's bonus
// notebooks: [id, label, url].
const raschkaExtras: [string, string, string][] = [
  ['1', 'Chapter 1 · Understanding large language models (no code)', RASCHKA_BOOK],
  ['7', 'Chapter 7 · Fine-tuning to follow instructions', raschkaChapter(7)],
  [
    'embedding-vs-linear',
    'Bonus · Embedding layers versus linear layers',
    raschkaBonus('ch02/03_bonus_embedding-vs-matmul'),
  ],
  ['bpe', 'Bonus · A BPE tokenizer from scratch', raschkaBonus('ch02/05_bpe-from-scratch')],
  [
    'mha',
    'Bonus · Comparing efficient multi-head attention implementations',
    raschkaBonus('ch03/02_bonus_efficient-multihead-attention/mha-implementations.ipynb'),
  ],
  ['kv-cache', 'Bonus · Adding a KV cache', raschkaBonus('ch04/03_kv-cache')],
  ['gqa', 'Bonus · Grouped-query attention', raschkaBonus('ch04/04_gqa')],
  ['mla', 'Bonus · Multi-head latent attention', raschkaBonus('ch04/05_mla')],
  ['swa', 'Bonus · Sliding window attention', raschkaBonus('ch04/06_swa')],
  [
    'llama',
    'Bonus · Converting GPT to Llama 2: RMSNorm, SiLU and RoPE',
    raschkaBonus('ch05/07_gpt_to_llama/converting-gpt-to-llama2.ipynb'),
  ],
  [
    'llama3',
    'Bonus · Llama 2 to Llama 3: modified RoPE and grouped-query attention',
    raschkaBonus('ch05/07_gpt_to_llama/converting-llama2-to-llama3.ipynb'),
  ],
  [
    'extend',
    'Bonus · Extending the tiktoken BPE tokenizer with new tokens',
    raschkaBonus('ch05/09_extending-tokenizers/extend-tiktoken.ipynb'),
  ],
];

// Hands-On Large Language Models: [id, chapter, label].
const holmUnits: [string, number, string][] = [
  ['1', 1, 'Chapter 1 · Introduction to Language Models'],
  ['2.tokenizers', 2, 'Chapter 2 · Tokens and Embeddings · Comparing trained LLM tokenizers'],
  [
    '2.embeddings',
    2,
    'Chapter 2 · Tokens and Embeddings · Contextualized word embeddings from a language model',
  ],
  ['3', 3, 'Chapter 3 · Looking Inside Transformer LLMs'],
  ['3.io', 3, 'Chapter 3 · The inputs and outputs of a trained transformer LLM'],
  [
    '3.sampling',
    3,
    'Chapter 3 · Choosing a single token from the probability distribution (sampling / decoding)',
  ],
  ['3.kv', 3, 'Chapter 3 · Speeding up generation by caching keys and values'],
  ['6', 6, 'Chapter 6 · Prompt Engineering (temperature and top_p)'],
  ['6.grammar', 6, 'Chapter 6 · Prompt Engineering · Grammar: constrained sampling'],
  ['12.sft', 12, 'Chapter 12 · Fine-tuning Generation Models · Supervised fine-tuning (SFT)'],
  ['12.pref', 12, 'Chapter 12 · Fine-tuning Generation Models · Preference tuning (PPO/DPO)'],
];

// Sections of the three key papers: [book, section, title, PDF page].
const keySections: [string, string, string, number][] = [
  ['transformer', '3.2.1', 'Scaled dot-product attention', 4],
  ['transformer', '3.2.2', 'Multi-head attention', 4],
  ['transformer', '3.2.3', 'Applications of attention in our model', 5],
  ['transformer', '3.3', 'Position-wise feed-forward networks', 5],
  ['transformer', '3.4', 'Embeddings and softmax', 5],
  ['transformer', '3.5', 'Positional encoding', 6],
  ['transformer', '4', 'Why self-attention', 6],
  ['chinchilla', '3', 'Estimating the optimal parameter/training tokens allocation', 4],
  ['chinchilla', '4', 'Chinchilla', 9],
  ['llama3', '3.1', 'Pre-training data', 4],
  ['llama3', '3.2', 'Model architecture', 6],
  ['llama3', '3.2.1', 'Scaling laws', 7],
  ['llama3', '3.4', 'Training recipe', 14],
  ['llama3', '4', 'Post-training', 15],
  ['llama3', '6', 'Inference', 51],
];
const arxivIds: Record<string, string> = {
  transformer: '1706.03762',
  chinchilla: '2203.15556',
  llama3: '2407.21783',
};
const keyNames: Record<string, string> = {
  transformer: 'Transformer',
  chinchilla: 'Chinchilla',
  llama3: 'Llama 3',
};

// Supporting papers: [book, id, label, url].
const papers: [string, string, string, string][] = [
  [
    'attention-papers',
    'bahdanau',
    'Bahdanau, Cho and Bengio 2014 · Neural machine translation by jointly learning to align and translate',
    'https://arxiv.org/abs/1409.0473',
  ],
  [
    'attention-papers',
    'flash',
    'Dao et al. 2022 · FlashAttention: fast and memory-efficient exact attention with IO-awareness',
    'https://arxiv.org/abs/2205.14135',
  ],
  [
    'attention-papers',
    'glu',
    'Shazeer 2020 · GLU variants improve transformer',
    'https://arxiv.org/abs/2002.05202',
  ],
  [
    'attention-papers',
    'induction',
    'Olsson et al. 2022 · In-context learning and induction heads',
    'https://arxiv.org/abs/2209.11895',
  ],
  [
    'attention-papers',
    'sixteen-heads',
    'Michel, Levy and Neubig 2019 · Are sixteen heads really better than one?',
    'https://arxiv.org/abs/1905.10650',
  ],
  [
    'attention-papers',
    'longformer',
    'Beltagy, Peters and Cohan 2020 · Longformer: the long-document transformer',
    'https://arxiv.org/abs/2004.05150',
  ],
  [
    'attention-papers',
    'kaplan',
    'Kaplan et al. 2020 · Scaling laws for neural language models (section 2.1, compute per token)',
    'https://arxiv.org/pdf/2001.08361#page=7',
  ],
  [
    'position-papers',
    'rope',
    'Su et al. 2021 · RoFormer: enhanced transformer with rotary position embedding',
    'https://arxiv.org/abs/2104.09864',
  ],
  [
    'position-papers',
    'alibi',
    'Press, Smith and Lewis 2021 · Train short, test long: attention with linear biases (ALiBi)',
    'https://arxiv.org/abs/2108.12409',
  ],
  [
    'position-papers',
    'interpolation',
    'Chen et al. 2023 · Extending context window of large language models via positional interpolation',
    'https://arxiv.org/abs/2306.15595',
  ],
  [
    'position-papers',
    'yarn',
    'Peng et al. 2023 · YaRN: efficient context window extension of large language models',
    'https://arxiv.org/abs/2309.00071',
  ],
  [
    'position-papers',
    'lost-middle',
    'Liu et al. 2023 · Lost in the middle: how language models use long contexts',
    'https://arxiv.org/abs/2307.03172',
  ],
  [
    'token-papers',
    'bpe',
    'Sennrich, Haddow and Birch 2015 · Neural machine translation of rare words with subword units',
    'https://arxiv.org/abs/1508.07909',
  ],
  [
    'token-papers',
    'gpt2',
    'Radford et al. 2019 · Language models are unsupervised multitask learners (GPT-2)',
    'https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf',
  ],
  [
    'token-papers',
    'sentencepiece',
    'Kudo and Richardson 2018 · SentencePiece: a simple and language independent subword tokenizer',
    'https://arxiv.org/abs/1808.06226',
  ],
  [
    'token-papers',
    'unfairness',
    'Petrov et al. 2023 · Language model tokenizers introduce unfairness between languages',
    'https://arxiv.org/abs/2305.15425',
  ],
  [
    'token-papers',
    'magikarp',
    'Land and Bartolo 2024 · Fishing for Magikarp: detecting under-trained tokens in LLMs',
    'https://arxiv.org/abs/2405.05417',
  ],
  [
    'token-papers',
    'weight-tying',
    'Press and Wolf 2016 · Using the output embedding to improve language models',
    'https://arxiv.org/abs/1608.05859',
  ],
  [
    'token-papers',
    'bert',
    'Devlin et al. 2018 · BERT: pre-training of deep bidirectional transformers',
    'https://arxiv.org/abs/1810.04805',
  ],
  [
    'token-papers',
    'gpt3',
    'Brown et al. 2020 · Language models are few-shot learners (GPT-3)',
    'https://arxiv.org/abs/2005.14165',
  ],
  [
    'token-papers',
    'instructgpt',
    'Ouyang et al. 2022 · Training language models to follow instructions with human feedback',
    'https://arxiv.org/abs/2203.02155',
  ],
  [
    'token-papers',
    'dpo',
    'Rafailov et al. 2023 · Direct preference optimization: your language model is secretly a reward model',
    'https://arxiv.org/abs/2305.18290',
  ],
  [
    'decoding-papers',
    'nucleus',
    'Holtzman et al. 2019 · The curious case of neural text degeneration (nucleus sampling)',
    'https://arxiv.org/abs/1904.09751',
  ],
  [
    'decoding-papers',
    'top-k',
    'Fan, Lewis and Dauphin 2018 · Hierarchical neural story generation (top-k sampling)',
    'https://arxiv.org/abs/1805.04833',
  ],
  [
    'decoding-papers',
    'min-p',
    'Nguyen et al. 2024 · Turning up the heat: min-p sampling for creative and coherent LLM outputs',
    'https://arxiv.org/abs/2407.01082',
  ],
  [
    'decoding-papers',
    'guided',
    'Willard and Louf 2023 · Efficient guided generation for large language models',
    'https://arxiv.org/abs/2307.09702',
  ],
  [
    'decoding-papers',
    'mqa',
    'Shazeer 2019 · Fast transformer decoding: one write-head is all you need (multi-query attention)',
    'https://arxiv.org/abs/1911.02150',
  ],
  [
    'decoding-papers',
    'gqa',
    'Ainslie et al. 2023 · GQA: training generalized multi-query transformer models',
    'https://arxiv.org/abs/2305.13245',
  ],
  [
    'decoding-papers',
    'paged',
    'Kwon et al. 2023 · Efficient memory management for LLM serving with PagedAttention',
    'https://arxiv.org/abs/2309.06180',
  ],
  [
    'decoding-papers',
    'inference',
    'Pope et al. 2022 · Efficiently scaling transformer inference',
    'https://arxiv.org/abs/2211.05102',
  ],
  [
    'decoding-papers',
    'speculative',
    'Leviathan, Kalman and Matias 2022 · Fast inference from transformers via speculative decoding',
    'https://arxiv.org/abs/2211.17192',
  ],
  [
    'logprob-papers',
    'calibration',
    'Guo et al. 2017 · On calibration of modern neural networks',
    'https://arxiv.org/abs/1706.04599',
  ],
  [
    'logprob-papers',
    'know',
    'Kadavath et al. 2022 · Language models (mostly) know what they know',
    'https://arxiv.org/abs/2207.05221',
  ],
  [
    'logprob-papers',
    'gpt4',
    'OpenAI 2023 · GPT-4 technical report (calibration before and after post-training, pp. 10–11)',
    'https://arxiv.org/pdf/2303.08774#page=10',
  ],
  [
    'logprob-papers',
    'semantic',
    'Kuhn, Gal and Farquhar 2023 · Semantic uncertainty in natural language generation',
    'https://arxiv.org/abs/2302.09664',
  ],
  [
    'logprob-papers',
    'surface-form',
    'Holtzman et al. 2021 · Surface form competition: why the highest probability answer isn’t always right',
    'https://arxiv.org/abs/2104.08315',
  ],
];

export const llmReadings: TheoryReading[] = [
  ...raschkaSections.map(([id, title]): TheoryReading => ({
    id: `raschka:${id}`,
    book: 'raschka',
    label: `${id} · ${title}`,
    url: raschkaChapter(Number(id.split('.')[0])),
  })),
  ...raschkaExtras.map(([id, label, url]): TheoryReading => ({
    id: `raschka:${id}`,
    book: 'raschka',
    label,
    url,
  })),
  ...holmUnits.map(([id, chapter, label]): TheoryReading => ({
    id: `holm:${id}`,
    book: 'holm',
    label,
    url: holmChapter(chapter),
  })),
  ...keySections.map(([book, section, title, page]): TheoryReading => ({
    id: `${book}:${section}`,
    book,
    label: `${keyNames[book]} · ${section} ${title} · p. ${page}`,
    url: pdfPage(arxivIds[book], page),
  })),
  ...papers.map(([book, id, label, url]): TheoryReading => ({
    id: `${book}:${id}`,
    book,
    label,
    url,
  })),
];

export const llmFurtherReading = [
  {
    title: 'The Illustrated Transformer',
    authors: 'Jay Alammar',
    url: 'https://jalammar.github.io/illustrated-transformer/',
    why: 'The well-known visual walkthrough of attention and the transformer, by one of the Hands-On authors.',
  },
  {
    title: 'The Illustrated GPT-2',
    authors: 'Jay Alammar',
    url: 'https://jalammar.github.io/illustrated-gpt2/',
    why: 'Decoder-only models, masked self-attention and generation, drawn step by step.',
  },
  {
    title: 'The Annotated Transformer',
    authors: 'Sasha Rush and others · Harvard NLP',
    url: 'https://nlp.seas.harvard.edu/annotated-transformer/',
    why: 'The original paper, section by section, next to the code that implements it.',
  },
  {
    title: 'Let’s build GPT: from scratch, in code, spelled out',
    authors: 'Andrej Karpathy · video',
    url: 'https://www.youtube.com/watch?v=kCc8FmEb1nY',
    why: 'A two-hour build of a small GPT that makes attention, masking and training concrete.',
  },
  {
    title: 'Let’s build the GPT Tokenizer',
    authors: 'Andrej Karpathy · video',
    url: 'https://www.youtube.com/watch?v=zduSFxRajkE',
    why: 'Byte-level BPE and the tokenizer quirks behind many strange model behaviours.',
  },
];
