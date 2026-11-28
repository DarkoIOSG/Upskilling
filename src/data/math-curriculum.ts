import type { MathLevel, PyQuestion, PyTopic } from '../lib/python-types';
import { linearQuestions } from './math-linear';
import { optimizationQuestions } from './math-optimization';
import { probabilityQuestions } from './math-probability';

const topic = (
  id: string,
  title: string,
  level: MathLevel,
  description: string,
  lesson: string,
  example: string,
  takeaway: string,
): PyTopic => ({ id, title, level, description, lesson, example, takeaway });

export const mathLevels: MathLevel[] = [
  'Linear algebra',
  'Matrix calculus',
  'Probability',
  'Information theory',
  'Optimization',
];

export const mathLevelIntro: Record<MathLevel, string> = {
  'Linear algebra': 'Vectors, projections and the decompositions every model is built on.',
  'Matrix calculus': 'Gradients, Jacobians and backpropagation, checked numerically.',
  Probability: 'Bayes’ rule, moments and the Gaussian, computed in log space.',
  'Information theory': 'Entropy, cross-entropy and KL divergence, the language of losses.',
  Optimization: 'Gradient descent, SGD, momentum and Adam, from the update rule up.',
};

export const mathTopics: PyTopic[] = [
  topic(
    'math-vectors',
    'Vectors, norms and projections',
    'Linear algebra',
    'Dot products, cosine similarity & orthogonality',
    'A vector is a list of numbers you can add and scale, such as a word embedding or a row of features. The dot product a·b = Σ aᵢbᵢ equals ‖a‖‖b‖cos θ, so it measures both length and alignment. The Euclidean norm ‖a‖ = √(a·a) is a length, and dividing the dot product by both norms gives cosine similarity, which compares directions only. Projecting x onto a subspace finds the closest point in it; the leftover x − p is orthogonal to the whole subspace.',
    'import numpy as np\n\na = np.array([3.0, 4.0])\nb = np.array([1.0, 0.0])\nnp.linalg.norm(a)            # 5.0\na @ b                        # 3.0, the dot product\np = (a @ b) / (b @ b) * b    # projection of a onto b: [3, 0]\n(a - p) @ b                  # 0.0: the residual is orthogonal',
    'Dot products measure alignment. Projections leave an orthogonal residual.',
  ),
  topic(
    'math-systems',
    'Linear systems and least squares',
    'Linear algebra',
    'solve, rank & the normal equations',
    'Ax = b asks for a combination of A’s columns that equals b. It has a solution only if b lies in the column space, and exactly one only if the columns are independent. Use np.linalg.solve, not inv(A) @ b, which is slower and less accurate. With more equations than unknowns there is usually no exact solution, so least squares minimizes ‖Ax − b‖², whose solution satisfies the normal equations AᵀAx = Aᵀb. Adding λ‖x‖² gives ridge regression, which always has a unique solution for λ > 0.',
    'import numpy as np\n\nA = np.array([[1.0, 1.0], [1.0, 2.0], [1.0, 3.0]])  # ones column + feature\nb = np.array([1.0, 2.0, 2.0])\nnp.linalg.matrix_rank(A)                 # 2: independent columns\nx, *_ = np.linalg.lstsq(A, b, rcond=None)\nx                                        # intercept 0.667, slope 0.5\nA.T @ (b - A @ x)                        # ~[0, 0]: normal equations hold',
    'Solve, do not invert. Least squares is a projection.',
  ),
  topic(
    'math-eigen',
    'Eigenvectors, SVD and PCA',
    'Linear algebra',
    'Decompose a matrix, keep what matters',
    'An eigenvector of a square matrix A keeps its direction: Av = λv. Symmetric matrices, such as covariance matrices, have real eigenvalues and orthonormal eigenvectors, so A = QΛQᵀ. Every matrix, square or not, has a singular value decomposition A = UΣVᵀ, with orthonormal U and V and non-negative singular values in decreasing order. Keeping only the top k singular values gives the best rank-k approximation. PCA is the SVD of centred data: the right singular vectors are the directions of greatest variance.',
    'import numpy as np\n\nC = np.array([[3.0, 1.0], [1.0, 3.0]])\nvalues, vectors = np.linalg.eigh(C)   # ascending: [2, 4]\nvectors[:, -1]                        # ±[0.707, 0.707]\n\nX = np.random.default_rng(0).normal(size=(100, 3))\ncentred = X - X.mean(axis=0)\nU, s, Vt = np.linalg.svd(centred, full_matrices=False)\ns**2 / np.sum(s**2)                   # share of variance per component',
    'Eigenvectors find invariant directions. The SVD ranks them by importance.',
  ),
  topic(
    'math-gradients',
    'Gradients',
    'Matrix calculus',
    'Partial derivatives, gradient checks & quadratic forms',
    'The gradient of a scalar function f(x) collects its partial derivatives ∂f/∂xᵢ into a vector, stored here with the same shape as x. It points in the direction of steepest increase, so training steps go the opposite way. A few identities cover most models: ∇(aᵀx) = a, ∇(xᵀAx) = (A + Aᵀ)x, and the chain rule. Always check a derived gradient against central differences, (f(x + h) − f(x − h))/2h, before trusting it: the estimate is accurate to about h².',
    'import numpy as np\n\nA = np.array([[2.0, 1.0], [0.0, 3.0]])\nf = lambda x: x @ A @ x\nx = np.array([1.0, -1.0])\n\nanalytic = (A + A.T) @ x               # [3, -5]\nh = 1e-5\nnumeric = np.array([(f(x + h * e) - f(x - h * e)) / (2 * h) for e in np.eye(2)])\nnp.allclose(analytic, numeric)          # True',
    'Derive it, then check it with finite differences.',
  ),
  topic(
    'math-jacobians',
    'Jacobians and the chain rule',
    'Matrix calculus',
    'Vector-valued functions & shapes',
    'For a function from n inputs to m outputs, the Jacobian is the m × n matrix of partial derivatives ∂fᵢ/∂xⱼ. The chain rule multiplies Jacobians: if y = f(g(x)), then ∂y/∂x = (∂f/∂g)(∂g/∂x). Elementwise functions such as tanh have diagonal Jacobians, so multiplying by them is elementwise scaling. Code rarely builds Jacobians; it propagates a gradient backwards. For Y = XW + b with upstream gradient G, the gradients are GWᵀ for X, XᵀG for W and the column sums of G for b.',
    'import numpy as np\n\nX = np.ones((4, 3))          # batch of 4 inputs\nW = np.ones((3, 2))\nG = np.ones((4, 2))          # dL/dY, same shape as Y = X @ W + b\n\ndW = X.T @ G                 # (3, 2) like W\ndX = G @ W.T                 # (4, 3) like X\ndb = G.sum(axis=0)           # (2,) like b: every row used b',
    'A gradient has the shape of the thing it differentiates.',
  ),
  topic(
    'math-backprop',
    'Backpropagation',
    'Matrix calculus',
    'Reverse-mode gradients through a network',
    'Backpropagation is the chain rule applied from the loss backwards through a computation graph. The forward pass stores intermediate values; the backward pass turns the gradient of each node’s output into gradients for its inputs and parameters. Each layer only needs its own local rule: ReLU passes gradient where its input was positive, tanh multiplies by 1 − tanh², and a linear layer uses the rules for XW + b. Reverse mode costs a small multiple of the forward pass, however many parameters there are.',
    'x, w, y = 2.0, 0.5, 3.0\n# forward\nz = w * x                 # 1.0\nloss = (z - y) ** 2       # 4.0\n# backward, from the loss to w\nd_z = 2 * (z - y)         # -4.0\nd_w = d_z * x             # -8.0, because dz/dw = x',
    'Store the forward values. Apply one local rule per layer, backwards.',
  ),
  topic(
    'math-bayes',
    'Sum rule, product rule and Bayes',
    'Probability',
    'Joint, marginal & posterior',
    'Two rules generate the rest of probability. The sum rule marginalizes: p(x) = Σ_y p(x, y). The product rule factorizes: p(x, y) = p(y | x)p(x). Together they give Bayes’ theorem, p(θ | data) = p(data | θ)p(θ)/p(data), which turns a model of how data arises into a belief about its causes. The denominator p(data) = Σ_θ p(data | θ)p(θ) only normalizes. Multiplying many probabilities underflows, so work with log probabilities and subtract the maximum before exponentiating.',
    'import numpy as np\n\nprior = np.array([0.99, 0.01])          # healthy, ill\nlikelihood = np.array([0.05, 0.95])     # P(positive | each)\njoint = prior * likelihood              # product rule\nevidence = joint.sum()                  # sum rule: P(positive)\nposterior = joint / evidence            # Bayes: [0.839, 0.161]',
    'Posterior ∝ likelihood × prior. Normalize at the end.',
  ),
  topic(
    'math-moments',
    'Expectation and covariance',
    'Probability',
    'Means, variances & linear maps',
    'The expectation E[X] is a probability-weighted average, and it is linear: E[aX + bY] = aE[X] + bE[Y], even for dependent variables. The variance E[(X − E[X])²] measures spread; for vectors, the covariance matrix Σ = E[(x − μ)(x − μ)ᵀ] holds variances on the diagonal and covariances off it. Under y = Ax + b the mean becomes Aμ + b and the covariance AΣAᵀ. Independent variables have zero covariance, but zero covariance does not imply independence.',
    'import numpy as np\n\nvalues = np.array([0.0, 1.0, 2.0])\nprobs = np.array([0.25, 0.5, 0.25])\nmean = probs @ values                    # 1.0\nvar = probs @ (values - mean) ** 2       # 0.5\n\nX = np.random.default_rng(0).normal(size=(1000, 2))\nnp.cov(X, rowvar=False)                  # 2 x 2: rows are examples',
    'Centre first. Covariance transforms as AΣAᵀ.',
  ),
  topic(
    'math-gaussian',
    'The Gaussian',
    'Probability',
    'Log-densities, Cholesky & conditioning',
    'The Gaussian N(μ, Σ) is defined by a mean and a covariance, and it stays Gaussian under linear maps, marginalization and conditioning, which is why it is everywhere in machine learning. Its log-density is −½(d log 2π + log det Σ + (x − μ)ᵀΣ⁻¹(x − μ)). Compute it with a Cholesky factor Σ = LLᵀ: solve instead of inverting, and get log det Σ from the diagonal of L. Conditioning on part of x shifts the mean along the correlation and shrinks the covariance, whatever value was observed.',
    'import numpy as np\n\nmu = np.zeros(2)\nSigma = np.array([[2.0, 0.6], [0.6, 1.0]])\nx = np.array([1.0, -0.5])\n\nL = np.linalg.cholesky(Sigma)\nz = np.linalg.solve(L, x - mu)\nlog_det = 2 * np.sum(np.log(np.diag(L)))\nlog_p = -0.5 * (2 * np.log(2 * np.pi) + log_det + z @ z)',
    'Work in log space. Factor with Cholesky instead of inverting.',
  ),
  topic(
    'math-entropy',
    'Entropy and mutual information',
    'Information theory',
    'Bits, surprise & shared information',
    'The information content of an outcome with probability p is log₂(1/p) bits: rare events are surprising. Entropy H(X) = −Σ p log₂ p is the average surprise, and by Shannon’s source coding theorem it is the fewest bits per symbol any code can use on average. Joint and conditional entropies obey the chain rule H(X, Y) = H(X) + H(Y | X). Mutual information I(X; Y) = H(X) − H(X | Y) is how much one variable tells you about the other, and it is zero exactly when they are independent.',
    'import numpy as np\n\ndef entropy(p):\n    p = np.asarray(p, dtype=float)\n    p = p[p > 0]                  # 0 log 0 counts as 0\n    return -np.sum(p * np.log2(p))\n\nentropy([0.5, 0.5])               # 1.0 bit\nentropy([0.9, 0.1])               # 0.469 bits\nentropy([0.25] * 4)               # 2.0 bits',
    'Entropy is average surprise, measured in bits.',
  ),
  topic(
    'math-kl',
    'Cross-entropy and KL divergence',
    'Information theory',
    'The cost of using the wrong model',
    'If data comes from p but you code or predict it with q, the average cost is the cross-entropy H(p, q) = −Σ p log q. It splits into H(p), which nothing can beat, plus the KL divergence KL(p ‖ q) = Σ p log(p/q), the extra cost of the mismatch. Gibbs’ inequality makes KL non-negative, and zero only when q = p. KL is not symmetric, and it is infinite when q gives zero probability to something p can produce. Training a classifier with cross-entropy loss minimizes KL from the data to the model.',
    'import numpy as np\n\np = np.array([0.5, 0.5])\nq = np.array([0.9, 0.1])\ncross = -np.sum(p * np.log2(q))          # 1.737 bits\nH = -np.sum(p * np.log2(p))              # 1.0 bit\nkl = np.sum(p * np.log2(p / q))          # 0.737 bits\nnp.isclose(cross, H + kl)                # True',
    'Cross-entropy = entropy + KL. Minimizing one minimizes the other.',
  ),
  topic(
    'math-softmax',
    'Softmax and log-sum-exp',
    'Information theory',
    'Stable probabilities & the classification loss',
    'Softmax turns a vector of scores, the logits, into probabilities: exp(zᵢ)/Σⱼ exp(zⱼ). Adding a constant to every logit changes nothing, so subtracting max(z) first keeps exp from overflowing. The log of the denominator, log-sum-exp, is computed the same way: m + log Σ exp(zⱼ − m). The cross-entropy loss for true class y is logsumexp(z) − z_y, and its gradient with respect to the logits is softmax(z) − onehot(y). Libraries fuse softmax and the loss for exactly this stability and simplicity.',
    'import numpy as np\n\nz = np.array([1000.0, 1001.0, 999.0])\nm = z.max()\nlog_norm = m + np.log(np.sum(np.exp(z - m)))   # finite\nprobs = np.exp(z - log_norm)                    # [0.245, 0.665, 0.090]\nloss = log_norm - z[1]                          # true class 1: 0.408\ngrad = probs - np.eye(3)[1]                     # softmax - onehot',
    'Subtract the maximum. Fuse softmax with the loss.',
  ),
  topic(
    'math-gd',
    'Gradient descent',
    'Optimization',
    'Step size, curvature & momentum',
    'Gradient descent repeats x ← x − η∇f(x). Near a minimum f looks like a quadratic, and along each eigenvector of the Hessian the error is multiplied by (1 − ηλ) per step. That explains what you see in practice: a step size above 2/λ_max diverges, and the flattest direction, λ_min, sets how slowly the rest converges. The condition number κ = λ_max/λ_min measures how hard the problem is. Momentum keeps a velocity that accumulates consistent gradients and cancels oscillating ones, which speeds up long, narrow valleys.',
    'import numpy as np\n\nA = np.diag([1.0, 20.0])          # curvatures 1 and 20\ngrad = lambda x: A @ x            # f(x) = x.T A x / 2\nx = np.array([1.0, 1.0])\nlr = 0.09                         # below 2 / 20 = 0.1\nfor _ in range(100):\n    x = x - lr * grad(x)\nx                                 # ~[8e-5, 0]: the flat direction lags',
    'Curvature limits the step. The flattest direction sets the pace.',
  ),
  topic(
    'math-sgd',
    'Stochastic gradient descent',
    'Optimization',
    'Minibatches, noise & clipping',
    'Full gradients are expensive with millions of examples. A minibatch gradient, the average over a random handful, is an unbiased estimate of the full gradient at a fraction of the cost, so stochastic gradient descent takes many cheap, noisy steps. Shuffle every epoch, and average within a batch so the step size does not depend on the batch size. The noise means a constant learning rate keeps hovering near the optimum, so schedules lower it over time. Clipping by the global norm guards against rare exploding gradients while keeping the update’s direction.',
    'import numpy as np\n\nrng = np.random.default_rng(0)\nn, batch = 10, 4\nfor epoch in range(2):\n    order = rng.permutation(n)\n    for start in range(0, n, batch):\n        idx = order[start:start + batch]\n        # gradient = mean over X[idx], y[idx]; then take a step\n        print(epoch, idx)',
    'Noisy but unbiased: many cheap steps beat a few exact ones.',
  ),
  topic(
    'math-adam',
    'Adam and AdamW',
    'Optimization',
    'Adaptive steps, bias correction & weight decay',
    'Adam keeps two running averages per parameter: m of the gradient and v of its square. Dividing m̂ by √v̂ normalizes each parameter’s step, so parameters with large and small gradients all move at roughly the learning rate. Because m and v start at zero, early averages are biased toward zero; dividing by 1 − βᵗ corrects this. AdamW applies weight decay directly to the weights instead of adding it to the gradient, so the decay is not rescaled by √v̂. The defaults β₁ = 0.9, β₂ = 0.999 and ε = 1e-8 come from the original paper.',
    'import numpy as np\n\nparam, m, v = np.zeros(2), np.zeros(2), np.zeros(2)\ng = np.array([0.01, -50.0])                     # very different scales\nlr, b1, b2, eps, t = 0.001, 0.9, 0.999, 1e-8, 1\nm = b1 * m + (1 - b1) * g\nv = b2 * v + (1 - b2) * g**2\nm_hat, v_hat = m / (1 - b1**t), v / (1 - b2**t)\nparam -= lr * m_hat / (np.sqrt(v_hat) + eps)    # both move ~0.001',
    'Normalize the step per parameter, and decay weights separately.',
  ),
];

// Every math exercise imports NumPy, which loads the first time math practice
// starts so that other practice never downloads it.
export const MATH_PACKAGES = ['numpy'];
export const mathTopicById = Object.fromEntries(mathTopics.map((t) => [t.id, t]));
export const mathQuestions: PyQuestion[] = [
  ...linearQuestions,
  ...probabilityQuestions,
  ...optimizationQuestions,
].map((q) => ({ ...q, packages: MATH_PACKAGES }));
export const mathQuestionById = Object.fromEntries(mathQuestions.map((q) => [q.id, q]));
