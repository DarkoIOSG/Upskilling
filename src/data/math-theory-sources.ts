import type { TheoryBook, TheoryReading } from '../lib/theory-types';

// Two free books carry the concepts; papers and guides fill the gaps. Every URL
// was checked when this track was written (November 2026). PDF page numbers
// were read from each file and count from the first page of the PDF.
export const MML_PDF = 'https://mml-book.github.io/book/mml-book.pdf';
export const MACKAY_PDF = 'https://www.inference.org.uk/itprnn/book.pdf';
export const mmlPage = (page: number) => `${MML_PDF}#page=${page}`;
export const mackayPage = (page: number) => `${MACKAY_PDF}#page=${page}`;

export const mathBooks: TheoryBook[] = [
  {
    id: 'mml',
    kind: 'book',
    title: 'Mathematics for Machine Learning',
    authors:
      'Marc Peter Deisenroth, A. Aldo Faisal and Cheng Soon Ong · Cambridge University Press · 2020',
    url: MML_PDF,
    description:
      'The core text for this track: linear algebra, analytic geometry, matrix decompositions, vector calculus, probability and continuous optimization, then four classic models built from them. Every section of Part I and every chapter of Part II is mapped, and each link opens the free PDF at that page.',
    license:
      'The authors keep this PDF free to view and download for personal use; it may not be redistributed or used in derivative works. The app links to it and uses original explanations, examples and questions.',
    licenseUrl: 'https://mml-book.com/',
    licenseLabel: 'Book website',
    short: 'MML',
    linkLabel: 'Read the free PDF',
  },
  {
    id: 'mackay',
    kind: 'book',
    title: 'Information Theory, Inference, and Learning Algorithms',
    authors: 'David J. C. MacKay · Cambridge University Press · 2003',
    url: 'https://www.inference.org.uk/itila/book.html',
    description:
      'The book to read for intuition about entropy, cross-entropy and KL divergence: information as surprise, entropy as the limit of compression, and inference as the partner of learning. The information-theory chapters and those that connect to machine learning are mapped; the coding-theory chapters are optional.',
    license:
      'The author and Cambridge University Press allow the PDF to be viewed on screen for free; printing is not permitted. The app links to it and does not reproduce it.',
    licenseUrl: 'https://www.inference.org.uk/itila/book.html',
    licenseLabel: 'Book page',
    short: 'MacKay',
    linkLabel: 'Open the free on-screen edition',
  },
  {
    id: 'papers',
    kind: 'reference',
    title: 'Optimizer papers',
    authors: 'Diederik P. Kingma and Jimmy Ba · Ilya Loshchilov and Frank Hutter · Sebastian Ruder',
    url: 'https://arxiv.org/abs/1412.6980',
    description:
      'MML covers gradient descent, momentum and SGD; these freely available papers cover the adaptive methods used in practice. The Adam paper defines the algorithm and its bias correction, the AdamW paper introduces decoupled weight decay, and Ruder’s overview compares the whole family.',
    license: 'Free to read on arXiv. Copyright and licence terms are set by each paper’s authors.',
    licenseUrl: 'https://info.arxiv.org/help/license/index.html',
    licenseLabel: 'arXiv licences',
    short: 'Paper',
    linkLabel: 'Read the Adam paper',
  },
  {
    id: 'matrixcalc',
    kind: 'reference',
    title: 'Matrix calculus guides',
    authors: 'Terence Parr and Jeremy Howard · Kaare Brandt Petersen and Michael Syskind Pedersen',
    url: 'https://explained.ai/matrix-calculus/',
    description:
      'Two free companions to MML chapter 5: a gentle derivation of the matrix calculus that deep learning uses, and The Matrix Cookbook, the standard table of identities.',
    license: 'Free to read online. Linked, not reproduced.',
    licenseUrl: 'https://explained.ai/matrix-calculus/',
    licenseLabel: 'Read online',
    short: 'Matrix calculus',
    linkLabel: 'Read the matrix calculus guide',
  },
  {
    id: 'numpy',
    kind: 'guide',
    title: 'NumPy documentation',
    authors: 'NumPy developers',
    url: 'https://numpy.org/doc/stable/',
    description:
      'The official reference for the tool every practice exercise uses: broadcasting rules, the linear algebra routines, and reproducible random number generation.',
    license: 'Official documentation, linked.',
    licenseUrl: 'https://numpy.org/doc/stable/license.html',
    licenseLabel: 'NumPy license',
    short: 'NumPy docs',
    linkLabel: 'Open the NumPy docs',
  },
];

