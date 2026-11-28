import type { TheoryBook, TheoryReading } from '../lib/theory-types';

// Every URL was checked when this track was written (November 2026).
// Understanding Deep Learning's PDF is a download rather than a page that opens
// in the browser, so its units link to the book's site and name the printed
// page, which the PDF's own page labels match. Bishop's chapters are paywalled;
// their titles and page ranges come from Springer's DOI metadata.
export const UDL_SITE = 'https://udlbook.github.io/udlbook/';
export const UDL_PDF =
  'https://github.com/udlbook/udlbook/releases/download/v5.0.3/UnderstandingDeepLearning_02_09_26_C.pdf';
const bishopChapter = (n: number) => `https://doi.org/10.1007/978-3-031-45468-4_${n}`;
const goodfellow = (page: string) => `https://www.deeplearningbook.org/contents/${page}.html`;

export const dlBooks: TheoryBook[] = [
  {
    id: 'udl',
    kind: 'book',
    title: 'Understanding Deep Learning',
    authors: 'Simon J. D. Prince · MIT Press · 2023',
    url: UDL_PDF,
    description:
      'The main text for this track and the clearest modern account of why deep learning works: backpropagation and initialization, regularization, double descent, residual networks and normalization, and a whole chapter on the open questions of fitting and generalization. The relevant sections are mapped with their printed page numbers.',
    license:
      'The PDF is free from the author under a Creative Commons CC BY-NC-ND licence; the MIT Press holds the copyright. The app links to it and uses original explanations and questions.',
    licenseUrl: UDL_SITE,
    licenseLabel: 'Book website',
    short: 'UDL',
    linkLabel: 'Download the free PDF',
  },
  {
    id: 'bishop',
    kind: 'book',
    eyebrow: 'PUBLISHED BOOK · PAID OR THROUGH A LIBRARY',
    title: 'Deep Learning: Foundations and Concepts',
    authors: 'Christopher M. Bishop and Hugh Bishop · Springer · 2024',
    url: 'https://www.bishopbook.com/',
    description:
      'The more rigorous companion, with a probabilistic framing throughout: networks as probabilistic models, gradient descent, backpropagation and regularization treated with care. Its chapters are mapped by title and page range.',
    license:
      'A paid Springer book, often available through university libraries. The authors’ site offers figures, solutions to exercises and errata. The app links to the chapters and does not reproduce them.',
    licenseUrl: 'https://www.bishopbook.com/',
    licenseLabel: 'Book website',
    short: 'Bishop',
    linkLabel: 'Open the book website',
  },
  {
    id: 'goodfellow',
    kind: 'book',
    eyebrow: 'REFERENCE ONLY · THE 2016 CLASSIC',
    title: 'Deep Learning',
    authors: 'Ian Goodfellow, Yoshua Bengio and Aaron Courville · MIT Press · 2016',
    url: 'https://www.deeplearningbook.org/',
    description:
      'Still the classic reference for regularization and optimization, but written before transformers, modern normalization practice and scaling laws. Use it to look things up, not as the main text.',
    license: 'The authors keep the HTML version free to read online. Linked, not reproduced.',
    licenseUrl: 'https://www.deeplearningbook.org/',
    licenseLabel: 'Read online',
    short: 'Goodfellow',
    linkLabel: 'Read it online',
  },
  {
    id: 'training-papers',
    kind: 'reference',
    title: 'Papers: training deep networks',
    authors: 'Glorot · He · Pascanu · Chen · Baydin and others',
    url: 'https://arxiv.org/abs/1512.03385',
    description:
      'The original sources for initialization, residual connections, exploding gradients, memory-saving backpropagation and automatic differentiation.',
    license: 'Free to read on arXiv or the conference site. Copyright stays with the authors.',
    licenseUrl: 'https://info.arxiv.org/help/license/index.html',
    licenseLabel: 'arXiv licences',
    short: 'Paper',
    linkLabel: 'Read the ResNet paper',
  },
  {
    id: 'norm-papers',
    kind: 'reference',
    title: 'Papers: normalization',
    authors: 'Ioffe and Szegedy · Ba, Kiros and Hinton · Santurkar · Xiong · Zhang and Sennrich',
    url: 'https://arxiv.org/abs/1502.03167',
    description:
      'Batch and layer normalization, the evidence about why they help, RMSNorm, and why the position of the normalization layer in a transformer matters.',
    license: 'Free to read on arXiv. Copyright stays with the authors.',
    licenseUrl: 'https://info.arxiv.org/help/license/index.html',
    licenseLabel: 'arXiv licences',
    short: 'Paper',
    linkLabel: 'Read the batch norm paper',
  },
  {
    id: 'generalization-papers',
    kind: 'reference',
    title: 'Papers: regularization and generalization',
    authors:
      'Srivastava · Loshchilov and Hutter · Zhang · Belkin · Nakkiran · Keskar · Frankle · Power',
    url: 'https://arxiv.org/abs/1611.03530',
    description:
      'Dropout, decoupled weight decay, and the papers behind the generalization puzzle: random labels, double descent, sharp minima, lottery tickets and grokking.',
    license: 'Free to read on arXiv or JMLR. Copyright stays with the authors.',
    licenseUrl: 'https://info.arxiv.org/help/license/index.html',
    licenseLabel: 'arXiv licences',
    short: 'Paper',
    linkLabel: 'Read “Rethinking generalization”',
  },
  {
    id: 'scaling-papers',
    kind: 'reference',
    title: 'Papers: scaling laws',
    authors: 'Hestness · Kaplan · Hoffmann · Muennighoff · Sardana · Wei · Schaeffer',
    url: 'https://arxiv.org/abs/2203.15556',
    description:
      'None of the books covers scaling laws in depth, so these papers carry that module: power laws in loss, compute-optimal training, data limits, inference-aware scaling and the debate about emergent abilities.',
    license: 'Free to read on arXiv. Copyright stays with the authors.',
    licenseUrl: 'https://info.arxiv.org/help/license/index.html',
    licenseLabel: 'arXiv licences',
    short: 'Paper',
    linkLabel: 'Read the Chinchilla paper',
  },
];

