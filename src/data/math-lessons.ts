import type { PyLessons } from '../lib/python-types';
import { balanceOptions } from '../lib/theory-types';
import { mackayPage, mmlPage } from './math-theory-sources';

// Learning aids shown beside each math concept. They do not affect mastery.
const authored: PyLessons = {
  'math-vectors': {
    mentalModel:
      'Think of a projection as a shadow. Shining light straight down onto a subspace, the shadow of x is its projection, and the line from x to its shadow meets the subspace at a right angle.',
    tips: [
      'Use np.linalg.norm(v) for lengths and a @ b for dot products. For many vectors, normalize the rows first, and one matrix product gives every pairwise cosine similarity.',
      'To project onto the columns of A, solve AᵀAλ = Aᵀx. A @ A.T @ x is only right when the columns are orthonormal.',
    ],
    pitfall:
      'NumPy slices are views, not copies. v = A[:, 0] followed by v -= q silently changes A as well.',
    checks: [
      {
        prompt: 'What is the cosine similarity of [1, 0] and [0, 5]?',
        options: ['0', '5', '1'],
        answer: 0,
        explanation:
          'The vectors are perpendicular, so their dot product, and therefore the cosine of the angle between them, is 0. Length does not matter.',
      },
      {
        prompt: 'p is the orthogonal projection of x onto a subspace U. What is true of x − p?',
        options: [
          'It is perpendicular to every vector in U',
          'It has the same length as x',
          'It lies inside U',
        ],
        answer: 0,
        explanation:
          'The closest point leaves a residual at right angles to the subspace. That condition is exactly what the normal equations express.',
      },
    ],
    reference: { title: 'MML book, section 3.8: Orthogonal projections', url: mmlPage(87) },
  },
  'math-systems': {
    mentalModel:
      'Ax is a mix of A’s columns with weights x. Solving Ax = b asks for the mix that lands on b; least squares asks for the mix that gets as close as possible.',
    tips: [
      'np.linalg.solve(A, b) is faster and more accurate than np.linalg.inv(A) @ b, and np.linalg.lstsq handles systems that are rectangular or have no exact solution.',
      'To fit an intercept, add a column of ones to the design matrix so the bias becomes an ordinary weight.',
    ],
    pitfall:
      'Solving the normal equations AᵀAx = Aᵀb squares the condition number. For badly scaled or nearly collinear features, prefer lstsq, which uses the SVD.',
    checks: [
      {
        prompt: 'A 3 × 3 matrix has rank 2. How many solutions can Ax = b have?',
        options: ['None or infinitely many', 'Exactly one', 'Exactly two'],
        answer: 0,
        explanation:
          'With a nontrivial null space a solution is never unique: if one exists, adding any null-space vector gives another. If b is outside the column space, there is none.',
      },
      {
        prompt: 'Why does ridge regression have a solution even with more features than examples?',
        options: [
          'Adding λI makes XᵀX + λI invertible',
          'It drops the extra features',
          'It ignores some of the examples',
        ],
        answer: 0,
        explanation:
          'XᵀX is positive semidefinite, so adding λ > 0 to every eigenvalue makes it positive definite and therefore invertible.',
      },
    ],
    reference: {
      title: 'NumPy: numpy.linalg.lstsq',
      url: 'https://numpy.org/doc/stable/reference/generated/numpy.linalg.lstsq.html',
    },
  },
  'math-eigen': {
    mentalModel:
      'A symmetric matrix stretches space along perpendicular axes, its eigenvectors, by amounts given by its eigenvalues. The SVD finds such axes for any matrix, one set for inputs and one for outputs.',
    tips: [
      'Use np.linalg.eigh for symmetric matrices: it is faster than eig and returns real eigenvalues in ascending order with orthonormal eigenvectors.',
      'Eigenvectors and singular vectors are only defined up to sign, so compare them with |u·v| ≈ 1 rather than entry by entry.',
    ],
    pitfall:
      'Forgetting to centre the data before PCA. The first component then points toward the mean of the data instead of along its spread.',
    checks: [
      {
        prompt:
          'Which matrices are guaranteed real eigenvalues and an orthonormal basis of eigenvectors?',
        options: ['Symmetric matrices', 'All square matrices', 'Triangular matrices'],
        answer: 0,
        explanation:
          'This is the spectral theorem. General square matrices can have complex eigenvalues or too few independent eigenvectors.',
      },
      {
        prompt:
          'You keep the top k singular values of A. What is the Frobenius error of this approximation?',
        options: [
          'The square root of the sum of the squared dropped singular values',
          'The largest singular value',
          'k divided by the rank',
        ],
        answer: 0,
        explanation:
          'By the Eckart–Young theorem, the truncated SVD is the best rank-k approximation, and its Frobenius error is √(σ²ₖ₊₁ + … + σ²ᵣ).',
      },
    ],
    reference: { title: 'MML book, section 4.5: Singular value decomposition', url: mmlPage(125) },
  },
  'math-gradients': {
    mentalModel:
      'The gradient is a compass that points uphill: each entry says how fast f rises if you nudge that coordinate. A finite-difference check confirms the compass is calibrated.',
    tips: [
      'For a gradient check, use central differences with h between about 1e-6 and 1e-4, and compare with a relative error, ‖a − n‖ / max(‖a‖, ‖n‖).',
      'When a matrix identity is unclear, write a small case out element by element, as Σᵢⱼ xᵢAᵢⱼxⱼ. The general rule usually falls out.',
    ],
    pitfall:
      'Using ∇(xᵀAx) = 2Ax for a matrix that is not symmetric. The correct gradient is (A + Aᵀ)x.',
    checks: [
      {
        prompt: 'What is the gradient of f(x) = aᵀx?',
        options: ['a', 'x', 'aᵀa'],
        answer: 0,
        explanation:
          'f is linear with ∂f/∂xᵢ = aᵢ, so the gradient is a everywhere, independent of x.',
      },
      {
        prompt: 'Why are central differences preferred over one-sided ones for gradient checks?',
        options: [
          'Their error shrinks like h² rather than h',
          'They need only one function call',
          'They work without choosing h',
        ],
        answer: 0,
        explanation:
          'The first-order error terms cancel in (f(x + h) − f(x − h))/2h, leaving an error proportional to h².',
      },
    ],
    reference: {
      title: 'MML book, section 5.2: Partial differentiation and gradients',
      url: mmlPage(152),
    },
  },
  'math-jacobians': {
    mentalModel:
      'A Jacobian is the best linear approximation of a function near a point. The chain rule says the linear approximation of a composition is the product of the linear approximations.',
    tips: [
      'Write the shape of every quantity next to the formula. dW must have W’s shape, and that alone often decides between X.T @ G and G @ X.',
      'Elementwise functions have diagonal Jacobians: multiply elementwise with broadcasting instead of building np.diag.',
    ],
    pitfall:
      'Averaging a bias gradient over the batch when the loss already averaged. If the loss is a mean, G already carries the 1/n; summing G over rows is correct.',
    checks: [
      {
        prompt: 'f maps ℝ³ to ℝ². What shape is its Jacobian?',
        options: ['2 × 3', '3 × 2', '3 × 3'],
        answer: 0,
        explanation:
          'Each of the 2 outputs has a row of partial derivatives with respect to the 3 inputs.',
      },
      {
        prompt: 'For Y = XW + b with upstream gradient G, what is the gradient for W?',
        options: ['XᵀG', 'GWᵀ', 'GXᵀ'],
        answer: 0,
        explanation:
          'Each W[i, j] connects input i to output j, so its gradient sums X[k, i]·G[k, j] over the batch, which is (XᵀG)[i, j]. GWᵀ is the gradient for X.',
      },
    ],
    reference: {
      title: 'MML book, section 5.3: Gradients of vector-valued functions',
      url: mmlPage(155),
    },
  },
  'math-backprop': {
    mentalModel:
      'Backpropagation is bookkeeping for the chain rule. Each node asks: given how much the loss cares about my output, how much does it care about each of my inputs?',
    tips: [
      'Keep the forward pass’s intermediate values, such as pre-activations and activations. The backward pass needs them, and recomputing them is wasteful.',
      'Gradient-check each layer on a tiny random example before training, with a loss like sum(G * output) so the upstream gradient is known.',
    ],
    pitfall:
      'Checking gradients only at special points, such as zero weights or gradients of exactly 1, where different wrong formulas happen to agree with the right one.',
    checks: [
      {
        prompt: 'What does a ReLU layer pass backwards?',
        options: [
          'The upstream gradient where its input was positive, and zero elsewhere',
          'The upstream gradient everywhere',
          'Its own output',
        ],
        answer: 0,
        explanation:
          'ReLU’s derivative is 1 for positive inputs and 0 for negative ones, so it masks the upstream gradient.',
      },
      {
        prompt: 'Why is reverse mode used to train neural networks?',
        options: [
          'One backward pass gives the gradient for every parameter',
          'It needs no forward pass',
          'It avoids the chain rule',
        ],
        answer: 0,
        explanation:
          'A network has one scalar loss and many parameters. Reverse mode gets every partial derivative for about the cost of one forward pass; forward mode would need one pass per parameter.',
      },
    ],
    reference: {
      title: 'MML book, section 5.6: Backpropagation and automatic differentiation',
      url: mmlPage(165),
    },
  },
  'math-bayes': {
    mentalModel:
      'Bayes is reweighting: start with how plausible each explanation was, multiply by how well it predicted what you saw, and renormalize.',
    tips: [
      'Compute posteriors in log space, log prior + log likelihood, then subtract the maximum and exponentiate before normalizing.',
      'Keep each axis’s meaning explicit. With joint[x, y], summing over axis=1 gives p(x), and dividing by the column sums gives p(x | y).',
    ],
    pitfall:
      'Confusing p(data | hypothesis) with p(hypothesis | data). A test that is 95% accurate does not make a positive result 95% likely to be right; that depends on the prior.',
    checks: [
      {
        prompt: 'Which rule turns p(x, y) into p(x)?',
        options: ['The sum rule: add over y', 'The product rule', 'Bayes’ theorem'],
        answer: 0,
        explanation: 'Marginalizing sums the joint over the variable you want to remove.',
      },
      {
        prompt: 'What role does p(data) play in Bayes’ theorem?',
        options: ['It normalizes the posterior', 'It is the prior', 'It is the likelihood'],
        answer: 0,
        explanation:
          'p(data) = Σ p(data | θ)p(θ) does not depend on θ. It makes the posterior add up to 1.',
      },
    ],
    reference: {
      title: 'MML book, section 6.3: Sum rule, product rule and Bayes’ theorem',
      url: mmlPage(189),
    },
  },
  'math-moments': {
    mentalModel:
      'The mean is a distribution’s balance point and the covariance its shape: an ellipse that a linear map stretches and rotates into AΣAᵀ.',
    tips: [
      'Expectation is linear even for dependent variables: E[X + Y] = E[X] + E[Y] always. Variances add only when the covariance is zero.',
      'Pass rowvar=False to np.cov when rows are examples; by default NumPy treats each row as a variable.',
    ],
    pitfall:
      'Computing a variance as E[X²] − E[X]² for large values. It is algebraically correct but loses precision to cancellation; centre the data first.',
    checks: [
      {
        prompt: 'X and Y have Cov(X, Y) = 0. Are they independent?',
        options: ['Not necessarily', 'Yes, always', 'Only if both have mean 0'],
        answer: 0,
        explanation:
          'Zero covariance rules out a linear relationship only. Y = X² with X symmetric around 0 has zero covariance with X but depends on it completely.',
      },
      {
        prompt: 'x has covariance Σ. What is the covariance of Ax + b?',
        options: ['AΣAᵀ', 'AΣAᵀ + b', 'AᵀΣA'],
        answer: 0,
        explanation:
          'The shift b moves the mean but not the spread, and deviations are multiplied by A on both sides.',
      },
    ],
    reference: {
      title: 'MML book, section 6.4: Summary statistics and independence',
      url: mmlPage(192),
    },
  },
  'math-gaussian': {
    mentalModel:
      'A Gaussian is an ellipsoid of probability. Linear maps, marginals and conditionals all give back another ellipsoid, so the algebra stays closed.',
    tips: [
      'Use np.linalg.cholesky for covariance matrices: it is cheap and stable. Standard NumPy raises LinAlgError for a matrix that is not positive definite, but the browser build used here returns NaN instead, so check np.isfinite.',
      'Add a small jitter, such as 1e-6 · I, to a covariance that is positive definite in theory but fails Cholesky because of rounding.',
    ],
    pitfall:
      'Computing np.log(np.linalg.det(Sigma)) in high dimensions. The determinant underflows to 0 or overflows long before its log does; sum the logs of the Cholesky diagonal instead.',
    checks: [
      {
        prompt:
          'How does the conditional covariance of a Gaussian change if you observe a different value?',
        options: [
          'It does not change',
          'It grows with the distance from the mean',
          'It becomes zero',
        ],
        answer: 0,
        explanation:
          'The conditional covariance Σₐₐ − ΣₐᵦΣᵦᵦ⁻¹Σᵦₐ involves only Σ. The observed value moves the mean, not the spread.',
      },
      {
        prompt: 'With Σ = LLᵀ, what is log det Σ?',
        options: ['2 Σᵢ log Lᵢᵢ', 'Σᵢ Lᵢᵢ', 'log Σᵢ Lᵢᵢ'],
        answer: 0,
        explanation:
          'det Σ = det L · det Lᵀ = (∏ Lᵢᵢ)², because L is triangular. Taking logs gives twice the sum of the logs of the diagonal.',
      },
    ],
    reference: { title: 'MML book, section 6.5: Gaussian distribution', url: mmlPage(203) },
  },
  'math-entropy': {
    mentalModel:
      'Entropy counts yes-or-no questions: the average number an optimal questioner needs to pin down the outcome.',
    tips: [
      'Skip zero probabilities when computing p log p. The limit is 0, and NumPy would otherwise produce NaN from 0 × (−inf).',
      'Use log2 for bits and log for nats; converting between them divides by log 2.',
    ],
    pitfall:
      'Thinking that every observation must reduce entropy. H(Y | X) ≤ H(Y) holds on average over X; one surprising observation can leave you less certain than before.',
    checks: [
      {
        prompt: 'What is the entropy of a fair six-sided die, in bits?',
        options: ['log₂ 6 ≈ 2.585', '6', '1'],
        answer: 0,
        explanation:
          'Six equally likely outcomes give log₂ 6 bits, about 2.585, the maximum for six outcomes.',
      },
      {
        prompt: 'When is I(X; Y) equal to zero?',
        options: [
          'Exactly when X and Y are independent',
          'When X and Y have the same entropy',
          'When Y is a function of X',
        ],
        answer: 0,
        explanation:
          'Mutual information is KL(p(x, y) ‖ p(x)p(y)), which is zero only when the joint equals the product of the marginals.',
      },
    ],
    reference: {
      title: 'MacKay, sections 2.4–2.5: Entropy and related functions',
      url: mackayPage(44),
    },
  },
  'math-kl': {
    mentalModel:
      'KL(p ‖ q) is the price of believing q when the truth is p: the extra bits you waste, on average, by coding with the wrong distribution.',
    tips: [
      'Mask with p > 0 before taking logs, and treat q = 0 where p > 0 as an infinite divergence.',
      'Remember the direction. KL(data ‖ model), as in maximum likelihood, covers every mode; KL(model ‖ target), as in variational inference, seeks one mode.',
    ],
    pitfall:
      'Treating KL as a distance. It is not symmetric and does not satisfy the triangle inequality, so KL(p ‖ q) and KL(q ‖ p) can be very different.',
    checks: [
      {
        prompt: 'H(p, q) = 2.3 bits and H(p) = 1.8 bits. What is KL(p ‖ q)?',
        options: ['0.5 bits', '4.1 bits', '1.3 bits'],
        answer: 0,
        explanation: 'Cross-entropy is entropy plus KL, so KL = 2.3 − 1.8 = 0.5 bits.',
      },
      {
        prompt: 'Why does minimizing cross-entropy loss also minimize KL(data ‖ model)?',
        options: [
          'The entropy of the data does not depend on the model',
          'Cross-entropy is symmetric',
          'KL is always half the cross-entropy',
        ],
        answer: 0,
        explanation:
          'H(data, model) = H(data) + KL(data ‖ model), and H(data) is fixed during training, so both have the same minimizer.',
      },
    ],
    reference: { title: 'MacKay, section 2.6: Gibbs’ inequality', url: mackayPage(46) },
  },
  'math-softmax': {
    mentalModel:
      'Softmax only cares about differences between logits. Subtracting the largest one changes nothing mathematically and keeps every exponent at or below zero.',
    tips: [
      'Compute log-probabilities as z − logsumexp(z) rather than np.log(softmax(z)), which can take the log of an underflowed 0.',
      'When you write a loss by hand, use the fused gradient softmax(z) − onehot(y). It is simpler and more accurate than chaining the softmax Jacobian.',
    ],
    pitfall:
      'Normalizing along the wrong axis of a batch. With one example per row, sum over axis=-1 with keepdims=True.',
    checks: [
      {
        prompt: 'What is softmax([2, 2, 2])?',
        options: ['[1/3, 1/3, 1/3]', '[2/3, 2/3, 2/3]', '[1, 1, 1]'],
        answer: 0,
        explanation: 'Equal logits give equal probabilities, and probabilities add up to 1.',
      },
      {
        prompt:
          'What is the gradient of the cross-entropy loss with respect to the logits, for one example?',
        options: ['softmax(z) − onehot(y)', 'onehot(y) − z', 'log softmax(z)'],
        answer: 0,
        explanation:
          'The softmax Jacobian and the derivative of −log combine into the predicted probabilities minus the target.',
      },
    ],
    reference: {
      title: 'Deep Learning book, chapter 4: Numerical computation',
      url: 'https://www.deeplearningbook.org/contents/numerical.html',
    },
  },
  'math-gd': {
    mentalModel:
      'Picture a ball that can only feel the slope under it. The learning rate is how far it trusts that slope, and the curvature decides whether the trust is justified.',
    tips: [
      'If the loss explodes or oscillates, lower the learning rate; if it barely moves, raise it. A sweep on a log scale, such as 1e-4, 1e-3 and 1e-2, finds the range quickly.',
      'Rescaling features to similar ranges lowers the condition number, which speeds up plain gradient descent dramatically.',
    ],
    pitfall:
      'Reusing a learning rate after changing the loss scale or the data. The stable range depends on the curvature.',
    checks: [
      {
        prompt:
          'The Hessian’s largest eigenvalue is 50. Above which learning rate does gradient descent diverge on this quadratic?',
        options: ['0.04', '0.02', '50'],
        answer: 0,
        explanation:
          'Each direction needs |1 − ηλ| < 1, so η must stay below 2/λ_max = 2/50 = 0.04.',
      },
      {
        prompt: 'Why does momentum help in a long, narrow valley?',
        options: [
          'Consistent gradients along the valley add up, while oscillations across it cancel',
          'It uses second derivatives',
          'It makes the learning rate smaller',
        ],
        answer: 0,
        explanation:
          'The velocity is a running sum of gradients. Components that agree from step to step build speed; those that flip sign shrink.',
      },
    ],
    reference: {
      title: 'MML book, section 7.1: Optimization using gradient descent',
      url: mmlPage(233),
    },
  },
  'math-sgd': {
    mentalModel:
      'A minibatch gradient is an opinion poll: a small random sample that is right on average, with noise that shrinks as the sample grows.',
    tips: [
      'Shuffle with a seeded np.random.Generator each epoch, so runs are reproducible and every example is seen once per epoch.',
      'Average, rather than sum, over a batch, so that changing the batch size does not silently change the effective learning rate.',
    ],
    pitfall:
      'Clipping each gradient tensor separately. It bends the update’s direction, while clipping by the global norm scales everything together.',
    checks: [
      {
        prompt: 'Why is a minibatch gradient useful even though it is noisy?',
        options: [
          'Its expected value is the full gradient',
          'It is always smaller than the full gradient',
          'It points exactly downhill',
        ],
        answer: 0,
        explanation:
          'Sampling examples uniformly makes the batch average an unbiased estimate of the full average gradient, at a fraction of the cost.',
      },
      {
        prompt:
          'With a constant learning rate on noisy data, what does SGD typically do near the optimum?',
        options: ['Keeps bouncing around it', 'Converges exactly', 'Diverges'],
        answer: 0,
        explanation:
          'The gradient noise does not vanish at the optimum, so the steps keep moving the parameters around it. Decaying the learning rate shrinks the bouncing.',
      },
    ],
    reference: {
      title: 'Ruder: An overview of gradient descent optimization algorithms',
      url: 'https://arxiv.org/abs/1609.04747',
    },
  },
  'math-adam': {
    mentalModel:
      'Adam gives every parameter its own learning rate, set by how large and how consistent its recent gradients have been.',
    tips: [
      'Start from the paper’s defaults, β₁ = 0.9, β₂ = 0.999 and ε = 1e-8, and tune the learning rate first.',
      'Use AdamW, with decoupled weight decay, rather than adding an L2 penalty to the loss when you train with Adam.',
    ],
    pitfall:
      'Dropping the bias correction. The first update is then about (1 − β₁)/√(1 − β₂) ≈ 3.16 times the learning rate for the default betas, and early steps stay distorted.',
    checks: [
      {
        prompt: 'At step 1 with bias correction, roughly how far does Adam move each parameter?',
        options: [
          'About lr, whatever the size of the gradient',
          'lr times the gradient',
          'Nothing until v warms up',
        ],
        answer: 0,
        explanation: 'm̂ = g and v̂ = g² at step 1, so the step is lr·g/|g|, which has size lr.',
      },
      {
        prompt: 'How does AdamW apply weight decay?',
        options: [
          'Directly to the weights, outside the adaptive scaling',
          'By adding λθ to the gradient',
          'By lowering β₂',
        ],
        answer: 0,
        explanation:
          'Decoupled weight decay subtracts lr·λ·θ from the weights, so it is not divided by √v̂ and shrinks every weight by the same fraction.',
      },
    ],
    reference: {
      title: 'Kingma and Ba: Adam, a method for stochastic optimization',
      url: 'https://arxiv.org/abs/1412.6980',
    },
  },
};

// Vary where the correct option appears; see balanceOptions.
export const mathLessons: PyLessons = Object.fromEntries(
  Object.entries(authored).map(([id, lesson]) => [
    id,
    {
      ...lesson,
      checks: [
        balanceOptions(`${id}-check-1`, lesson.checks[0]),
        balanceOptions(`${id}-check-2`, lesson.checks[1]),
      ],
    },
  ]),
);