// Part I is mapped section by section, without the "Further Reading" sections;
// Part II chapter by chapter.
const mmlUnits: [string, string, number][] = [
  ['1', 'Chapter 1 · Introduction and motivation', 17],
  ['2.1', '2.1 · Systems of linear equations', 25],
  ['2.2', '2.2 · Matrices', 28],
  ['2.3', '2.3 · Solving systems of linear equations', 33],
  ['2.4', '2.4 · Vector spaces', 41],
  ['2.5', '2.5 · Linear independence', 46],
  ['2.6', '2.6 · Basis and rank', 50],
  ['2.7', '2.7 · Linear mappings', 54],
  ['2.8', '2.8 · Affine spaces', 67],
  ['3.1', '3.1 · Norms', 77],
  ['3.2', '3.2 · Inner products', 78],
  ['3.3', '3.3 · Lengths and distances', 81],
  ['3.4', '3.4 · Angles and orthogonality', 82],
  ['3.5', '3.5 · Orthonormal basis', 84],
  ['3.6', '3.6 · Orthogonal complement', 85],
  ['3.7', '3.7 · Inner product of functions', 86],
  ['3.8', '3.8 · Orthogonal projections', 87],
  ['3.9', '3.9 · Rotations', 97],
  ['4.1', '4.1 · Determinant and trace', 105],
  ['4.2', '4.2 · Eigenvalues and eigenvectors', 111],
  ['4.3', '4.3 · Cholesky decomposition', 120],
  ['4.4', '4.4 · Eigendecomposition and diagonalization', 121],
  ['4.5', '4.5 · Singular value decomposition', 125],
  ['4.6', '4.6 · Matrix approximation', 135],
  ['4.7', '4.7 · Matrix phylogeny', 140],
  ['5.1', '5.1 · Differentiation of univariate functions', 147],
  ['5.2', '5.2 · Partial differentiation and gradients', 152],
  ['5.3', '5.3 · Gradients of vector-valued functions', 155],
  ['5.4', '5.4 · Gradients of matrices', 161],
  ['5.5', '5.5 · Useful identities for computing gradients', 164],
  ['5.6', '5.6 · Backpropagation and automatic differentiation', 165],
  ['5.7', '5.7 · Higher-order derivatives', 170],
  ['5.8', '5.8 · Linearization and multivariate Taylor series', 171],
  ['6.1', '6.1 · Construction of a probability space', 178],
  ['6.2', '6.2 · Discrete and continuous probabilities', 184],
  ['6.3', '6.3 · Sum rule, product rule and Bayes’ theorem', 189],
  ['6.4', '6.4 · Summary statistics and independence', 192],
  ['6.5', '6.5 · Gaussian distribution', 203],
  ['6.6', '6.6 · Conjugacy and the exponential family', 211],
  ['6.7', '6.7 · Change of variables and inverse transform', 220],
  ['7.1', '7.1 · Optimization using gradient descent', 233],
  ['7.2', '7.2 · Constrained optimization and Lagrange multipliers', 239],
  ['7.3', '7.3 · Convex optimization', 242],
  ['8', 'Chapter 8 · When models meet data', 257],
  ['9', 'Chapter 9 · Linear regression', 295],
  ['10', 'Chapter 10 · Dimensionality reduction with PCA', 323],
  ['11', 'Chapter 11 · Density estimation with Gaussian mixture models', 354],
  ['12', 'Chapter 12 · Classification with support vector machines', 376],
];