// Sections of Understanding Deep Learning, with printed page numbers.
const udlUnits: [string, string, number][] = [
  ['3.1', 'Neural network example', 25],
  ['3.2', 'Universal approximation theorem', 29],
  ['4.3', 'Deep neural networks', 45],
  ['4.5', 'Shallow vs. deep neural networks', 49],
  ['5.1', 'Maximum likelihood', 56],
  ['5.2', 'Recipe for constructing loss functions', 60],
  ['5.7', 'Cross-entropy loss', 71],
  ['6.2', 'Stochastic gradient descent', 83],
  ['6.4', 'Adam', 88],
  ['6.5', 'Training algorithm hyperparameters', 91],
  ['7.2', 'Computing derivatives', 97],
  ['7.4', 'Backpropagation algorithm', 103],
  ['7.5', 'Parameter initialization', 107],
  ['8.2', 'Sources of error', 120],
  ['8.3', 'Reducing error', 124],
  ['8.4', 'Double descent', 127],
  ['8.5', 'Choosing hyperparameters', 132],
  ['9.1', 'Explicit regularization', 138],
  ['9.2', 'Implicit regularization', 141],
  ['9.3', 'Heuristics to improve performance', 143],
  ['11.2', 'Residual connections and residual blocks', 189],
  ['11.3', 'Exploding gradients in residual networks', 192],
  ['11.4', 'Batch normalization', 192],
  ['11.6', 'Why do nets with residual connections perform so well?', 199],
  ['12.4', 'Transformer layers', 215],
  ['12.7', 'Decoder model example: GPT3', 222],
  ['20.1', 'The case against deep learning', 402],
  ['20.2', 'Factors that influence fitting performance', 403],
  ['20.3', 'Properties of loss functions', 407],
  ['20.4', 'Factors that determine generalization', 411],
  ['20.5', 'Do we need so many parameters?', 415],
  ['20.6', 'Do networks have to be deep?', 418],
];

const bishopUnits: [number, string, string][] = [
  [6, 'Deep neural networks', '171–207'],
  [7, 'Gradient descent', '209–232'],
  [8, 'Backpropagation', '233–252'],
  [9, 'Regularization', '253–285'],
  [12, 'Transformers', '357–406'],
];

const goodfellowUnits: [string, string, string][] = [
  ['5', 'Machine learning basics', 'ml'],
  ['6', 'Deep feedforward networks', 'mlp'],
  ['7', 'Regularization for deep learning', 'regularization'],
  ['8', 'Optimization for training deep models', 'optimization'],
];

