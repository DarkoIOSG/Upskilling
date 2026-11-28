import type { PyQuestion } from '../lib/python-types';
import { numericSupport } from './math-support';
import { mutate, py } from './python-support';

// Probability and information theory, written and checked in NumPy.
// Each question id is stable because saved progress refers to it.

const activations = py`
  import numpy as np


  def softmax(z):
      """Softmax over the last axis; each row of a 2-D input is one example."""
      z = np.asarray(z, dtype=float)
      shifted = z - np.max(z, axis=-1, keepdims=True)
      e = np.exp(shifted)
      return e / np.sum(e, axis=-1, keepdims=True)
`;

export const probabilityQuestions: PyQuestion[] = [
  {
    type: 'code',
    id: 'math-bayes-1',
    topic: 'math-bayes',
    title: 'A positive test result',
    prompt:
      'Write p_disease_given_positive(prevalence, sensitivity, false_positive_rate). Prevalence is P(disease), sensitivity is P(positive | disease) and the false positive rate is P(positive | healthy). Use the sum rule for P(positive), then Bayes’ theorem. If P(positive) is 0, return 0.0.',
    filename: 'solution.py',
    exports: ['p_disease_given_positive'],
    starter: py`
      def p_disease_given_positive(
          prevalence: float, sensitivity: float, false_positive_rate: float
      ) -> float:
          ...
    `,
    solution: py`
      def p_disease_given_positive(
          prevalence: float, sensitivity: float, false_positive_rate: float
      ) -> float:
          true_positive = sensitivity * prevalence
          evidence = true_positive + false_positive_rate * (1 - prevalence)
          return true_positive / evidence if evidence > 0 else 0.0
    `,
    visible: {
      'test_examples.py': py`
        import pytest
        from solution import p_disease_given_positive


        def test_rare_disease():
            """1% prevalence, 90% sensitivity and 9% false positives give about 9%"""
            expected = 0.009 / (0.009 + 0.0891)
            assert p_disease_given_positive(0.01, 0.9, 0.09) == pytest.approx(expected)


        def test_common_disease():
            """At 50% prevalence the same test is far more convincing"""
            expected = 0.45 / (0.45 + 0.045)
            assert p_disease_given_positive(0.5, 0.9, 0.09) == pytest.approx(expected)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import pytest
        from solution import p_disease_given_positive


        def test_no_false_positives():
            """With no false positives, a positive result is certain"""
            assert p_disease_given_positive(0.001, 0.8, 0.0) == pytest.approx(1.0)


        def test_useless_test():
            """If the test is positive equally often either way, belief does not move"""
            assert p_disease_given_positive(0.2, 0.3, 0.3) == pytest.approx(0.2)


        def test_no_disease_at_all():
            """Zero prevalence means zero probability"""
            assert p_disease_given_positive(0.0, 0.9, 0.1) == 0.0


        def test_never_positive():
            """If a positive result is impossible, return 0.0 instead of dividing by zero"""
            assert p_disease_given_positive(0.3, 0.0, 0.0) == 0.0
      `,
    },
    hint: 'P(positive) = sensitivity × prevalence + false_positive_rate × (1 − prevalence). Divide the first term by that total.',
    explanation:
      'Bayes’ theorem weighs the likelihood by the prior. When a disease is rare, most positives come from the large healthy group, so even a good test leaves the posterior low. This base-rate effect is a classic example of inverse probability, and the same arithmetic decides how much one piece of evidence should move any classifier.',
  },
  {
    type: 'code',
    id: 'math-bayes-2',
    topic: 'math-bayes',
    title: 'Marginals and conditionals',
    prompt:
      'joint[i, j] describes P(X = i, Y = j); it may also hold raw counts, so divide by its total first. Write marginals_and_conditional(joint) that returns (p_x, p_y, p_x_given_y): both marginals by the sum rule, and the conditional table whose column j is P(X | Y = j) = P(X, Y = j)/P(Y = j). Every P(Y = j) is positive.',
    filename: 'solution.py',
    exports: ['marginals_and_conditional'],
    starter: py`
      import numpy as np


      def marginals_and_conditional(joint: np.ndarray):
          ...
    `,
    solution: py`
      import numpy as np


      def marginals_and_conditional(joint: np.ndarray):
          joint = np.asarray(joint, dtype=float)
          joint = joint / joint.sum()
          p_x = joint.sum(axis=1)
          p_y = joint.sum(axis=0)
          return p_x, p_y, joint / p_y
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        from solution import marginals_and_conditional

        joint = np.array([[0.1, 0.2], [0.3, 0.4]])


        def test_marginals():
            """Rows add up to P(X), columns to P(Y)"""
            p_x, p_y, _ = marginals_and_conditional(joint)
            np.testing.assert_allclose(p_x, [0.3, 0.7])
            np.testing.assert_allclose(p_y, [0.4, 0.6])


        def test_conditional_columns():
            """Column j is P(X | Y = j)"""
            _, _, cond = marginals_and_conditional(joint)
            np.testing.assert_allclose(cond, [[0.25, 1 / 3], [0.75, 2 / 3]])
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        from solution import marginals_and_conditional

        joint = np.array([[0.05, 0.10, 0.15], [0.20, 0.05, 0.05], [0.10, 0.20, 0.10]])


        def test_each_conditional_adds_up_to_one():
            """Every column of P(X | Y) is a distribution"""
            _, _, cond = marginals_and_conditional(joint)
            np.testing.assert_allclose(cond.sum(axis=0), np.ones(3))


        def test_product_rule_rebuilds_the_joint():
            """P(X | Y) P(Y) gives back P(X, Y)"""
            _, p_y, cond = marginals_and_conditional(joint)
            np.testing.assert_allclose(cond * p_y, joint)


        def test_not_square():
            """Works for 2 values of X and 3 of Y"""
            p_x, p_y, cond = marginals_and_conditional(np.array([[0.1, 0.2, 0.1], [0.3, 0.1, 0.2]]))
            assert p_x.shape == (2,) and p_y.shape == (3,) and cond.shape == (2, 3)
            np.testing.assert_allclose(cond[:, 0], [0.25, 0.75])


        def test_raw_counts():
            """Counts are normalized into probabilities first"""
            p_x, p_y, cond = marginals_and_conditional(np.array([[1.0, 3.0], [1.0, 1.0]]))
            np.testing.assert_allclose(p_x, [2 / 3, 1 / 3])
            np.testing.assert_allclose(p_y, [1 / 3, 2 / 3])
            np.testing.assert_allclose(cond, [[0.5, 0.75], [0.5, 0.25]])
      `,
    },
    hint: 'Divide by joint.sum() first. Then p_x = joint.sum(axis=1) and p_y = joint.sum(axis=0). Broadcasting joint / p_y divides each column j by p_y[j].',
    explanation:
      'The sum rule marginalizes by adding over the variable you do not need, and the product rule P(X, Y) = P(X | Y)P(Y) rearranges into the conditional. Which axis you sum or divide along is the whole difference between P(X | Y) and P(Y | X), the most common slip in probability code.',
  },
  {
    type: 'code',
    id: 'math-bayes-3',
    topic: 'math-bayes',
    title: 'The bent coin',
    prompt:
      'A coin lands heads with unknown probability θ. With a uniform prior over a grid of θ values strictly between 0 and 1, the posterior after h heads and t tails is proportional to θʰ(1 − θ)ᵗ. Write coin_posterior(heads, tails, grid) that returns (posterior, mean): the posterior over the grid, adding up to 1, and its mean. Work with log probabilities and subtract the maximum before exponentiating, so thousands of flips do not underflow to zero.',
    filename: 'solution.py',
    exports: ['coin_posterior'],
    starter: py`
      import numpy as np


      def coin_posterior(heads: int, tails: int, grid: np.ndarray):
          ...
    `,
    solution: py`
      import numpy as np


      def coin_posterior(heads: int, tails: int, grid: np.ndarray):
          grid = np.asarray(grid, dtype=float)
          log_post = heads * np.log(grid) + tails * np.log1p(-grid)
          post = np.exp(log_post - log_post.max())
          post /= post.sum()
          return post, float(post @ grid)
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        import pytest
        from solution import coin_posterior

        grid = np.linspace(0.005, 0.995, 199)


        def test_no_data_keeps_the_uniform_prior():
            """With no flips, every grid value is equally likely"""
            post, mean = coin_posterior(0, 0, grid)
            np.testing.assert_allclose(post, np.full(199, 1 / 199))
            assert mean == pytest.approx(0.5)


        def test_adds_up_to_one():
            """The posterior is a distribution over the grid"""
            post, _ = coin_posterior(3, 1, grid)
            assert post.sum() == pytest.approx(1.0)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        import pytest
        from solution import coin_posterior

        grid = np.linspace(0.0005, 0.9995, 1000)


        def test_laplace_rule_of_succession():
            """The posterior mean is close to (h + 1) / (n + 2)"""
            _, mean = coin_posterior(7, 3, grid)
            assert mean == pytest.approx(8 / 12, abs=1e-3)


        def test_peaks_at_the_observed_frequency():
            """The most probable theta is near h / n"""
            post, _ = coin_posterior(30, 10, grid)
            assert grid[np.argmax(post)] == pytest.approx(0.75, abs=1e-3)


        def test_many_flips_do_not_underflow():
            """6000 heads and 4000 tails still give a valid posterior"""
            post, mean = coin_posterior(6000, 4000, grid)
            assert np.all(np.isfinite(post))
            assert post.sum() == pytest.approx(1.0)
            assert mean == pytest.approx(0.6, abs=1e-3)


        def test_more_data_narrows_the_posterior():
            """Ten times the data gives a much tighter posterior"""

            def spread(h, t):
                post, mean = coin_posterior(h, t, grid)
                return np.sqrt(post @ (grid - mean) ** 2)

            assert spread(60, 40) < spread(6, 4) / 2
      `,
    },
    hint: 'log_post = heads * np.log(grid) + tails * np.log1p(-grid). Then post = np.exp(log_post - log_post.max()), divided by its sum. The mean is post @ grid.',
    explanation:
      'This is MacKay’s bent coin: the posterior is proportional to likelihood times prior, and its mean (h + 1)/(n + 2) is Laplace’s rule of succession, pulled slightly toward ½ by the prior. Products of thousands of probabilities underflow, so inference code works with log probabilities and subtracts the maximum before normalizing, the same trick as log-sum-exp.',
  },
  {
    type: 'code',
    id: 'math-moments-1',
    topic: 'math-moments',
    title: 'Mean and variance of a distribution',
    prompt:
      'Write mean_and_variance(values, probs) for a discrete random variable that takes values[i] with probability probs[i]. Return (E[X], Var[X]), where Var[X] = E[(X − E[X])²]. Raise ValueError if any probability is negative or if they do not add up to 1 (within 1e-9).',
    filename: 'solution.py',
    exports: ['mean_and_variance'],
    starter: py`
      import numpy as np


      def mean_and_variance(values, probs) -> tuple[float, float]:
          ...
    `,
    solution: py`
      import numpy as np


      def mean_and_variance(values, probs) -> tuple[float, float]:
          values = np.asarray(values, dtype=float)
          probs = np.asarray(probs, dtype=float)
          if np.any(probs < 0) or abs(probs.sum() - 1) > 1e-9:
              raise ValueError("probabilities must be non-negative and add up to 1")
          mean = probs @ values
          return float(mean), float(probs @ (values - mean) ** 2)
    `,
    visible: {
      'test_examples.py': py`
        import pytest
        from solution import mean_and_variance


        def test_fair_die():
            """A fair die has mean 3.5 and variance 35/12"""
            mean, var = mean_and_variance([1, 2, 3, 4, 5, 6], [1 / 6] * 6)
            assert mean == pytest.approx(3.5)
            assert var == pytest.approx(35 / 12)


        def test_rejects_probabilities_that_do_not_add_up():
            """Probabilities that add up to 1.1 are rejected"""
            with pytest.raises(ValueError):
                mean_and_variance([0, 1], [0.5, 0.6])
      `,
    },
    hidden: {
      'test_extra.py': py`
        import pytest
        from solution import mean_and_variance


        def test_biased_coin():
            """A 0/1 variable with P(1) = 0.3 has mean 0.3 and variance 0.21"""
            mean, var = mean_and_variance([0, 1], [0.7, 0.3])
            assert mean == pytest.approx(0.3)
            assert var == pytest.approx(0.21)


        def test_certain_outcome_has_no_variance():
            """A certain outcome has variance 0"""
            assert mean_and_variance([4.0, 9.0], [1.0, 0.0]) == pytest.approx((4.0, 0.0))


        def test_shift_and_scale():
            """Var[3X + 5] = 9 Var[X]"""
            probs = [0.2, 0.5, 0.3]
            _, var = mean_and_variance([1, 2, 3], probs)
            _, scaled = mean_and_variance([8, 11, 14], probs)
            assert scaled == pytest.approx(9 * var)


        def test_rejects_negative_probabilities():
            """A negative probability is rejected even if the total is 1"""
            with pytest.raises(ValueError):
                mean_and_variance([0, 1, 2], [0.6, -0.1, 0.5])


        def test_large_values_stay_accurate():
            """Centring first avoids cancellation for values near 1e9"""
            mean, var = mean_and_variance([1e9 + 1, 1e9 + 3], [0.5, 0.5])
            assert mean == pytest.approx(1e9 + 2)
            assert var == pytest.approx(1.0)
      `,
    },
    hint: 'Convert both to arrays. The mean is probs @ values; the variance is probs @ (values - mean) ** 2. Check np.any(probs < 0) and abs(probs.sum() - 1) > 1e-9 first.',
    explanation:
      'Expectation is a probability-weighted average, and variance is the expected squared distance from the mean. The shortcut E[X²] − E[X]² is algebraically equal but subtracts two huge, nearly equal numbers when values are large, losing every significant digit. Centring first, as here, keeps the result accurate.',
  },
  {
    type: 'code',
    id: 'math-moments-2',
    topic: 'math-moments',
    title: 'Sample covariance matrix',
    prompt:
      'Write covariance(X) for data X of shape (n, d), one example per row. Return the d × d sample covariance matrix: centre each column, then compute XcᵀXc/(n − 1). np.cov treats each row as a variable unless told otherwise, so check its convention before you use it.',
    filename: 'solution.py',
    exports: ['covariance'],
    starter: py`
      import numpy as np


      def covariance(X: np.ndarray) -> np.ndarray:
          ...
    `,
    solution: py`
      import numpy as np


      def covariance(X: np.ndarray) -> np.ndarray:
          X = np.asarray(X, dtype=float)
          centred = X - X.mean(axis=0)
          return centred.T @ centred / (len(X) - 1)
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        from solution import covariance

        X = np.array([[1.0, 2.0], [2.0, 4.0], [3.0, 7.0]])


        def test_shape_is_features_by_features():
            """Three examples of two features give a 2 x 2 matrix"""
            assert covariance(X).shape == (2, 2)


        def test_known_values():
            """Variances on the diagonal, the covariance off it"""
            np.testing.assert_allclose(covariance(X), [[1.0, 2.5], [2.5, 19 / 3]])
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        from solution import covariance

        rng = np.random.default_rng(9)
        X = rng.normal(size=(50, 4)) @ rng.normal(size=(4, 4))


        def test_matches_numpy():
            """Agrees with np.cov(X, rowvar=False)"""
            np.testing.assert_allclose(covariance(X), np.cov(X, rowvar=False), atol=1e-12)


        def test_symmetric_positive_semidefinite():
            """The matrix is symmetric with no negative eigenvalues"""
            C = covariance(X)
            np.testing.assert_allclose(C, C.T, atol=1e-12)
            assert np.all(np.linalg.eigvalsh(C) > -1e-10)


        def test_ignores_the_mean():
            """Shifting every example by a constant changes nothing"""
            np.testing.assert_allclose(covariance(X + 100.0), covariance(X), atol=1e-9)


        def test_divides_by_n_minus_one():
            """The diagonal matches np.var with ddof=1"""
            np.testing.assert_allclose(np.diag(covariance(X)), X.var(axis=0, ddof=1), atol=1e-12)
      `,
    },
    hint: 'Centre with X - X.mean(axis=0). Then centred.T @ centred is d × d; divide it by n - 1. If you use np.cov instead, pass rowvar=False.',
    explanation:
      'Entry (i, j) averages the product of feature i’s and feature j’s deviations from their means, so the diagonal holds variances and the off-diagonal entries show how features move together. Dividing by n − 1 rather than n corrects for measuring deviations from the sample mean instead of the true one. Every covariance matrix is symmetric and positive semidefinite, which PCA and Gaussians rely on.',
  },
  {
    type: 'code',
    id: 'math-moments-3',
    topic: 'math-moments',
    title: 'Linear maps of a random vector',
    prompt:
      'x has mean μ and covariance Σ. Write affine_moments(mu, Sigma, A, b) that returns the mean and covariance of y = Ax + b. Linearity of expectation gives E[y] = Aμ + b; the covariance is AΣAᵀ, and the shift b does not change it. A need not be square.',
    filename: 'solution.py',
    exports: ['affine_moments'],
    starter: py`
      import numpy as np


      def affine_moments(mu, Sigma, A, b):
          ...
    `,
    solution: py`
      import numpy as np


      def affine_moments(mu, Sigma, A, b):
          A = np.asarray(A, dtype=float)
          return A @ mu + b, A @ Sigma @ A.T
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        from solution import affine_moments

        mu = np.array([1.0, 2.0])
        Sigma = np.array([[2.0, 0.5], [0.5, 1.0]])


        def test_identity_keeps_everything():
            """y = x keeps the mean and covariance"""
            mean, cov = affine_moments(mu, Sigma, np.eye(2), np.zeros(2))
            np.testing.assert_allclose(mean, mu)
            np.testing.assert_allclose(cov, Sigma)


        def test_shift_moves_only_the_mean():
            """Adding b moves the mean and leaves the covariance"""
            mean, cov = affine_moments(mu, Sigma, np.eye(2), np.array([10.0, -1.0]))
            np.testing.assert_allclose(mean, [11.0, 1.0])
            np.testing.assert_allclose(cov, Sigma)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        import pytest
        from solution import affine_moments

        mu = np.array([1.0, 2.0, -1.0])
        Sigma = np.array([[2.0, 0.3, 0.0], [0.3, 1.0, 0.2], [0.0, 0.2, 0.5]])


        def test_sum_of_two_variables():
            """Var[x1 + x2] = Var[x1] + Var[x2] + 2 Cov[x1, x2]"""
            _, cov = affine_moments(mu, Sigma, np.array([[1.0, 1.0, 0.0]]), np.zeros(1))
            assert cov.shape == (1, 1)
            assert cov[0, 0] == pytest.approx(2.0 + 1.0 + 2 * 0.3)


        def test_rectangular_map():
            """A 2 x 3 map gives a 2-vector mean and a 2 x 2 covariance"""
            A = np.array([[1.0, 0.0, 2.0], [0.0, -1.0, 1.0]])
            mean, cov = affine_moments(mu, Sigma, A, np.array([0.5, 0.0]))
            np.testing.assert_allclose(mean, [-0.5, -3.0])
            assert cov.shape == (2, 2)


        def test_matches_samples():
            """Agrees with the moments of 200,000 transformed samples"""
            rng = np.random.default_rng(1)
            A = np.array([[1.0, 2.0, 0.0], [0.5, 0.0, -1.0]])
            b = np.array([3.0, -2.0])
            y = rng.multivariate_normal(mu, Sigma, size=200_000) @ A.T + b
            mean, cov = affine_moments(mu, Sigma, A, b)
            np.testing.assert_allclose(mean, y.mean(axis=0), atol=0.03)
            np.testing.assert_allclose(cov, np.cov(y, rowvar=False), atol=0.1)
      `,
    },
    hint: 'The mean is A @ mu + b. The covariance is A @ Sigma @ A.T: deviations from the mean are multiplied by A, and b cancels out.',
    explanation:
      'y − E[y] = A(x − μ), so Cov[y] = E[A(x − μ)(x − μ)ᵀAᵀ] = AΣAᵀ. This one rule gives the variance of a sum, the uncertainty of a linear model’s prediction, and the shape of a distribution after any linear layer. It holds for any distribution, not only Gaussians.',
  },
  {
    type: 'code',
    id: 'math-gaussian-1',
    topic: 'math-gaussian',
    title: 'Gaussian log-density',
    prompt:
      'Write gaussian_logpdf(x, mu, sigma) for the univariate normal distribution: −½log(2πσ²) − (x − μ)²/(2σ²). Work directly in log space instead of taking the log of the density, so points far in the tail give a large negative number rather than −inf. x may be a number or an array. Raise ValueError if sigma is not positive.',
    filename: 'solution.py',
    exports: ['gaussian_logpdf'],
    starter: py`
      import numpy as np


      def gaussian_logpdf(x, mu: float, sigma: float):
          ...
    `,
    solution: py`
      import numpy as np


      def gaussian_logpdf(x, mu: float, sigma: float):
          if sigma <= 0:
              raise ValueError("sigma must be positive")
          x = np.asarray(x, dtype=float)
          return -0.5 * np.log(2 * np.pi * sigma**2) - (x - mu) ** 2 / (2 * sigma**2)
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        import pytest
        from solution import gaussian_logpdf


        def test_standard_normal_at_zero():
            """log N(0 | 0, 1) = -log(2 pi) / 2"""
            assert gaussian_logpdf(0.0, 0.0, 1.0) == pytest.approx(-0.5 * np.log(2 * np.pi))


        def test_works_on_arrays():
            """Returns one value per input"""
            out = gaussian_logpdf(np.array([0.0, 1.0, -1.0]), 0.0, 1.0)
            assert out.shape == (3,)
            assert out[1] == pytest.approx(out[2])
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        import pytest
        from solution import gaussian_logpdf


        def test_wider_distribution():
            """For sigma = 2, one standard deviation from the mean"""
            expected = -0.5 * np.log(2 * np.pi * 4.0) - 0.5
            assert gaussian_logpdf(5.0, 3.0, 2.0) == pytest.approx(expected)


        def test_far_tail_is_finite():
            """At 50 standard deviations the log-density is about -1250.9, not -inf"""
            value = gaussian_logpdf(50.0, 0.0, 1.0)
            assert np.isfinite(value)
            assert value == pytest.approx(-1250 - 0.5 * np.log(2 * np.pi))


        def test_integrates_to_one():
            """The density adds up to 1 over the real line"""
            x = np.linspace(-10, 14, 24001)
            density = np.exp(gaussian_logpdf(x, 2.0, 1.5))
            assert np.sum(density) * (x[1] - x[0]) == pytest.approx(1.0, abs=1e-6)


        def test_rejects_non_positive_sigma():
            """sigma = 0 is not a distribution"""
            with pytest.raises(ValueError):
                gaussian_logpdf(0.0, 0.0, 0.0)
      `,
    },
    hint: 'Write the formula term by term: -0.5 * np.log(2 * np.pi * sigma**2) minus (x - mu) ** 2 / (2 * sigma**2). Check sigma before computing.',
    explanation:
      'Log-densities turn products of likelihoods into sums, and they stay representable where densities underflow: exp(−1250) is 0 in floating point, but −1250 is an ordinary number. Minimizing the negative log-likelihood of a Gaussian with fixed σ is exactly minimizing squared error, which is why least squares is maximum likelihood under Gaussian noise.',
  },
  {
    type: 'code',
    id: 'math-gaussian-2',
    topic: 'math-gaussian',
    title: 'Multivariate log-density with Cholesky',
    prompt:
      'Write mvn_logpdf(x, mu, Sigma) for a d-dimensional Gaussian: −½(d log 2π + log det Σ + (x − μ)ᵀΣ⁻¹(x − μ)). Do not invert Σ or call det. Factor Σ = LLᵀ with np.linalg.cholesky, solve Lz = x − μ so that the quadratic term is zᵀz, and use log det Σ = 2 Σᵢ log Lᵢᵢ.',
    filename: 'solution.py',
    exports: ['mvn_logpdf'],
    starter: py`
      import numpy as np


      def mvn_logpdf(x, mu, Sigma) -> float:
          ...
    `,
    solution: py`
      import numpy as np


      def mvn_logpdf(x, mu, Sigma) -> float:
          x = np.asarray(x, dtype=float)
          L = np.linalg.cholesky(Sigma)
          z = np.linalg.solve(L, x - mu)
          log_det = 2 * np.sum(np.log(np.diag(L)))
          return float(-0.5 * (len(x) * np.log(2 * np.pi) + log_det + z @ z))
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        import pytest
        from solution import mvn_logpdf


        def test_standard_normal_in_two_dimensions():
            """At the mean of N(0, I) in 2-D the log-density is -log(2 pi)"""
            assert mvn_logpdf(np.zeros(2), np.zeros(2), np.eye(2)) == pytest.approx(-np.log(2 * np.pi))


        def test_diagonal_covariance_factorizes():
            """Independent coordinates add their univariate log-densities"""
            x, mu, var = np.array([1.0, -2.0]), np.array([0.0, 1.0]), np.array([4.0, 0.25])
            univariate = -0.5 * np.log(2 * np.pi * var) - (x - mu) ** 2 / (2 * var)
            assert mvn_logpdf(x, mu, np.diag(var)) == pytest.approx(univariate.sum())
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        import pytest
        from solution import mvn_logpdf


        def test_correlated_covariance():
            """Matches the textbook formula with inv and det for a 2 x 2 case"""
            Sigma = np.array([[2.0, 0.8], [0.8, 1.0]])
            x, mu = np.array([1.0, 0.5]), np.array([0.2, -0.3])
            d = x - mu
            quad = d @ np.linalg.inv(Sigma) @ d
            expected = -0.5 * (2 * np.log(2 * np.pi) + np.log(np.linalg.det(Sigma)) + quad)
            assert mvn_logpdf(x, mu, Sigma) == pytest.approx(expected)


        def test_high_dimension_does_not_underflow():
            """In 400 dimensions with variance 1e-4, det underflows but the answer is finite"""
            d = 400
            value = mvn_logpdf(np.zeros(d), np.zeros(d), 1e-4 * np.eye(d))
            assert np.isfinite(value)
            assert value == pytest.approx(-0.5 * (d * np.log(2 * np.pi) + d * np.log(1e-4)))


        def test_rescaling_changes_only_the_volume_term():
            """Scaling x and mu by 10 and Sigma by 100 lowers log p by d log 10"""
            Sigma = np.array([[2.0, 0.8, 0.0], [0.8, 1.0, 0.3], [0.0, 0.3, 0.5]])
            x, mu = np.array([1.0, 0.5, -0.2]), np.array([0.2, -0.3, 0.1])
            base = mvn_logpdf(x, mu, Sigma)
            assert mvn_logpdf(10 * x, 10 * mu, 100 * Sigma) == pytest.approx(base - 3 * np.log(10))
      `,
    },
    hint: 'L = np.linalg.cholesky(Sigma), then z = np.linalg.solve(L, x - mu). The quadratic term is z @ z, and log det Σ is 2 * np.sum(np.log(np.diag(L))).',
    explanation:
      'With Σ = LLᵀ, (x − μ)ᵀΣ⁻¹(x − μ) = ‖L⁻¹(x − μ)‖², and det Σ is the squared product of L’s diagonal. Summing the logs of that diagonal never forms the tiny or huge determinant itself, and the factorization doubles as a check that Σ really is a covariance. Gaussian processes, Kalman filters and VAEs compute log-likelihoods this way.',
  },
  {
    type: 'code',
    id: 'math-gaussian-3',
    topic: 'math-gaussian',
    title: 'Condition a Gaussian',
    prompt:
      'x = [a, b] is jointly Gaussian with mean mu and covariance Sigma, where b is the last k coordinates and k = len(b_value). Write condition(mu, Sigma, b_value) that returns the mean and covariance of p(a | b = b_value): μₐ + ΣₐᵦΣᵦᵦ⁻¹(b − μᵦ) and Σₐₐ − ΣₐᵦΣᵦᵦ⁻¹Σᵦₐ. Use np.linalg.solve for the products with Σᵦᵦ⁻¹.',
    filename: 'solution.py',
    exports: ['condition'],
    starter: py`
      import numpy as np


      def condition(mu, Sigma, b_value):
          ...
    `,
    solution: py`
      import numpy as np


      def condition(mu, Sigma, b_value):
          mu = np.asarray(mu, dtype=float)
          Sigma = np.asarray(Sigma, dtype=float)
          b_value = np.atleast_1d(np.asarray(b_value, dtype=float))
          split = len(mu) - len(b_value)
          a, b = slice(0, split), slice(split, len(mu))
          gain = np.linalg.solve(Sigma[b, b], Sigma[b, a]).T
          mean = mu[a] + gain @ (b_value - mu[b])
          cov = Sigma[a, a] - gain @ Sigma[b, a]
          return mean, cov
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        from solution import condition

        mu = np.array([1.0, 2.0])
        Sigma = np.array([[2.0, 1.0], [1.0, 1.0]])


        def test_bivariate_mean():
            """Observing b one unit above its mean moves a by Sigma_ab / Sigma_bb"""
            mean, _ = condition(mu, Sigma, np.array([3.0]))
            np.testing.assert_allclose(mean, [2.0])


        def test_bivariate_variance():
            """The variance drops from 2 to 2 - 1/1 = 1"""
            _, cov = condition(mu, Sigma, np.array([3.0]))
            np.testing.assert_allclose(cov, [[1.0]])
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        from solution import condition


        def test_independent_blocks_do_not_change():
            """With no correlation, observing b tells us nothing about a"""
            mean, cov = condition(np.zeros(3), np.diag([2.0, 3.0, 4.0]), np.array([10.0]))
            np.testing.assert_allclose(mean, [0.0, 0.0])
            np.testing.assert_allclose(cov, np.diag([2.0, 3.0]))


        def test_covariance_does_not_depend_on_the_observation():
            """The conditional covariance is the same for any observed value"""
            rng = np.random.default_rng(12)
            M = rng.normal(size=(4, 4))
            Sigma = M @ M.T + np.eye(4)
            _, cov1 = condition(np.zeros(4), Sigma, np.array([0.0, 0.0]))
            _, cov2 = condition(np.zeros(4), Sigma, np.array([5.0, -3.0]))
            np.testing.assert_allclose(cov1, cov2)


        def test_observing_reduces_uncertainty():
            """The marginal covariance minus the conditional one is positive semidefinite"""
            rng = np.random.default_rng(13)
            M = rng.normal(size=(5, 5))
            Sigma = M @ M.T + 0.5 * np.eye(5)
            _, cov = condition(np.zeros(5), Sigma, np.zeros(2))
            assert cov.shape == (3, 3)
            assert np.all(np.linalg.eigvalsh(Sigma[:3, :3] - cov) > -1e-10)


        def test_matches_regression_on_samples():
            """The conditional mean is the best linear prediction of a from b"""
            rng = np.random.default_rng(14)
            Sigma = np.array([[1.0, 0.6, 0.3], [0.6, 2.0, 0.5], [0.3, 0.5, 1.5]])
            mu = np.array([1.0, -1.0, 0.5])
            x = rng.multivariate_normal(mu, Sigma, size=100_000)
            design = np.column_stack([x[:, 1:], np.ones(len(x))])
            coef, *_ = np.linalg.lstsq(design, x[:, 0], rcond=None)
            b_value = np.array([0.0, 1.0])
            mean, _ = condition(mu, Sigma, b_value)
            np.testing.assert_allclose(mean, [coef[:2] @ b_value + coef[2]], atol=0.02)
      `,
    },
    hint: 'The a-block is the first len(mu) - k coordinates. Compute gain = np.linalg.solve(Sigma[b, b], Sigma[b, a]).T, then mean = mu[a] + gain @ (b_value - mu[b]) and cov = Sigma[a, a] - gain @ Sigma[b, a].',
    explanation:
      'Conditioning a Gaussian gives another Gaussian whose mean shifts along the correlation and whose covariance shrinks by the Schur complement, whatever value was observed. The gain ΣₐᵦΣᵦᵦ⁻¹ is the coefficient of a linear regression of a on b, and it is the heart of Kalman filters and Gaussian process prediction.',
  },
  {
    type: 'code',
    id: 'math-entropy-1',
    topic: 'math-entropy',
    title: 'Entropy in bits',
    prompt:
      'Write entropy(p, base=2.0) for a probability vector p: H = −Σ pᵢ log pᵢ, in bits by default. Outcomes with probability 0 contribute nothing, since p log p → 0 as p → 0, so skip them rather than letting 0 × log 0 become NaN.',
    filename: 'solution.py',
    exports: ['entropy'],
    starter: py`
      import numpy as np


      def entropy(p, base: float = 2.0) -> float:
          ...
    `,
    solution: py`
      import numpy as np


      def entropy(p, base: float = 2.0) -> float:
          p = np.asarray(p, dtype=float)
          nonzero = p[p > 0]
          return float(-np.sum(nonzero * np.log(nonzero)) / np.log(base))
    `,
    visible: {
      'test_examples.py': py`
        import pytest
        from solution import entropy


        def test_fair_coin():
            """A fair coin carries 1 bit"""
            assert entropy([0.5, 0.5]) == pytest.approx(1.0)


        def test_eight_equal_outcomes():
            """Eight equally likely outcomes carry 3 bits"""
            assert entropy([1 / 8] * 8) == pytest.approx(3.0)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        import pytest
        from solution import entropy


        def test_certain_outcome():
            """A certain outcome has zero entropy, with no NaN from 0 log 0"""
            assert entropy([1.0, 0.0, 0.0]) == 0.0


        def test_biased_coin():
            """H(0.9, 0.1) is about 0.469 bits"""
            assert entropy([0.9, 0.1]) == pytest.approx(-(0.9 * np.log2(0.9) + 0.1 * np.log2(0.1)))


        def test_nats():
            """With base e, a fair coin carries log 2 nats"""
            assert entropy([0.5, 0.5], base=np.e) == pytest.approx(np.log(2))


        def test_uniform_is_the_maximum():
            """No distribution over 4 outcomes beats the uniform one"""
            rng = np.random.default_rng(0)
            for _ in range(20):
                assert entropy(rng.dirichlet(np.ones(4))) <= 2.0 + 1e-12


        def test_impossible_outcomes_do_not_count():
            """Adding zero-probability outcomes leaves the entropy unchanged"""
            assert entropy([0.25, 0.0, 0.75, 0.0]) == pytest.approx(entropy([0.25, 0.75]))
      `,
    },
    hint: 'Keep only the positive entries, nonzero = p[p > 0], then compute -np.sum(nonzero * np.log(nonzero)). Dividing by np.log(base) converts nats to bits.',
    explanation:
      'Entropy is the average Shannon information content, log(1/p), so rare outcomes are surprising and certain ones carry nothing. MacKay shows it is the number of bits per symbol an optimal code needs on average. It is largest for the uniform distribution, log₂ of the number of outcomes, and changing the log base only changes the units.',
  },
  {
    type: 'code',
    id: 'math-entropy-2',
    topic: 'math-entropy',
    title: 'Conditional entropy',
    prompt:
      'joint[i, j] is P(X = i, Y = j). Write conditional_entropy(joint) that returns H(Y | X) in bits: the average, over values of X, of the entropy of Y given that value. The chain rule H(X, Y) = H(X) + H(Y | X) gives a short way to compute it. Treat 0 log 0 as 0.',
    filename: 'solution.py',
    exports: ['conditional_entropy'],
    starter: py`
      import numpy as np


      def conditional_entropy(joint) -> float:
          ...
    `,
    solution: py`
      import numpy as np


      def _h(p):
          p = p[p > 0]
          return float(-np.sum(p * np.log2(p)))


      def conditional_entropy(joint) -> float:
          joint = np.asarray(joint, dtype=float)
          return _h(joint.ravel()) - _h(joint.sum(axis=1))
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        import pytest
        from solution import conditional_entropy


        def test_independent_variables():
            """If X and Y are independent, knowing X leaves H(Y) = 1 bit"""
            assert conditional_entropy(np.full((2, 2), 0.25)) == pytest.approx(1.0)


        def test_y_is_a_copy_of_x():
            """If Y = X, nothing is left to learn"""
            assert conditional_entropy(np.diag([0.5, 0.5])) == pytest.approx(0.0)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        import pytest
        from solution import conditional_entropy


        def h(p):
            p = np.asarray(p, dtype=float).ravel()
            p = p[p > 0]
            return -np.sum(p * np.log2(p))


        joint = np.array(
            [
                [1 / 8, 1 / 16, 1 / 32, 1 / 32],
                [1 / 16, 1 / 8, 1 / 32, 1 / 32],
                [1 / 16, 1 / 16, 1 / 16, 1 / 16],
                [1 / 4, 0.0, 0.0, 0.0],
            ]
        )


        def test_a_worked_table():
            """For this table H(Y | X) is 11/8 bits"""
            assert conditional_entropy(joint) == pytest.approx(11 / 8)


        def test_chain_rule():
            """H(X) + H(Y | X) = H(X, Y)"""
            assert h(joint.sum(axis=1)) + conditional_entropy(joint) == pytest.approx(h(joint))


        def test_conditioning_does_not_add_uncertainty():
            """H(Y | X) is never more than H(Y)"""
            rng = np.random.default_rng(3)
            for _ in range(20):
                table = rng.dirichlet(np.ones(12)).reshape(3, 4)
                assert conditional_entropy(table) <= h(table.sum(axis=0)) + 1e-12


        def test_uses_the_right_direction():
            """Transposing the table gives H(X | Y) = 13/8 bits instead"""
            assert conditional_entropy(joint.T) == pytest.approx(13 / 8)
      `,
    },
    hint: 'Write a small helper h(p) for the entropy of an array of probabilities that skips zeros. Then H(Y | X) = h(joint.ravel()) - h(joint.sum(axis=1)).',
    explanation:
      'Conditional entropy is the uncertainty about Y that remains once X is known. The chain rule says the information in the pair is the information in X plus whatever Y adds on top, so subtracting H(X) from H(X, Y) leaves H(Y | X). On average, conditioning never increases entropy, although one particular observation can.',
  },
  {
    type: 'code',
    id: 'math-entropy-3',
    topic: 'math-entropy',
    title: 'Mutual information',
    prompt:
      'Write mutual_information(joint) that returns I(X; Y) in bits for a joint table joint[i, j] = P(X = i, Y = j): the sum over cells of p(x, y) log₂[p(x, y)/(p(x)p(y))], skipping cells where p(x, y) = 0. It measures how many bits knowing one variable tells you about the other.',
    filename: 'solution.py',
    exports: ['mutual_information'],
    starter: py`
      import numpy as np


      def mutual_information(joint) -> float:
          ...
    `,
    solution: py`
      import numpy as np


      def mutual_information(joint) -> float:
          joint = np.asarray(joint, dtype=float)
          independent = np.outer(joint.sum(axis=1), joint.sum(axis=0))
          mask = joint > 0
          return float(np.sum(joint[mask] * np.log2(joint[mask] / independent[mask])))
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        import pytest
        from solution import mutual_information


        def test_independent_variables_share_nothing():
            """Independent X and Y have zero mutual information"""
            joint = np.outer([0.3, 0.7], [0.4, 0.6])
            assert mutual_information(joint) == pytest.approx(0.0, abs=1e-12)


        def test_a_copy_shares_everything():
            """If Y = X, uniform over 4 values, I(X; Y) = 2 bits"""
            assert mutual_information(np.eye(4) / 4) == pytest.approx(2.0)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        import pytest
        from solution import mutual_information


        def h(p):
            p = np.asarray(p, dtype=float).ravel()
            p = p[p > 0]
            return -np.sum(p * np.log2(p))


        rng = np.random.default_rng(21)
        joint = rng.dirichlet(np.ones(12)).reshape(3, 4)


        def test_symmetric():
            """I(X; Y) = I(Y; X)"""
            assert mutual_information(joint) == pytest.approx(mutual_information(joint.T))


        def test_entropy_identity():
            """I(X; Y) = H(X) + H(Y) - H(X, Y)"""
            expected = h(joint.sum(axis=1)) + h(joint.sum(axis=0)) - h(joint)
            assert mutual_information(joint) == pytest.approx(expected)


        def test_never_negative():
            """Mutual information is a KL divergence, so it is at least 0"""
            for _ in range(20):
                table = rng.dirichlet(np.ones(6)).reshape(2, 3)
                assert mutual_information(table) >= -1e-12


        def test_noisy_channel():
            """A channel that flips bits with probability 0.1 carries 1 - H(0.1) bits per use"""
            f = 0.1
            channel = 0.5 * np.array([[1 - f, f], [f, 1 - f]])
            capacity = 1 + f * np.log2(f) + (1 - f) * np.log2(1 - f)
            assert mutual_information(channel) == pytest.approx(capacity)
      `,
    },
    hint: 'np.outer(p_x, p_y) is the table you would see if X and Y were independent. Compare it with the joint cell by cell, only where joint > 0, and add up joint * np.log2(joint / independent).',
    explanation:
      'Mutual information is the KL divergence between the joint distribution and the product of its marginals, so it is zero exactly when X and Y are independent, and never negative. It equals H(X) − H(X | Y), the reduction in uncertainty about X from seeing Y. For a noisy channel it is the information that gets through, and its maximum over input distributions is the channel’s capacity.',
  },
  {
    type: 'code',
    id: 'math-kl-1',
    topic: 'math-kl',
    title: 'KL divergence',
    prompt:
      'Write kl_divergence(p, q) = Σ pᵢ log(pᵢ/qᵢ), in nats, for two distributions over the same outcomes. Terms where pᵢ = 0 contribute 0. If some qᵢ = 0 where pᵢ > 0, q calls a possible outcome impossible and the divergence is infinite: return np.inf.',
    filename: 'solution.py',
    exports: ['kl_divergence'],
    starter: py`
      import numpy as np


      def kl_divergence(p, q) -> float:
          ...
    `,
    solution: py`
      import numpy as np


      def kl_divergence(p, q) -> float:
          p = np.asarray(p, dtype=float)
          q = np.asarray(q, dtype=float)
          mask = p > 0
          if np.any(q[mask] == 0):
              return float(np.inf)
          return float(np.sum(p[mask] * np.log(p[mask] / q[mask])))
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        import pytest
        from solution import kl_divergence


        def test_same_distribution():
            """KL(p || p) = 0"""
            assert kl_divergence([0.2, 0.5, 0.3], [0.2, 0.5, 0.3]) == pytest.approx(0.0)


        def test_known_value():
            """KL([0.5, 0.5] || [0.9, 0.1])"""
            expected = 0.5 * np.log(0.5 / 0.9) + 0.5 * np.log(0.5 / 0.1)
            assert kl_divergence([0.5, 0.5], [0.9, 0.1]) == pytest.approx(expected)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        import pytest
        from solution import kl_divergence


        def test_not_symmetric():
            """KL(p || q) and KL(q || p) differ"""
            p, q = [0.5, 0.5], [0.9, 0.1]
            assert kl_divergence(p, q) != pytest.approx(kl_divergence(q, p))


        def test_zero_in_p_is_fine():
            """Outcomes p calls impossible contribute nothing"""
            assert kl_divergence([0.0, 1.0], [0.5, 0.5]) == pytest.approx(np.log(2))


        def test_zero_in_q_is_infinite():
            """If q rules out something p allows, KL is infinite"""
            assert kl_divergence([0.5, 0.5], [1.0, 0.0]) == np.inf


        def test_gibbs_inequality():
            """KL is never negative"""
            rng = np.random.default_rng(4)
            for _ in range(50):
                assert kl_divergence(rng.dirichlet(np.ones(5)), rng.dirichlet(np.ones(5))) >= 0


        def test_shared_zero_is_skipped():
            """An outcome both distributions call impossible is skipped"""
            value = kl_divergence([0.0, 0.3, 0.7], [0.0, 0.5, 0.5])
            assert value == pytest.approx(0.3 * np.log(0.6) + 0.7 * np.log(1.4))
      `,
    },
    hint: 'Use mask = p > 0 and sum only over those entries. Before taking logs, check whether any q[mask] is 0 and return np.inf if so.',
    explanation:
      'KL(p ‖ q) is the expected extra cost, in nats, of describing data from p with a code built for q. Gibbs’ inequality makes it non-negative, and zero only when p = q, but it is not a distance: it is asymmetric, and infinite when q gives zero probability to something p can produce. That infinity is why models smooth their probabilities and never predict exactly 0.',
  },
  {
    type: 'code',
    id: 'math-kl-2',
    topic: 'math-kl',
    title: 'Cross-entropy in bits',
    prompt:
      'Write cross_entropy(p, q) = −Σ pᵢ log₂ qᵢ in bits: the average code length when data comes from p but the code was designed for q. Skip terms where pᵢ = 0. For a one-hot p this is −log₂ of the probability q gives the true outcome, exactly the classification loss, in bits instead of nats.',
    filename: 'solution.py',
    exports: ['cross_entropy'],
    starter: py`
      import numpy as np


      def cross_entropy(p, q) -> float:
          ...
    `,
    solution: py`
      import numpy as np


      def cross_entropy(p, q) -> float:
          p = np.asarray(p, dtype=float)
          q = np.asarray(q, dtype=float)
          mask = p > 0
          return float(-np.sum(p[mask] * np.log2(q[mask])))
    `,
    visible: {
      'test_examples.py': py`
        import pytest
        from solution import cross_entropy


        def test_matching_code_costs_the_entropy():
            """H(p, p) is the entropy of p"""
            assert cross_entropy([0.5, 0.25, 0.25], [0.5, 0.25, 0.25]) == pytest.approx(1.5)


        def test_one_hot_target():
            """For a one-hot p it is -log2 of q's probability for the true class"""
            assert cross_entropy([0.0, 1.0, 0.0], [0.25, 0.5, 0.25]) == pytest.approx(1.0)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        import pytest
        from solution import cross_entropy


        def h(p):
            p = np.asarray(p, dtype=float)
            p = p[p > 0]
            return -np.sum(p * np.log2(p))


        def kl_bits(p, q):
            m = p > 0
            return np.sum(p[m] * np.log2(p[m] / q[m]))


        rng = np.random.default_rng(10)


        def test_entropy_plus_kl():
            """H(p, q) = H(p) + KL(p || q)"""
            for _ in range(20):
                p, q = rng.dirichlet(np.ones(4)), rng.dirichlet(np.ones(4))
                assert cross_entropy(p, q) == pytest.approx(h(p) + kl_bits(p, q))


        def test_true_distribution_is_cheapest():
            """No q gives a shorter average code than q = p"""
            p = np.array([0.7, 0.2, 0.1])
            for _ in range(20):
                assert cross_entropy(p, rng.dirichlet(np.ones(3))) >= cross_entropy(p, p) - 1e-12


        def test_uniform_code():
            """A uniform code over 8 symbols costs 3 bits, whatever p is"""
            assert cross_entropy(rng.dirichlet(np.ones(8)), np.full(8, 1 / 8)) == pytest.approx(3.0)


        def test_skips_impossible_outcomes():
            """Outcomes p calls impossible cost nothing, even if q gives them 0"""
            assert cross_entropy([1.0, 0.0], [0.5, 0.0]) == pytest.approx(1.0)
      `,
    },
    hint: 'Mask with p > 0 and return -np.sum(p[mask] * np.log2(q[mask])). Use log2 so the answer is in bits.',
    explanation:
      'An optimal code gives an outcome of probability q a codeword of about log₂(1/q) bits, so coding data from p with q’s code costs H(p, q) bits on average: the entropy H(p) plus the KL penalty for the mismatch. Training a classifier with cross-entropy loss therefore minimizes KL(data ‖ model), since H(data) is a constant the model cannot change.',
  },
  {
    type: 'code',
    id: 'math-kl-3',
    topic: 'math-kl',
    title: 'KL between Gaussians',
    prompt:
      'Write kl_gaussians(mu1, s1, mu2, s2) for KL(N(μ₁, σ₁²) ‖ N(μ₂, σ₂²)) in nats, using the closed form log(σ₂/σ₁) + (σ₁² + (μ₁ − μ₂)²)/(2σ₂²) − ½. s1 and s2 are standard deviations. Inputs may be arrays, in which case return one value per element. With μ₂ = 0 and σ₂ = 1 this is the regularizer in a variational autoencoder.',
    filename: 'solution.py',
    exports: ['kl_gaussians'],
    starter: py`
      import numpy as np


      def kl_gaussians(mu1, s1, mu2, s2):
          ...
    `,
    solution: py`
      import numpy as np


      def kl_gaussians(mu1, s1, mu2, s2):
          mu1, s1, mu2, s2 = (np.asarray(v, dtype=float) for v in (mu1, s1, mu2, s2))
          return np.log(s2 / s1) + (s1**2 + (mu1 - mu2) ** 2) / (2 * s2**2) - 0.5
    `,
    visible: {
      'test_examples.py': py`
        import pytest
        from solution import kl_gaussians


        def test_identical():
            """The same Gaussian twice has KL 0"""
            assert kl_gaussians(1.0, 2.0, 1.0, 2.0) == pytest.approx(0.0)


        def test_shifted_mean():
            """Moving the mean by one standard deviation costs 1/2 nat"""
            assert kl_gaussians(1.0, 1.0, 0.0, 1.0) == pytest.approx(0.5)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        import pytest
        from solution import kl_gaussians


        def test_not_symmetric():
            """A narrow Gaussian against a wide one, and the reverse, give different values"""
            assert kl_gaussians(0.0, 0.5, 0.0, 2.0) != pytest.approx(kl_gaussians(0.0, 2.0, 0.0, 0.5))


        def test_vae_prior():
            """Against N(0, 1): (sigma^2 + mu^2 - 1) / 2 - log sigma, for arrays"""
            mu, s = np.array([0.5, -1.0]), np.array([0.8, 1.5])
            expected = (s**2 + mu**2 - 1) / 2 - np.log(s)
            np.testing.assert_allclose(kl_gaussians(mu, s, 0.0, 1.0), expected)


        def test_matches_monte_carlo():
            """Agrees with the average log ratio of 400,000 samples"""
            rng = np.random.default_rng(5)
            x = rng.normal(1.0, 0.7, size=400_000)

            def logpdf(x, m, s):
                return -0.5 * np.log(2 * np.pi * s**2) - (x - m) ** 2 / (2 * s**2)

            estimate = np.mean(logpdf(x, 1.0, 0.7) - logpdf(x, -0.5, 1.3))
            assert kl_gaussians(1.0, 0.7, -0.5, 1.3) == pytest.approx(estimate, abs=0.01)


        def test_variance_not_standard_deviation():
            """Halving the standard deviation against N(0, 1) gives log 2 + 1/8 - 1/2"""
            assert kl_gaussians(0.0, 0.5, 0.0, 1.0) == pytest.approx(np.log(2) + 0.125 - 0.5)
      `,
    },
    hint: 'Translate the formula directly: np.log(s2 / s1) + (s1**2 + (mu1 - mu2)**2) / (2 * s2**2) - 0.5. Square the standard deviations to get variances.',
    explanation:
      'For Gaussians the expectation in the KL integral can be done exactly, leaving a log ratio of widths plus a penalty for mismatched spread and mean. A VAE adds this term for each latent dimension to pull the encoder’s distributions toward N(0, 1). Because KL is asymmetric, the direction matters: variational methods minimize KL(q ‖ p), which prefers a q that fits inside one mode of p.',
  },
  {
    type: 'code',
    id: 'math-softmax-1',
    topic: 'math-softmax',
    title: 'Log-sum-exp',
    prompt:
      'Write logsumexp(x) that returns log(Σ exp(xᵢ)) along the last axis without overflow. With m = max(x), it equals m + log Σ exp(xᵢ − m). For a 2-D array, return one value per row. Inputs like [1000, 1000] must give 1000 + log 2, not inf.',
    filename: 'solution.py',
    exports: ['logsumexp'],
    starter: py`
      import numpy as np


      def logsumexp(x):
          ...
    `,
    solution: py`
      import numpy as np


      def logsumexp(x):
          x = np.asarray(x, dtype=float)
          m = np.max(x, axis=-1, keepdims=True)
          return np.squeeze(m, axis=-1) + np.log(np.sum(np.exp(x - m), axis=-1))
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        import pytest
        from solution import logsumexp


        def test_small_values():
            """Matches the direct formula when nothing overflows"""
            x = np.array([1.0, 2.0, 3.0])
            assert logsumexp(x) == pytest.approx(np.log(np.sum(np.exp(x))))


        def test_large_values():
            """[1000, 1000] gives 1000 + log 2"""
            assert logsumexp(np.array([1000.0, 1000.0])) == pytest.approx(1000 + np.log(2))
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        import pytest
        from solution import logsumexp


        def test_very_negative_values():
            """[-1000, -1000] gives -1000 + log 2, not -inf"""
            assert logsumexp(np.array([-1000.0, -1000.0])) == pytest.approx(-1000 + np.log(2))


        def test_rows_of_a_matrix():
            """A 2-D input gives one value per row"""
            X = np.array([[0.0, 0.0], [1000.0, 0.0], [-5.0, 5.0]])
            expected = [np.log(2), 1000.0, 5.0 + np.log1p(np.exp(-10.0))]
            np.testing.assert_allclose(logsumexp(X), expected)


        def test_shift_rule():
            """logsumexp(x + c) = logsumexp(x) + c"""
            x = np.array([0.3, -1.2, 2.5, 0.0])
            assert logsumexp(x + 700.0) == pytest.approx(logsumexp(x) + 700.0)


        def test_bounds():
            """It lies between max(x) and max(x) + log(n)"""
            x = np.array([2.0, -1.0, 0.5, 1.9, -3.0])
            assert x.max() <= logsumexp(x) <= x.max() + np.log(len(x))
      `,
    },
    hint: 'Take m = np.max(x, axis=-1, keepdims=True), compute np.log(np.sum(np.exp(x - m), axis=-1)), and add m back, dropping its extra axis with np.squeeze(m, axis=-1).',
    explanation:
      'Subtracting the maximum makes the largest term exp(0) = 1, so the sum lies between 1 and n and its log is safe; adding m back undoes the shift exactly. Log-sum-exp is the normalizer of softmax and of every log-probability computed over many outcomes, from the cross-entropy loss to the forward algorithm of hidden Markov models.',
  },
  {
    type: 'tests',
    id: 'math-softmax-2',
    topic: 'math-softmax',
    title: 'Test a softmax',
    prompt:
      'activations.py has softmax(z), which works on a vector or on a batch with one example per row. Write tests that pin down its behaviour: probabilities that add up to 1 in each row, no overflow for large inputs, and each row handled independently of the others. Four hidden versions contain realistic bugs, and your tests must fail on every one.',
    implementation: { 'activations.py': activations },
    mutants: [
      {
        description: 'does not subtract the maximum, so large inputs overflow',
        files: {
          'activations.py': mutate(
            activations,
            'shifted = z - np.max(z, axis=-1, keepdims=True)',
            'shifted = z',
          ),
        },
      },
      {
        description: 'normalizes down the columns of a batch instead of along each row',
        files: {
          'activations.py': mutate(
            activations,
            'np.sum(e, axis=-1, keepdims=True)',
            'np.sum(e, axis=0, keepdims=True)',
          ),
        },
      },
      {
        description: 'subtracts one maximum for the whole batch instead of one per row',
        files: {
          'activations.py': mutate(activations, 'np.max(z, axis=-1, keepdims=True)', 'np.max(z)'),
        },
      },
      {
        description: 'returns the exponentials without dividing by their sum',
        files: {
          'activations.py': mutate(
            activations,
            'return e / np.sum(e, axis=-1, keepdims=True)',
            'return e',
          ),
        },
      },
    ],
    starter: py`
      import numpy as np
      from activations import softmax


      def test_two_equal_scores():
          np.testing.assert_allclose(softmax(np.array([0.0, 0.0])), [0.5, 0.5])


      # Add tests for rows adding up to 1, very large inputs, and a batch whose
      # rows have very different values.
    `,
    solution: py`
      import numpy as np
      from activations import softmax


      def test_rows_add_up_to_one():
          batch = np.array([[1.0, 2.0, 3.0], [0.5, 0.5, -1.0]])
          np.testing.assert_allclose(softmax(batch).sum(axis=1), [1.0, 1.0])


      def test_known_values():
          np.testing.assert_allclose(softmax(np.array([0.0, np.log(3.0)])), [0.25, 0.75])


      def test_large_inputs_do_not_overflow():
          np.testing.assert_allclose(softmax(np.array([1000.0, 1000.0])), [0.5, 0.5])


      def test_rows_are_independent():
          batch = np.array([[1000.0, 0.0], [-1000.0, -999.0]])
          result = softmax(batch)
          assert np.all(np.isfinite(result))
          np.testing.assert_allclose(result[1], softmax(np.array([-1000.0, -999.0])))
    `,
    hint: 'Test a batch, not only a single vector: several bugs only show up with more than one row. Put rows like [1000, 0] and [-1000, -999] in one batch, and check that every row adds up to 1.',
    explanation:
      'A softmax bug often hides on the easy case of one small vector. Rows that add up to 1 catch normalizing along the wrong axis, huge inputs catch a missing max-shift, and a batch mixing very large and very negative rows catches a shared shift that silently underflows one row to 0/0. Good numerical tests aim at exactly those edges.',
  },
  {
    type: 'code',
    id: 'math-softmax-3',
    topic: 'math-softmax',
    title: 'Cross-entropy loss from logits',
    prompt:
      'Write cross_entropy_loss(logits, labels) for a batch: logits has shape (n, k) and labels holds each row’s true class index. Return (loss, grad): the mean of −log softmax(logits)[i, labels[i]], computed stably as logsumexp(row) − row[label], and its gradient with respect to the logits, (softmax(logits) − onehot(labels))/n.',
    filename: 'solution.py',
    exports: ['cross_entropy_loss'],
    support: numericSupport,
    starter: py`
      import numpy as np


      def cross_entropy_loss(logits, labels):
          ...
    `,
    solution: py`
      import numpy as np


      def cross_entropy_loss(logits, labels):
          logits = np.asarray(logits, dtype=float)
          labels = np.asarray(labels)
          n = len(labels)
          rows = np.arange(n)
          shifted = logits - logits.max(axis=1, keepdims=True)
          log_probs = shifted - np.log(np.exp(shifted).sum(axis=1, keepdims=True))
          loss = -log_probs[rows, labels].mean()
          grad = np.exp(log_probs)
          grad[rows, labels] -= 1
          return float(loss), grad / n
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        import pytest
        from solution import cross_entropy_loss


        def test_uniform_logits():
            """Equal logits over k classes cost log k"""
            loss, _ = cross_entropy_loss(np.zeros((3, 4)), np.array([0, 1, 3]))
            assert loss == pytest.approx(np.log(4))


        def test_gradient_shape():
            """The gradient has the shape of the logits"""
            _, grad = cross_entropy_loss(np.zeros((2, 3)), np.array([2, 0]))
            assert grad.shape == (2, 3)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        import pytest
        from numeric import numerical_gradient
        from solution import cross_entropy_loss

        rng = np.random.default_rng(15)
        logits = rng.normal(size=(5, 3))
        labels = np.array([0, 2, 1, 1, 0])


        def test_matches_finite_differences():
            """The gradient agrees with a numerical estimate"""
            _, grad = cross_entropy_loss(logits, labels)
            expected = numerical_gradient(lambda z: cross_entropy_loss(z, labels)[0], logits)
            np.testing.assert_allclose(grad, expected, atol=1e-7)


        def test_gradient_rows_sum_to_zero():
            """Each row of softmax - onehot sums to zero"""
            _, grad = cross_entropy_loss(logits, labels)
            np.testing.assert_allclose(grad.sum(axis=1), np.zeros(5), atol=1e-12)


        def test_huge_logits_stay_finite():
            """Logits of 1000 do not produce inf or NaN"""
            loss, grad = cross_entropy_loss(np.array([[1000.0, 0.0], [0.0, 1000.0]]), np.array([1, 1]))
            assert loss == pytest.approx(500.0)
            assert np.all(np.isfinite(grad))


        def test_confident_correct_prediction():
            """A large margin on the right class costs almost nothing"""
            loss, _ = cross_entropy_loss(np.array([[20.0, 0.0, 0.0]]), np.array([0]))
            assert loss < 1e-8


        def test_averages_over_the_batch():
            """Repeating the batch does not change the loss"""
            loss, _ = cross_entropy_loss(logits, labels)
            loss2, _ = cross_entropy_loss(np.vstack([logits, logits]), np.concatenate([labels, labels]))
            assert loss2 == pytest.approx(loss)
      `,
    },
    hint: 'Compute log-probabilities row by row as shifted - log(sum(exp(shifted))), with shifted = logits - logits.max(axis=1, keepdims=True). Pick each true class with log_probs[np.arange(n), labels]. For the gradient, start from the probabilities and subtract 1 at each true class.',
    explanation:
      'Combining softmax with the negative log-likelihood cancels the messy softmax Jacobian: the gradient for each example is just the predicted probabilities minus the one-hot target. Working in log space with the max-shift keeps both the loss and the gradient finite when logits are huge. Dividing by n keeps the loss scale, and so the learning rate, independent of the batch size.',
  },
];
