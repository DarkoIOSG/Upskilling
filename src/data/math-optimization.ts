import type { PyQuestion } from '../lib/python-types';
import { mutate, py } from './python-support';

// Optimization: gradient descent, stochastic gradients and Adam, in NumPy.
// Each question id is stable because saved progress refers to it.

const optim = py`
  import numpy as np


  def adam_step(param, grad, m, v, t, lr=0.001, beta1=0.9, beta2=0.999, eps=1e-8):
      """One Adam update. t counts steps from 1. Returns (param, m, v)."""
      m_new = beta1 * m + (1 - beta1) * grad
      v_new = beta2 * v + (1 - beta2) * grad**2
      m_hat = m_new / (1 - beta1**t)
      v_hat = v_new / (1 - beta2**t)
      return param - lr * m_hat / (np.sqrt(v_hat) + eps), m_new, v_new
`;

export const optimizationQuestions: PyQuestion[] = [
  {
    type: 'code',
    id: 'math-gd-1',
    topic: 'math-gd',
    title: 'Gradient descent',
    prompt:
      'Write gradient_descent(grad, x0, lr, steps) that starts at x0 and repeats x ← x − lr·grad(x) for the given number of steps. Return the whole path as an array of shape (steps + 1, d), with x0 in the first row. Do not change x0.',
    filename: 'solution.py',
    exports: ['gradient_descent'],
    starter: py`
      import numpy as np


      def gradient_descent(grad, x0, lr: float, steps: int) -> np.ndarray:
          ...
    `,
    solution: py`
      import numpy as np


      def gradient_descent(grad, x0, lr: float, steps: int) -> np.ndarray:
          x = np.array(x0, dtype=float)
          path = [x.copy()]
          for _ in range(steps):
              x = x - lr * grad(x)
              path.append(x.copy())
          return np.array(path)
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        from solution import gradient_descent


        def grad(x):
            # f(x) = |x - [3, -1]|^2 has its minimum at [3, -1].
            return 2 * (x - np.array([3.0, -1.0]))


        def test_path_shape_and_start():
            """The path has steps + 1 rows and starts at x0"""
            path = gradient_descent(grad, np.zeros(2), 0.1, 5)
            assert path.shape == (6, 2)
            np.testing.assert_allclose(path[0], [0.0, 0.0])


        def test_first_step():
            """One step from 0 with lr 0.1 lands at [0.6, -0.2]"""
            path = gradient_descent(grad, np.zeros(2), 0.1, 1)
            np.testing.assert_allclose(path[1], [0.6, -0.2])
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        from solution import gradient_descent

        A = np.array([[3.0, 0.5], [0.5, 1.0]])
        b = np.array([1.0, -2.0])


        def grad(x):
            # f(x) = x.T A x / 2 - b.T x is minimized at A^-1 b.
            return A @ x - b


        def test_converges_to_the_minimum():
            """200 steps reach A^-1 b"""
            path = gradient_descent(grad, np.zeros(2), 0.3, 200)
            np.testing.assert_allclose(path[-1], np.linalg.solve(A, b), atol=1e-8)


        def test_does_not_change_x0():
            """The starting point is left as it was"""
            x0 = np.array([5.0, 5.0])
            gradient_descent(grad, x0, 0.3, 10)
            np.testing.assert_array_equal(x0, [5.0, 5.0])


        def test_rows_are_separate_points():
            """Each row of the path is its own point, not the same array repeated"""
            path = gradient_descent(grad, np.zeros(2), 0.3, 3)
            assert not np.allclose(path[1], path[2])


        def test_zero_steps():
            """With no steps the path is just x0"""
            path = gradient_descent(grad, np.array([1.0, 2.0]), 0.3, 0)
            np.testing.assert_allclose(path, [[1.0, 2.0]])
      `,
    },
    hint: 'Copy first with x = np.array(x0, dtype=float). In the loop compute x = x - lr * grad(x) and append x.copy() to a list, then return np.array(path).',
    explanation:
      'The negative gradient is the direction of steepest local decrease, and the learning rate decides how far to trust that local picture. On a quadratic the error along each eigenvector shrinks by a factor |1 − lr·λ| per step, so the flattest direction sets the pace. Returning the whole path makes that behaviour visible and testable.',
  },
  {
    type: 'code',
    id: 'math-gd-2',
    topic: 'math-gd',
    title: 'Choose a stable learning rate',
    prompt:
      'For f(x) = ½xᵀAx − bᵀx with symmetric positive definite A, gradient descent multiplies the error along each eigenvector by (1 − lr·λ) every step. Write learning_rates(A) that returns (limit, best): the learning rate above which descent diverges, 2/λ_max, and the fixed rate that makes the slowest direction converge fastest, 2/(λ_min + λ_max). np.linalg.eigvalsh returns a symmetric matrix’s eigenvalues in ascending order.',
    filename: 'solution.py',
    exports: ['learning_rates'],
    starter: py`
      import numpy as np


      def learning_rates(A: np.ndarray) -> tuple[float, float]:
          ...
    `,
    solution: py`
      import numpy as np


      def learning_rates(A: np.ndarray) -> tuple[float, float]:
          values = np.linalg.eigvalsh(A)
          return float(2 / values[-1]), float(2 / (values[0] + values[-1]))
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        import pytest
        from solution import learning_rates


        def test_diagonal_matrix():
            """For eigenvalues 1 and 10: limit 0.2, best 2/11"""
            limit, best = learning_rates(np.diag([1.0, 10.0]))
            assert limit == pytest.approx(0.2)
            assert best == pytest.approx(2 / 11)


        def test_equal_curvature():
            """For A = 4I the limit is 1/2 and the best rate 1/4"""
            assert learning_rates(4 * np.eye(3)) == pytest.approx((0.5, 0.25))
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        import pytest
        from solution import learning_rates

        A = np.array([[5.0, 2.0, 0.0], [2.0, 3.0, 1.0], [0.0, 1.0, 2.0]])
        b = np.array([1.0, 0.0, -1.0])
        x_star = np.linalg.solve(A, b)


        def distance_after(lr, steps):
            x = np.zeros(3)
            for _ in range(steps):
                x = x - lr * (A @ x - b)
            return np.linalg.norm(x - x_star)


        def test_below_the_limit_converges():
            """Just under the limit, descent still converges"""
            limit, _ = learning_rates(A)
            assert distance_after(0.95 * limit, 2000) < 1e-6


        def test_above_the_limit_diverges():
            """Just over the limit, descent blows up"""
            limit, _ = learning_rates(A)
            assert distance_after(1.05 * limit, 300) > 1e3


        def test_best_rate_beats_nearby_rates():
            """The best fixed rate converges faster than smaller or larger ones"""
            _, best = learning_rates(A)
            assert distance_after(best, 60) < distance_after(0.8 * best, 60)
            assert distance_after(best, 60) < distance_after(1.2 * best, 60)


        def test_uses_eigenvalues_not_diagonal_entries():
            """For a non-diagonal matrix the answer depends on its eigenvalues"""
            values = np.linalg.eigvalsh(A)
            expected = (2 / values[-1], 2 / (values[0] + values[-1]))
            assert learning_rates(A) == pytest.approx(expected)
      `,
    },
    hint: 'values = np.linalg.eigvalsh(A) gives the eigenvalues in ascending order. Then limit = 2 / values[-1] and best = 2 / (values[0] + values[-1]).',
    explanation:
      'Each eigen-direction converges only if |1 − lr·λ| < 1, so the steepest curvature caps the learning rate at 2/λ_max. The best fixed rate balances the slowest and fastest directions, giving a contraction of (κ − 1)/(κ + 1) per step, where κ = λ_max/λ_min is the condition number. Badly conditioned problems are slow for plain gradient descent, which is what momentum, preconditioning and Adam address.',
  },
  {
    type: 'code',
    id: 'math-gd-3',
    topic: 'math-gd',
    title: 'Momentum',
    prompt:
      'Write momentum(grad, x0, lr, beta, steps) for gradient descent with heavy-ball momentum. Start with velocity v = 0; each step, set v ← βv + grad(x), then x ← x − lr·v. Return the path, of shape (steps + 1, d), as before. With β = 0 it is plain gradient descent.',
    filename: 'solution.py',
    exports: ['momentum'],
    starter: py`
      import numpy as np


      def momentum(grad, x0, lr: float, beta: float, steps: int) -> np.ndarray:
          ...
    `,
    solution: py`
      import numpy as np


      def momentum(grad, x0, lr: float, beta: float, steps: int) -> np.ndarray:
          x = np.array(x0, dtype=float)
          v = np.zeros_like(x)
          path = [x.copy()]
          for _ in range(steps):
              v = beta * v + grad(x)
              x = x - lr * v
              path.append(x.copy())
          return np.array(path)
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        from solution import momentum


        def grad(x):
            return 2 * (x - np.array([3.0, -1.0]))


        def test_first_two_steps():
            """From 0 with lr 0.1 and beta 0.5"""
            path = momentum(grad, np.zeros(2), 0.1, 0.5, 2)
            np.testing.assert_allclose(path[1], [0.6, -0.2])
            np.testing.assert_allclose(path[2], [1.38, -0.46])


        def test_beta_zero_is_gradient_descent():
            """beta = 0 takes plain gradient steps"""
            path = momentum(grad, np.zeros(2), 0.1, 0.0, 2)
            np.testing.assert_allclose(path[2], [1.08, -0.36])
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        from solution import momentum

        # A long, narrow valley: curvature 1 along x and 100 along y.
        A = np.diag([1.0, 100.0])


        def grad(x):
            return A @ x


        def test_faster_than_plain_descent_in_a_narrow_valley():
            """With the same learning rate, momentum gets far closer in 100 steps"""
            plain = momentum(grad, np.array([10.0, 1.0]), 0.018, 0.0, 100)[-1]
            heavy = momentum(grad, np.array([10.0, 1.0]), 0.018, 0.8, 100)[-1]
            assert np.linalg.norm(heavy) < np.linalg.norm(plain) / 100


        def test_converges():
            """Momentum reaches the minimum at 0"""
            path = momentum(grad, np.array([10.0, 1.0]), 0.018, 0.8, 400)
            np.testing.assert_allclose(path[-1], [0.0, 0.0], atol=1e-6)


        def test_does_not_change_x0():
            """The starting point is left as it was"""
            x0 = np.array([10.0, 1.0])
            momentum(grad, x0, 0.018, 0.8, 5)
            np.testing.assert_array_equal(x0, [10.0, 1.0])
      `,
    },
    hint: 'Create v = np.zeros_like(x) before the loop. Each step: v = beta * v + grad(x), then x = x - lr * v, then record x.copy().',
    explanation:
      'Momentum accumulates a running sum of past gradients. Along the floor of a narrow valley the gradients agree and the velocity builds up, while across it they alternate in sign and largely cancel. On quadratics a well-chosen β improves the convergence rate from about (κ − 1)/(κ + 1) to (√κ − 1)/(√κ + 1), a huge gain when the condition number κ is large.',
  },
  {
    type: 'code',
    id: 'math-sgd-1',
    topic: 'math-sgd',
    title: 'Shuffle into minibatches',
    prompt:
      'Write minibatches(n, batch_size, rng) that returns a list of index arrays for one epoch: shuffle range(n) with rng.permutation(n), then cut it into consecutive chunks of batch_size, with a smaller last batch if n is not a multiple. Every index must appear exactly once. Use the generator you are given, so that runs are reproducible.',
    filename: 'solution.py',
    exports: ['minibatches'],
    starter: py`
      import numpy as np


      def minibatches(n: int, batch_size: int, rng: np.random.Generator) -> list[np.ndarray]:
          ...
    `,
    solution: py`
      import numpy as np


      def minibatches(n: int, batch_size: int, rng: np.random.Generator) -> list[np.ndarray]:
          order = rng.permutation(n)
          return [order[i : i + batch_size] for i in range(0, n, batch_size)]
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        from solution import minibatches


        def test_batch_sizes():
            """10 examples in batches of 4 give sizes 4, 4 and 2"""
            batches = minibatches(10, 4, np.random.default_rng(0))
            assert [len(b) for b in batches] == [4, 4, 2]


        def test_every_index_once():
            """Together the batches cover 0 to n - 1 exactly once"""
            batches = minibatches(10, 4, np.random.default_rng(0))
            assert sorted(np.concatenate(batches).tolist()) == list(range(10))
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        from solution import minibatches


        def test_uses_the_given_generator():
            """The order is rng.permutation(n), cut into chunks"""
            expected = np.random.default_rng(42).permutation(7)
            batches = minibatches(7, 3, np.random.default_rng(42))
            np.testing.assert_array_equal(np.concatenate(batches), expected)


        def test_reproducible():
            """The same seed gives the same batches"""
            first = minibatches(12, 5, np.random.default_rng(3))
            second = minibatches(12, 5, np.random.default_rng(3))
            for a, b in zip(first, second):
                np.testing.assert_array_equal(a, b)


        def test_epochs_differ():
            """Calling again with the same generator gives a new order"""
            rng = np.random.default_rng(3)
            first = np.concatenate(minibatches(20, 5, rng))
            second = np.concatenate(minibatches(20, 5, rng))
            assert not np.array_equal(first, second)


        def test_exact_multiple():
            """No empty batch when n is a multiple of batch_size"""
            assert [len(b) for b in minibatches(8, 4, np.random.default_rng(1))] == [4, 4]


        def test_batch_larger_than_the_data():
            """A batch size above n gives one batch with everything"""
            batches = minibatches(3, 10, np.random.default_rng(1))
            assert len(batches) == 1 and sorted(batches[0].tolist()) == [0, 1, 2]
      `,
    },
    hint: 'order = rng.permutation(n) gives shuffled indices. A list comprehension over range(0, n, batch_size) can slice order[i:i + batch_size].',
    explanation:
      'Shuffling each epoch makes every minibatch a random sample of the data, so its gradient is an unbiased but noisy estimate of the full gradient. Visiting each example once per epoch reduces that noise compared with sampling with replacement. Passing the generator in, rather than relying on global random state, makes experiments reproducible.',
  },
  {
    type: 'code',
    id: 'math-sgd-2',
    topic: 'math-sgd',
    title: 'SGD for linear regression',
    prompt:
      'Write sgd_linear(X, y, lr, epochs, batch_size, seed=0) that fits y ≈ Xw + b by minibatch SGD on the mean squared error. Start from w = 0 and b = 0, create rng = np.random.default_rng(seed) once, and each epoch shuffle with rng.permutation(n) and visit consecutive batches. For a batch of size m with residual r = Xᵦw + b − yᵦ, the gradients are (2/m)Xᵦᵀr and (2/m)Σr. Return (w, b).',
    filename: 'solution.py',
    exports: ['sgd_linear'],
    starter: py`
      import numpy as np


      def sgd_linear(X, y, lr: float, epochs: int, batch_size: int, seed: int = 0):
          ...
    `,
    solution: py`
      import numpy as np


      def sgd_linear(X, y, lr: float, epochs: int, batch_size: int, seed: int = 0):
          X = np.asarray(X, dtype=float)
          y = np.asarray(y, dtype=float)
          n, d = X.shape
          rng = np.random.default_rng(seed)
          w, b = np.zeros(d), 0.0
          for _ in range(epochs):
              order = rng.permutation(n)
              for start in range(0, n, batch_size):
                  idx = order[start : start + batch_size]
                  r = X[idx] @ w + b - y[idx]
                  w = w - lr * 2 * X[idx].T @ r / len(idx)
                  b = b - lr * 2 * r.mean()
          return w, float(b)
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        import pytest
        from solution import sgd_linear

        rng = np.random.default_rng(0)
        X = rng.normal(size=(64, 2))
        y = X @ np.array([2.0, -1.0]) + 0.5


        def test_recovers_the_weights():
            """Noiseless data gives back w = [2, -1] and b = 0.5"""
            w, b = sgd_linear(X, y, lr=0.05, epochs=100, batch_size=8, seed=1)
            np.testing.assert_allclose(w, [2.0, -1.0], atol=1e-3)
            assert b == pytest.approx(0.5, abs=1e-3)


        def test_returns_shapes():
            """w has one entry per feature and b is a float"""
            w, b = sgd_linear(X, y, lr=0.05, epochs=1, batch_size=8)
            assert w.shape == (2,)
            assert isinstance(b, float)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        import pytest
        from solution import sgd_linear

        rng = np.random.default_rng(1)
        X = rng.normal(size=(50, 3))
        y = X @ np.array([1.0, 0.0, -2.0]) + 3.0 + rng.normal(scale=0.1, size=50)


        def test_full_batch_is_gradient_descent():
            """With batch_size = n, one epoch is one exact gradient step"""
            w, b = sgd_linear(X, y, lr=0.1, epochs=1, batch_size=50)
            np.testing.assert_allclose(w, 0.1 * 2 * X.T @ y / 50, atol=1e-12)
            assert b == pytest.approx(0.1 * 2 * y.mean())


        def test_reproducible_with_a_seed():
            """The same seed gives the same answer"""
            first = sgd_linear(X, y, lr=0.05, epochs=3, batch_size=7, seed=4)
            second = sgd_linear(X, y, lr=0.05, epochs=3, batch_size=7, seed=4)
            np.testing.assert_array_equal(first[0], second[0])


        def test_close_to_least_squares():
            """With noise, SGD ends near the least-squares fit"""
            design = np.column_stack([X, np.ones(50)])
            best, *_ = np.linalg.lstsq(design, y, rcond=None)
            w, b = sgd_linear(X, y, lr=0.02, epochs=200, batch_size=5, seed=2)
            np.testing.assert_allclose(np.append(w, b), best, atol=0.03)


        def test_averages_the_batch_gradient():
            """A batch of two identical examples moves the weights like one of them"""
            Xd, yd = np.repeat(X[:1], 2, axis=0), np.repeat(y[:1], 2)
            w1, b1 = sgd_linear(Xd[:1], yd[:1], lr=0.1, epochs=1, batch_size=1)
            w2, b2 = sgd_linear(Xd, yd, lr=0.1, epochs=1, batch_size=2)
            np.testing.assert_allclose(w2, w1)
            assert b2 == pytest.approx(b1)
      `,
    },
    hint: 'Inside each epoch: order = rng.permutation(n), then loop over start in range(0, n, batch_size) with idx = order[start:start + batch_size]. Compute r = X[idx] @ w + b - y[idx] and update w and b with the mean gradient.',
    explanation:
      'Each minibatch gives an unbiased estimate of the full gradient for a fraction of the cost, so SGD makes many cheap, noisy steps instead of a few exact ones. Averaging over the batch keeps the step size independent of batch size; with batch_size = n it becomes ordinary gradient descent. With noisy data and a constant learning rate it hovers near the optimum rather than settling exactly, which is why schedules decay the rate.',
  },
  {
    type: 'code',
    id: 'math-sgd-3',
    topic: 'math-sgd',
    title: 'Clip by global norm',
    prompt:
      'Write clip_by_global_norm(grads, max_norm) for a list of gradient arrays. Their global norm is the square root of the sum of all squared entries across every array. If it exceeds max_norm, scale every array by the same factor, max_norm / norm, so the global norm becomes max_norm; otherwise return them unchanged. Return (clipped, norm), where norm is the global norm before clipping. Do not modify the inputs.',
    filename: 'solution.py',
    exports: ['clip_by_global_norm'],
    starter: py`
      import numpy as np


      def clip_by_global_norm(grads: list, max_norm: float):
          ...
    `,
    solution: py`
      import numpy as np


      def clip_by_global_norm(grads: list, max_norm: float):
          norm = float(np.sqrt(sum(np.sum(np.square(g)) for g in grads)))
          scale = min(1.0, max_norm / norm) if norm > 0 else 1.0
          return [np.asarray(g, dtype=float) * scale for g in grads], norm
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        import pytest
        from solution import clip_by_global_norm


        def test_global_norm():
            """[3] and [4] have a global norm of 5"""
            _, norm = clip_by_global_norm([np.array([3.0]), np.array([4.0])], 10.0)
            assert norm == pytest.approx(5.0)


        def test_clips_to_the_maximum():
            """A norm of 5 clipped to 1 scales everything by 1/5"""
            clipped, _ = clip_by_global_norm([np.array([3.0]), np.array([4.0])], 1.0)
            np.testing.assert_allclose(clipped[0], [0.6])
            np.testing.assert_allclose(clipped[1], [0.8])
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        import pytest
        from solution import clip_by_global_norm

        grads = [np.array([[1.0, -2.0], [2.0, 0.0]]), np.array([4.0, -4.0]), np.array(2.0)]
        total = np.sqrt(45.0)


        def test_matrices_and_scalars():
            """Counts every entry of every array"""
            _, norm = clip_by_global_norm(grads, 100.0)
            assert norm == pytest.approx(total)


        def test_small_gradients_are_unchanged():
            """Below the maximum nothing changes"""
            clipped, _ = clip_by_global_norm(grads, 100.0)
            for c, g in zip(clipped, grads):
                np.testing.assert_allclose(c, g)


        def test_one_factor_for_all():
            """Every array is scaled by the same factor, keeping the direction"""
            clipped, _ = clip_by_global_norm(grads, 3.0)
            for c, g in zip(clipped, grads):
                np.testing.assert_allclose(c, g * 3.0 / total)
            assert np.sqrt(sum(np.sum(c**2) for c in clipped)) == pytest.approx(3.0)


        def test_does_not_modify_the_input():
            """The original gradients are left as they were"""
            original = [g.copy() for g in grads]
            clip_by_global_norm(grads, 1.0)
            for g, o in zip(grads, original):
                np.testing.assert_array_equal(g, o)


        def test_all_zero_gradients():
            """Zero gradients stay zero without dividing by zero"""
            clipped, norm = clip_by_global_norm([np.zeros(3)], 1.0)
            assert norm == 0.0
            np.testing.assert_array_equal(clipped[0], np.zeros(3))
      `,
    },
    hint: 'Add up np.sum(g ** 2) over all arrays and take the square root. The scale is min(1, max_norm / norm), guarding against norm == 0. Multiply into new arrays, rather than using *=, so the inputs stay unchanged.',
    explanation:
      'Clipping by the global norm shrinks the whole update when it is too large but keeps its direction, unlike clipping each tensor or each entry separately, which bends the step. It stops a single exploding gradient, common in recurrent networks and early in transformer training, from throwing the parameters far away. The norm before clipping is a useful number to log.',
  },
  {
    type: 'code',
    id: 'math-adam-1',
    topic: 'math-adam',
    title: 'One Adam step',
    prompt:
      'Write adam_step(param, grad, m, v, t, lr=0.001, beta1=0.9, beta2=0.999, eps=1e-8) that returns (new_param, m, v). Update the moment estimates m ← β₁m + (1 − β₁)g and v ← β₂v + (1 − β₂)g², correct their bias with m̂ = m/(1 − β₁ᵗ) and v̂ = v/(1 − β₂ᵗ), where t counts steps from 1, and move param by −lr·m̂/(√v̂ + ε). Do not modify the input arrays.',
    filename: 'solution.py',
    exports: ['adam_step'],
    starter: py`
      import numpy as np


      def adam_step(param, grad, m, v, t, lr=0.001, beta1=0.9, beta2=0.999, eps=1e-8):
          ...
    `,
    solution: py`
      import numpy as np


      def adam_step(param, grad, m, v, t, lr=0.001, beta1=0.9, beta2=0.999, eps=1e-8):
          m = beta1 * m + (1 - beta1) * grad
          v = beta2 * v + (1 - beta2) * grad**2
          m_hat = m / (1 - beta1**t)
          v_hat = v / (1 - beta2**t)
          return param - lr * m_hat / (np.sqrt(v_hat) + eps), m, v
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        from solution import adam_step


        def test_first_step_moves_by_the_learning_rate():
            """With bias correction, step 1 moves each entry by about lr against its gradient"""
            g = np.array([0.5, -20.0, 3.0])
            param, _, _ = adam_step(np.zeros(3), g, np.zeros(3), np.zeros(3), 1, lr=0.01)
            np.testing.assert_allclose(param, [-0.01, 0.01, -0.01], rtol=1e-6)


        def test_moments_after_one_step():
            """m is 0.1 g and v is 0.001 g^2 after the first step"""
            g = np.array([2.0, -1.0])
            _, m, v = adam_step(np.zeros(2), g, np.zeros(2), np.zeros(2), 1)
            np.testing.assert_allclose(m, 0.1 * g)
            np.testing.assert_allclose(v, 0.001 * g**2)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        from solution import adam_step


        def reference(param, grads, lr, b1=0.9, b2=0.999, eps=1e-8):
            m = np.zeros_like(param)
            v = np.zeros_like(param)
            for t, g in enumerate(grads, start=1):
                m = b1 * m + (1 - b1) * g
                v = b2 * v + (1 - b2) * g * g
                param = param - lr * (m / (1 - b1**t)) / (np.sqrt(v / (1 - b2**t)) + eps)
            return param


        def test_three_steps_follow_the_algorithm():
            """Three steps in a row follow Algorithm 1 of the Adam paper"""
            grads = [np.array([1.0, -2.0]), np.array([0.5, 1.0]), np.array([-0.3, 0.2])]
            param, m, v = np.array([1.0, 1.0]), np.zeros(2), np.zeros(2)
            for t, g in enumerate(grads, start=1):
                param, m, v = adam_step(param, g, m, v, t, lr=0.1)
            expected = reference(np.array([1.0, 1.0]), grads, lr=0.1)
            np.testing.assert_allclose(param, expected, rtol=1e-10)


        def test_ignores_the_scale_of_the_gradient():
            """Multiplying the gradient by 1000 barely changes the first step"""
            g = np.array([0.3, -0.7])
            small, _, _ = adam_step(np.zeros(2), g, np.zeros(2), np.zeros(2), 1)
            large, _, _ = adam_step(np.zeros(2), 1000 * g, np.zeros(2), np.zeros(2), 1)
            np.testing.assert_allclose(large, small, rtol=1e-6)


        def test_does_not_modify_inputs():
            """param, m and v passed in are left unchanged"""
            param, m, v = np.ones(2), np.full(2, 0.1), np.full(2, 0.01)
            adam_step(param, np.array([1.0, 2.0]), m, v, 5)
            np.testing.assert_array_equal(param, np.ones(2))
            np.testing.assert_array_equal(m, np.full(2, 0.1))
            np.testing.assert_array_equal(v, np.full(2, 0.01))


        def test_bias_correction_uses_t():
            """At step 100 the correction is much weaker than at step 1"""
            param, m, v = adam_step(np.zeros(1), np.array([1.0]), np.array([0.5]), np.array([0.25]), 100, lr=1.0)
            m_hat = m / (1 - 0.9**100)
            v_hat = v / (1 - 0.999**100)
            np.testing.assert_allclose(param, -m_hat / (np.sqrt(v_hat) + 1e-8))
      `,
    },
    hint: 'Compute the new m and v first with plain arithmetic, not *=, then m_hat = m / (1 - beta1 ** t) and v_hat = v / (1 - beta2 ** t). The new parameter is param - lr * m_hat / (np.sqrt(v_hat) + eps).',
    explanation:
      'm tracks a running mean of the gradient and v of its square, so m̂/√v̂ is roughly the gradient divided by its typical size, and each parameter moves about lr whatever the scale of its gradient. Both averages start at zero, which biases them toward zero early on; dividing by 1 − βᵗ removes that bias, which matters most in the first steps when β₂ = 0.999.',
  },
  {
    type: 'tests',
    id: 'math-adam-2',
    topic: 'math-adam',
    title: 'Test an Adam implementation',
    prompt:
      'optim.py has adam_step(param, grad, m, v, t, ...), which returns the updated (param, m, v). Write tests that would catch a broken Adam. Four hidden versions each contain one realistic bug, and your tests must fail on every one. Work out a few values by hand from the update rule, such as the first step, and test the returned state as well as the parameter.',
    implementation: { 'optim.py': optim },
    mutants: [
      {
        description: 'skips the bias correction',
        files: {
          'optim.py': mutate(
            optim,
            'm_hat = m_new / (1 - beta1**t)\n    v_hat = v_new / (1 - beta2**t)',
            'm_hat = m_new\n    v_hat = v_new',
          ),
        },
      },
      {
        description: 'divides by v̂ instead of its square root',
        files: { 'optim.py': mutate(optim, 'np.sqrt(v_hat) + eps', 'v_hat + eps') },
      },
      {
        description: 'uses β₂ instead of β₁ for the first moment',
        files: {
          'optim.py': mutate(
            optim,
            'm_new = beta1 * m + (1 - beta1) * grad',
            'm_new = beta2 * m + (1 - beta2) * grad',
          ),
        },
      },
      {
        description: 'returns the old moment estimates instead of the updated ones',
        files: { 'optim.py': mutate(optim, ', m_new, v_new', ', m, v') },
      },
    ],
    starter: py`
      import numpy as np
      from optim import adam_step


      def test_moves_against_the_gradient():
          param, _, _ = adam_step(np.zeros(1), np.array([1.0]), np.zeros(1), np.zeros(1), 1)
          assert param[0] < 0


      # Add tests that pin down exact values: the size of the first step, the
      # returned m and v, and what happens over several steps.
    `,
    solution: py`
      import numpy as np
      from optim import adam_step


      def test_first_step_moves_by_the_learning_rate():
          g = np.array([0.5, -4.0])
          param, _, _ = adam_step(np.zeros(2), g, np.zeros(2), np.zeros(2), 1, lr=0.01)
          np.testing.assert_allclose(param, [-0.01, 0.01], rtol=1e-6)


      def test_returns_the_updated_moments():
          g = np.array([2.0, -1.0])
          _, m, v = adam_step(np.zeros(2), g, np.zeros(2), np.zeros(2), 1)
          np.testing.assert_allclose(m, 0.1 * g)
          np.testing.assert_allclose(v, 0.001 * g**2)
    `,
    hint: 'Work out step 1 by hand: with bias correction m̂ = g and v̂ = g², so the step is lr·g/|g|. Use gradients other than ±1, so that dividing by v̂ instead of √v̂ shows up, and check the m and v that come back.',
    explanation:
      'Optimizer bugs rarely crash; they just train worse, so tests must pin exact values. Step 1 is easy to derive and sensitive to the bias correction, β mix-ups and a missing square root, while checking the returned moments catches state that is never updated. Gradients of exactly ±1 would hide the square-root bug, a reminder to avoid special values in numerical tests.',
  },
  {
    type: 'code',
    id: 'math-adam-3',
    topic: 'math-adam',
    title: 'AdamW',
    prompt:
      'Write adamw_step(param, grad, m, v, t, lr=0.001, beta1=0.9, beta2=0.999, eps=1e-8, weight_decay=0.01). Do an Adam step on the gradient alone, and apply weight decay separately: new_param = param − lr·(m̂/(√v̂ + ε) + weight_decay·param). This decoupled decay shrinks every weight by the same fraction, unlike adding weight_decay·param to the gradient, which Adam would rescale. Return (new_param, m, v).',
    filename: 'solution.py',
    exports: ['adamw_step'],
    starter: py`
      import numpy as np


      def adamw_step(param, grad, m, v, t, lr=0.001, beta1=0.9, beta2=0.999, eps=1e-8, weight_decay=0.01):
          ...
    `,
    solution: py`
      import numpy as np


      def adamw_step(param, grad, m, v, t, lr=0.001, beta1=0.9, beta2=0.999, eps=1e-8, weight_decay=0.01):
          m = beta1 * m + (1 - beta1) * grad
          v = beta2 * v + (1 - beta2) * grad**2
          m_hat = m / (1 - beta1**t)
          v_hat = v / (1 - beta2**t)
          update = m_hat / (np.sqrt(v_hat) + eps) + weight_decay * param
          return param - lr * update, m, v
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        from solution import adamw_step


        def test_without_decay_it_is_adam():
            """With weight_decay = 0 the first step moves each entry by lr"""
            g, zeros = np.array([3.0, -0.2]), np.zeros(2)
            param, _, _ = adamw_step(np.ones(2), g, zeros, zeros, 1, lr=0.01, weight_decay=0.0)
            np.testing.assert_allclose(param, [0.99, 1.01], rtol=1e-6)


        def test_zero_gradient_still_decays():
            """With no gradient, weights shrink by lr * weight_decay of their value"""
            zeros = np.zeros(2)
            param, _, _ = adamw_step(np.array([2.0, -4.0]), zeros, zeros, zeros, 1, lr=0.1, weight_decay=0.5)
            np.testing.assert_allclose(param, [1.9, -3.8])
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        from solution import adamw_step

        zeros = np.zeros(2)


        def test_decay_uses_the_current_weights():
            """The decay term is lr * weight_decay times the parameter before the step"""
            p, g = np.array([10.0, 0.1]), np.array([0.4, 0.4])
            decayed, _, _ = adamw_step(p, g, zeros, zeros, 1, lr=0.01, weight_decay=0.2)
            plain, _, _ = adamw_step(p, g, zeros, zeros, 1, lr=0.01, weight_decay=0.0)
            np.testing.assert_allclose(plain - decayed, 0.01 * 0.2 * p, rtol=1e-9)


        def test_decay_is_not_rescaled_by_adam():
            """Big and small weights shrink by the same fraction when gradients are zero"""
            p = np.array([100.0, 0.01])
            new, _, _ = adamw_step(p, zeros, zeros, zeros, 1, lr=0.1, weight_decay=0.1)
            np.testing.assert_allclose(new / p, [0.99, 0.99])


        def test_moments_ignore_weight_decay():
            """m and v only see the gradient"""
            g = np.array([1.0, -3.0])
            _, m, v = adamw_step(np.full(2, 5.0), g, zeros, zeros, 1, weight_decay=0.3)
            np.testing.assert_allclose(m, 0.1 * g)
            np.testing.assert_allclose(v, 0.001 * g**2)


        def test_two_steps():
            """Two steps match the update rule applied twice"""
            p, m, v = np.array([1.0, -1.0]), zeros, zeros
            expected, em, ev = p.copy(), zeros, zeros
            for t, g in enumerate([np.array([0.2, 0.1]), np.array([-0.1, 0.3])], start=1):
                p, m, v = adamw_step(p, g, m, v, t, lr=0.05, weight_decay=0.1)
                em = 0.9 * em + 0.1 * g
                ev = 0.999 * ev + 0.001 * g**2
                step = (em / (1 - 0.9**t)) / (np.sqrt(ev / (1 - 0.999**t)) + 1e-8)
                expected = expected - 0.05 * (step + 0.1 * expected)
            np.testing.assert_allclose(p, expected, rtol=1e-10)
      `,
    },
    hint: 'Compute m, v, m_hat and v_hat exactly as in Adam, using only grad. Then return param - lr * (m_hat / (np.sqrt(v_hat) + eps) + weight_decay * param).',
    explanation:
      'With an L2 penalty inside Adam, the penalty’s gradient λθ is divided by √v̂ like any other gradient, so weights with large gradient histories are barely regularized. AdamW, from Loshchilov and Hutter, applies the decay directly to the weights, so every weight shrinks by the same fraction lr·λ per step. It is the usual optimizer for training transformers.',
  },
];