const papers: [string, string, string, string][] = [
  [
    'training-papers',
    'glorot',
    'Glorot and Bengio 2010 · Understanding the difficulty of training deep feedforward neural networks',
    'https://proceedings.mlr.press/v9/glorot10a.html',
  ],
  [
    'training-papers',
    'he-init',
    'He et al. 2015 · Delving deep into rectifiers',
    'https://arxiv.org/abs/1502.01852',
  ],
  [
    'training-papers',
    'resnet',
    'He et al. 2015 · Deep residual learning for image recognition',
    'https://arxiv.org/abs/1512.03385',
  ],
  [
    'training-papers',
    'pascanu',
    'Pascanu, Mikolov and Bengio 2012 · On the difficulty of training recurrent neural networks',
    'https://arxiv.org/abs/1211.5063',
  ],
  [
    'training-papers',
    'checkpointing',
    'Chen et al. 2016 · Training deep nets with sublinear memory cost',
    'https://arxiv.org/abs/1604.06174',
  ],
  [
    'training-papers',
    'autodiff',
    'Baydin et al. 2015 · Automatic differentiation in machine learning: a survey',
    'https://arxiv.org/abs/1502.05767',
  ],
  [
    'norm-papers',
    'batchnorm',
    'Ioffe and Szegedy 2015 · Batch normalization',
    'https://arxiv.org/abs/1502.03167',
  ],
  [
    'norm-papers',
    'layernorm',
    'Ba, Kiros and Hinton 2016 · Layer normalization',
    'https://arxiv.org/abs/1607.06450',
  ],
  [
    'norm-papers',
    'santurkar',
    'Santurkar et al. 2018 · How does batch normalization help optimization?',
    'https://arxiv.org/abs/1805.11604',
  ],
  [
    'norm-papers',
    'pre-ln',
    'Xiong et al. 2020 · On layer normalization in the transformer architecture',
    'https://arxiv.org/abs/2002.04745',
  ],
  [
    'norm-papers',
    'rmsnorm',
    'Zhang and Sennrich 2019 · Root mean square layer normalization',
    'https://arxiv.org/abs/1910.07467',
  ],
  [
    'generalization-papers',
    'dropout',
    'Srivastava et al. 2014 · Dropout: a simple way to prevent neural networks from overfitting',
    'https://jmlr.org/papers/v15/srivastava14a.html',
  ],
  [
    'generalization-papers',
    'adamw',
    'Loshchilov and Hutter 2017 · Decoupled weight decay regularization',
    'https://arxiv.org/abs/1711.05101',
  ],
  [
    'generalization-papers',
    'rethinking',
    'Zhang et al. 2016 · Understanding deep learning requires rethinking generalization',
    'https://arxiv.org/abs/1611.03530',
  ],
  [
    'generalization-papers',
    'belkin',
    'Belkin et al. 2018 · Reconciling modern machine learning practice and the bias–variance trade-off',
    'https://arxiv.org/abs/1812.11118',
  ],
  [
    'generalization-papers',
    'deep-double-descent',
    'Nakkiran et al. 2019 · Deep double descent',
    'https://arxiv.org/abs/1912.02292',
  ],
  [
    'generalization-papers',
    'sharp-minima',
    'Keskar et al. 2016 · On large-batch training: generalization gap and sharp minima',
    'https://arxiv.org/abs/1609.04836',
  ],
  [
    'generalization-papers',
    'lottery',
    'Frankle and Carbin 2018 · The lottery ticket hypothesis',
    'https://arxiv.org/abs/1803.03635',
  ],
  [
    'generalization-papers',
    'grokking',
    'Power et al. 2022 · Grokking: generalization beyond overfitting',
    'https://arxiv.org/abs/2201.02177',
  ],
  [
    'scaling-papers',
    'hestness',
    'Hestness et al. 2017 · Deep learning scaling is predictable, empirically',
    'https://arxiv.org/abs/1712.00409',
  ],
  [
    'scaling-papers',
    'kaplan',
    'Kaplan et al. 2020 · Scaling laws for neural language models',
    'https://arxiv.org/abs/2001.08361',
  ],
  [
    'scaling-papers',
    'chinchilla',
    'Hoffmann et al. 2022 · Training compute-optimal large language models',
    'https://arxiv.org/abs/2203.15556',
  ],
  [
    'scaling-papers',
    'data-constrained',
    'Muennighoff et al. 2023 · Scaling data-constrained language models',
    'https://arxiv.org/abs/2305.16264',
  ],
  [
    'scaling-papers',
    'inference-aware',
    'Sardana et al. 2023 · Beyond Chinchilla-optimal: accounting for inference',
    'https://arxiv.org/abs/2401.00448',
  ],
  [
    'scaling-papers',
    'emergent',
    'Wei et al. 2022 · Emergent abilities of large language models',
    'https://arxiv.org/abs/2206.07682',
  ],
  [
    'scaling-papers',
    'mirage',
    'Schaeffer et al. 2023 · Are emergent abilities of large language models a mirage?',
    'https://arxiv.org/abs/2304.15004',
  ],
];

export const dlReadings: TheoryReading[] = [
  ...udlUnits.map(([id, title, page]): TheoryReading => ({
    id: `udl:${id}`,
    book: 'udl',
    label: `${id} · ${title} · p. ${page}`,
    url: UDL_SITE,
  })),
  ...bishopUnits.map(([n, title, pages]): TheoryReading => ({
    id: `bishop:${n}`,
    book: 'bishop',
    label: `Chapter ${n} · ${title} · pp. ${pages}`,
    url: bishopChapter(n),
  })),
  ...goodfellowUnits.map(([n, title, page]): TheoryReading => ({
    id: `goodfellow:${n}`,
    book: 'goodfellow',
    label: `Chapter ${n} · ${title}`,
    url: goodfellow(page),
  })),
  ...papers.map(([book, id, label, url]): TheoryReading => ({
    id: `${book}:${id}`,
    book,
    label,
    url,
  })),
];