// The chapters on information, entropy and KL divergence, and the ones that
// connect them to learning. Printed page + 12 = PDF page.
const mackayUnits: [string, string, number][] = [
  ['1', 'Chapter 1 · Introduction to information theory', 15],
  ['2.1', '2.1–2.3 · Probabilities, ensembles and inverse probability', 34],
  ['2.4', '2.4–2.5 · Entropy and its decomposability', 44],
  ['2.6', '2.6 · Gibbs’ inequality and relative entropy', 46],
  ['2.7', '2.7 · Jensen’s inequality for convex functions', 47],
  ['3', 'Chapter 3 · More about inference', 60],
  ['4', 'Chapter 4 · The source coding theorem', 79],
  ['5', 'Chapter 5 · Symbol codes', 103],
  ['6', 'Chapter 6 · Stream codes', 122],
  ['8', 'Chapter 8 · Dependent random variables', 150],
  ['9', 'Chapter 9 · Communication over a noisy channel', 158],
  ['22', 'Chapter 22 · Maximum likelihood and clustering', 312],
  ['23', 'Chapter 23 · Useful probability distributions', 323],
  ['28', 'Chapter 28 · Model comparison and Occam’s razor', 355],
  ['33', 'Chapter 33 · Variational methods', 434],
  ['39', 'Chapter 39 · The single neuron as a classifier', 483],
  ['41', 'Chapter 41 · Learning as inference', 504],
];

const units = (book: string, rows: [string, string, string][]) =>
  rows.map(([id, label, url]): TheoryReading => ({ id: `${book}:${id}`, book, label, url }));

export const mathReadings: TheoryReading[] = [
  ...mmlUnits.map(([id, label, page]): TheoryReading => ({
    id: `mml:${id}`,
    book: 'mml',
    label,
    url: mmlPage(page),
  })),
  ...mackayUnits.map(([id, label, page]): TheoryReading => ({
    id: `mackay:${id}`,
    book: 'mackay',
    label,
    url: mackayPage(page),
  })),
  ...units('papers', [
    [
      'adam',
      'Kingma and Ba · Adam: a method for stochastic optimization',
      'https://arxiv.org/abs/1412.6980',
    ],
    [
      'adamw',
      'Loshchilov and Hutter · Decoupled weight decay regularization',
      'https://arxiv.org/abs/1711.05101',
    ],
    [
      'ruder',
      'Ruder · An overview of gradient descent optimization algorithms',
      'https://arxiv.org/abs/1609.04747',
    ],
  ]),
  ...units('matrixcalc', [
    [
      'parr',
      'Parr and Howard · The matrix calculus you need for deep learning',
      'https://explained.ai/matrix-calculus/',
    ],
    [
      'cookbook',
      'Petersen and Pedersen · The Matrix Cookbook',
      'https://www.math.uwaterloo.ca/~hwolkowi/matrixcookbook.pdf',
    ],
  ]),
  ...units('numpy', [
    [
      'broadcasting',
      'User guide · Broadcasting',
      'https://numpy.org/doc/stable/user/basics.broadcasting.html',
    ],
    [
      'linalg',
      'Reference · Linear algebra (numpy.linalg)',
      'https://numpy.org/doc/stable/reference/routines.linalg.html',
    ],
    [
      'random',
      'Reference · Random generator',
      'https://numpy.org/doc/stable/reference/random/generator.html',
    ],
  ]),
];

export const mathFurtherReading = [
  {
    title: 'Deep Learning',
    authors: 'Ian Goodfellow, Yoshua Bengio and Aaron Courville · MIT Press · 2016',
    url: 'https://www.deeplearningbook.org/',
    why: 'Chapters 4, 6 and 8 carry this track into neural networks: numerical stability, backpropagation and the optimizers used to train them.',
  },
  {
    title: 'Probabilistic Machine Learning: An Introduction',
    authors: 'Kevin P. Murphy · MIT Press · 2022',
    url: 'https://probml.github.io/pml-book/book1.html',
    why: 'A modern, thorough treatment of probability, information theory and the models built on them, with free code.',
  },
  {
    title: 'Convex Optimization',
    authors: 'Stephen Boyd and Lieven Vandenberghe · Cambridge University Press · 2004',
    url: 'https://web.stanford.edu/~boyd/cvxbook/',
    why: 'The standard text on convexity, duality and optimality conditions, for when MML chapter 7 leaves you wanting more.',
  },
  {
    title: 'Linear Algebra Done Right, 4th Edition',
    authors: 'Sheldon Axler · Springer · 2024',
    url: 'https://linear.axler.net/',
    why: 'An open-access, proof-based course on vector spaces and linear maps, for a deeper understanding of why the matrix tools work.',
  },
];
