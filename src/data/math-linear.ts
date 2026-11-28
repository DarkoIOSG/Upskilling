import type { PyQuestion } from '../lib/python-types';
import { numericSupport } from './math-support';
import { mutate, py } from './python-support';

// Linear algebra and matrix calculus, written and checked in NumPy.
// Each question id is stable because saved progress refers to it.

const tanhLayer = py`
  import numpy as np


  def forward(X, W, b):
      """A tanh layer applied to a batch: one example per row of X."""
      return np.tanh(X @ W + b)


  def backward(X, W, b, G):
      """Gradients of the loss for X, W and b, given G = dL/dY."""
      D = G * (1 - np.tanh(X @ W + b) ** 2)
      return D @ W.T, X.T @ D, D.sum(axis=0)
`;

export const linearQuestions: PyQuestion[] = [
  {
    type: 'code',
    id: 'math-vectors-1',
    topic: 'math-vectors',
    title: 'Cosine similarity',
    prompt:
      'Write cosine_similarity(a, b) for two 1-D vectors: their dot product divided by the product of their lengths. The result is 1 for vectors pointing the same way, 0 for perpendicular ones and −1 for opposite ones. If either vector is all zeros, its direction is undefined: return 0.0.',
    filename: 'solution.py',
    exports: ['cosine_similarity'],
    starter: py`
      import numpy as np


      def cosine_similarity(a: np.ndarray, b: np.ndarray) -> float:
          ...
    `,
    solution: py`
      import numpy as np


      def cosine_similarity(a: np.ndarray, b: np.ndarray) -> float:
          a = np.asarray(a, dtype=float)
          b = np.asarray(b, dtype=float)
          norms = np.linalg.norm(a) * np.linalg.norm(b)
          if norms == 0:
              return 0.0
          return float(a @ b / norms)
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        import pytest
        from solution import cosine_similarity


        def test_same_direction():
            """Parallel vectors have similarity 1"""
            assert cosine_similarity(np.array([1.0, 2.0]), np.array([2.0, 4.0])) == pytest.approx(1.0)


        def test_perpendicular():
            """Perpendicular vectors have similarity 0"""
            assert cosine_similarity(np.array([1.0, 0.0]), np.array([0.0, 3.0])) == pytest.approx(0.0)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        import pytest
        from solution import cosine_similarity


        def test_opposite():
            """Opposite vectors have similarity -1"""
            a, b = np.array([1.0, -2.0, 3.0]), np.array([-2.0, 4.0, -6.0])
            assert cosine_similarity(a, b) == pytest.approx(-1.0)


        def test_known_angle():
            """[1, 1] and [1, 0] are 45 degrees apart"""
            result = cosine_similarity(np.array([1.0, 1.0]), np.array([1.0, 0.0]))
            assert result == pytest.approx(np.sqrt(0.5))


        def test_ignores_length():
            """Scaling a vector does not change the similarity"""
            a, b = np.array([3.0, -1.0, 2.0]), np.array([0.5, 2.0, 1.0])
            assert cosine_similarity(10 * a, b) == pytest.approx(cosine_similarity(a, b))


        def test_zero_vector():
            """A zero vector gives 0.0 instead of dividing by zero"""
            result = cosine_similarity(np.zeros(3), np.array([1.0, 2.0, 3.0]))
            assert result == 0.0


        def test_integer_input():
            """Integer vectors work too"""
            result = cosine_similarity(np.array([1, 0]), np.array([1, 1]))
            assert result == pytest.approx(np.sqrt(0.5))
      `,
    },
    hint: 'np.linalg.norm(v) gives the length of v and a @ b the dot product. Check whether the product of the two lengths is zero before dividing.',
    explanation:
      'Cosine similarity is the dot product of the two unit vectors, so it measures direction and ignores length. That is why embedding search uses it: a long document and a short one about the same topic still score close to 1. A zero vector has no direction, so the function returns 0.0 rather than NaN.',
  },
  {
    type: 'code',
    id: 'math-vectors-2',
    topic: 'math-vectors',
    title: 'Project onto a subspace',
    prompt:
      'Write project(A, x) that returns the orthogonal projection of x onto the column space of A: the point p = Aλ closest to x. A has linearly independent columns, so λ solves the normal equations AᵀAλ = Aᵀx. Use np.linalg.solve rather than an inverse. A single column, given with shape (n, 1), is a line.',
    filename: 'solution.py',
    exports: ['project'],
    starter: py`
      import numpy as np


      def project(A: np.ndarray, x: np.ndarray) -> np.ndarray:
          # Solve A.T @ A @ coef = A.T @ x, then map coef back with A.
          ...
    `,
    solution: py`
      import numpy as np


      def project(A: np.ndarray, x: np.ndarray) -> np.ndarray:
          A = np.asarray(A, dtype=float)
          x = np.asarray(x, dtype=float)
          coef = np.linalg.solve(A.T @ A, A.T @ x)
          return A @ coef
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        from solution import project


        def test_onto_a_line():
            """Projects [2, 3] onto the x-axis"""
            A = np.array([[1.0], [0.0]])
            np.testing.assert_allclose(project(A, np.array([2.0, 3.0])), [2.0, 0.0], atol=1e-12)


        def test_onto_a_plane():
            """Projects onto the xy-plane in 3-D by dropping z"""
            A = np.array([[1.0, 0.0], [0.0, 1.0], [0.0, 0.0]])
            p = project(A, np.array([4.0, -1.0, 7.0]))
            np.testing.assert_allclose(p, [4.0, -1.0, 0.0], atol=1e-12)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        from solution import project

        A = np.array([[1.0, 2.0], [0.0, 1.0], [1.0, 0.0], [2.0, 1.0]])
        x = np.array([3.0, -1.0, 2.0, 0.5])


        def test_residual_is_orthogonal():
            """x - p is perpendicular to every column of A"""
            p = project(A, x)
            np.testing.assert_allclose(A.T @ (x - p), np.zeros(2), atol=1e-10)


        def test_projecting_twice_changes_nothing():
            """A projection is idempotent: projecting p again gives p"""
            p = project(A, x)
            np.testing.assert_allclose(project(A, p), p, atol=1e-10)


        def test_vector_in_the_span_stays_put():
            """A vector already in the column space is its own projection"""
            inside = A @ np.array([2.0, -3.0])
            np.testing.assert_allclose(project(A, inside), inside, atol=1e-10)


        def test_line_formula():
            """For one column b the projection is (b.x / b.b) b"""
            b = np.array([1.0, 2.0, 2.0])
            v = np.array([3.0, 0.0, 1.0])
            np.testing.assert_allclose(project(b.reshape(3, 1), v), (b @ v) / (b @ b) * b, atol=1e-12)


        def test_columns_that_are_not_orthogonal():
            """Works when the columns are not orthonormal"""
            B = np.array([[1.0, 1.0], [0.0, 1.0], [0.0, 0.0]])
            np.testing.assert_allclose(project(B, np.array([2.0, 5.0, 9.0])), [2.0, 5.0, 0.0], atol=1e-10)
      `,
    },
    hint: 'First compute coef = np.linalg.solve(A.T @ A, A.T @ x). The projection is then A @ coef. A @ A.T @ x is only right when the columns are orthonormal.',
    explanation:
      'The closest point leaves a residual x − p that is perpendicular to the whole subspace, so Aᵀ(x − Aλ) = 0. Rearranged, that is the normal equations AᵀAλ = Aᵀx. Solving them directly is faster and more accurate than forming an inverse. Least-squares regression is exactly this projection, with the feature columns as A.',
  },
  {
    type: 'code',
    id: 'math-vectors-3',
    topic: 'math-vectors',
    title: 'Gram–Schmidt',
    prompt:
      'Write gram_schmidt(A) that returns Q, a matrix with orthonormal columns spanning the same space as the columns of A. Take each column of A in turn, subtract its projections onto the columns already in Q, and normalize what is left. Keep the order, so the first k columns of Q span the first k columns of A. A has independent columns; do not change it.',
    filename: 'solution.py',
    exports: ['gram_schmidt'],
    starter: py`
      import numpy as np


      def gram_schmidt(A: np.ndarray) -> np.ndarray:
          A = np.asarray(A, dtype=float)
          Q = np.zeros_like(A)
          for k in range(A.shape[1]):
              v = A[:, k].copy()
              # Remove the parts of v along the columns already in Q, then normalize.
              ...
          return Q
    `,
    solution: py`
      import numpy as np


      def gram_schmidt(A: np.ndarray) -> np.ndarray:
          A = np.asarray(A, dtype=float)
          Q = np.zeros_like(A)
          for k in range(A.shape[1]):
              v = A[:, k].copy()
              for j in range(k):
                  v -= (Q[:, j] @ v) * Q[:, j]
              Q[:, k] = v / np.linalg.norm(v)
          return Q
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        from solution import gram_schmidt


        def test_columns_are_orthonormal():
            """Q.T @ Q is the identity"""
            A = np.array([[1.0, 1.0], [1.0, 0.0], [0.0, 1.0]])
            Q = gram_schmidt(A)
            np.testing.assert_allclose(Q.T @ Q, np.eye(2), atol=1e-12)


        def test_first_column_is_normalized():
            """The first column is A's first column scaled to length 1"""
            A = np.array([[3.0, 1.0], [4.0, 2.0]])
            np.testing.assert_allclose(gram_schmidt(A)[:, 0], [0.6, 0.8], atol=1e-12)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        from solution import gram_schmidt

        A = np.array([[2.0, 1.0, 0.0], [1.0, 3.0, 1.0], [0.0, 1.0, 4.0], [1.0, 0.0, 1.0]])


        def test_three_columns_in_four_dimensions():
            """Three columns in 4-D come out orthonormal"""
            Q = gram_schmidt(A)
            assert Q.shape == (4, 3)
            np.testing.assert_allclose(Q.T @ Q, np.eye(3), atol=1e-10)


        def test_same_column_space():
            """Projecting A onto Q's columns gives A back"""
            Q = gram_schmidt(A)
            np.testing.assert_allclose(Q @ (Q.T @ A), A, atol=1e-10)


        def test_keeps_the_order():
            """R = Q.T @ A is upper triangular with a positive diagonal"""
            R = gram_schmidt(A).T @ A
            np.testing.assert_allclose(np.tril(R, -1), np.zeros((3, 3)), atol=1e-10)
            assert np.all(np.diag(R) > 0)


        def test_does_not_change_the_input():
            """A is left unchanged"""
            original = A.copy()
            gram_schmidt(A)
            np.testing.assert_array_equal(A, original)
      `,
    },
    hint: 'For each earlier column q, subtract (q @ v) * q from v. Then divide v by np.linalg.norm(v). Copy the column first so you do not change A.',
    explanation:
      'Each step removes the components along the directions already chosen, so what remains is perpendicular to all of them; normalizing makes it unit length. Subtracting from the updated v, as here, is the modified Gram–Schmidt variant, which loses less accuracy to rounding. The coefficients you subtract form the upper-triangular R of the QR decomposition A = QR.',
  },
  {
    type: 'code',
    id: 'math-systems-1',
    topic: 'math-systems',
    title: 'How many solutions?',
    prompt:
      'Write count_solutions(A, b) that returns "unique", "infinite" or "none" for the system Ax = b. Compare ranks: a solution exists only if appending b as an extra column does not raise the rank, and it is unique only if the rank also equals the number of unknowns, the columns of A. Use np.linalg.matrix_rank.',
    filename: 'solution.py',
    exports: ['count_solutions'],
    starter: py`
      import numpy as np


      def count_solutions(A: np.ndarray, b: np.ndarray) -> str:
          ...
    `,
    solution: py`
      import numpy as np


      def count_solutions(A: np.ndarray, b: np.ndarray) -> str:
          A = np.asarray(A, dtype=float)
          b = np.asarray(b, dtype=float).reshape(-1, 1)
          rank = np.linalg.matrix_rank(A)
          if np.linalg.matrix_rank(np.hstack([A, b])) > rank:
              return "none"
          return "unique" if rank == A.shape[1] else "infinite"
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        from solution import count_solutions


        def test_invertible_matrix():
            """An invertible square matrix gives exactly one solution"""
            A = np.array([[2.0, 1.0], [1.0, 3.0]])
            assert count_solutions(A, np.array([3.0, 5.0])) == "unique"


        def test_parallel_lines():
            """x + y = 1 and x + y = 2 have no common solution"""
            A = np.array([[1.0, 1.0], [1.0, 1.0]])
            assert count_solutions(A, np.array([1.0, 2.0])) == "none"
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        from solution import count_solutions


        def test_same_line_twice():
            """Two copies of one equation leave a whole line of solutions"""
            A = np.array([[1.0, 2.0], [2.0, 4.0]])
            assert count_solutions(A, np.array([3.0, 6.0])) == "infinite"


        def test_more_unknowns_than_equations():
            """Two consistent equations in three unknowns have infinitely many solutions"""
            A = np.array([[1.0, 0.0, 1.0], [0.0, 1.0, 1.0]])
            assert count_solutions(A, np.array([1.0, 2.0])) == "infinite"


        def test_tall_consistent_system():
            """Three consistent equations in two unknowns can still have one solution"""
            A = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])
            assert count_solutions(A, np.array([2.0, 3.0, 5.0])) == "unique"


        def test_tall_inconsistent_system():
            """Three equations that disagree have no solution"""
            A = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])
            assert count_solutions(A, np.array([2.0, 3.0, 6.0])) == "none"


        def test_zero_matrix():
            """0x = 0 is solved by every x, and 0x = [0, 1] by none"""
            A = np.zeros((2, 2))
            assert count_solutions(A, np.zeros(2)) == "infinite"
            assert count_solutions(A, np.array([0.0, 1.0])) == "none"
      `,
    },
    hint: 'Stack b onto A with np.column_stack([A, b]). If that rank is larger than rank(A), there is no solution. Otherwise compare rank(A) with A.shape[1], the number of unknowns.',
    explanation:
      'b is reachable only if it lies in the column space of A, which is exactly when adding it as a column leaves the rank unchanged. When a solution exists, the null space has dimension (unknowns − rank): if that is zero the solution is unique, otherwise any null-space vector can be added to it. A determinant cannot answer this for non-square systems.',
  },
  {
    type: 'code',
    id: 'math-systems-2',
    topic: 'math-systems',
    title: 'Fit a linear model',
    prompt:
      'Write fit_linear(X, y) that returns (w, b) minimizing the squared error ‖Xw + b − y‖² for data X of shape (n, d). Add a column of ones to X so the intercept b becomes one more weight, then solve the least-squares problem with np.linalg.lstsq. Return w as a 1-D array of length d and b as a float.',
    filename: 'solution.py',
    exports: ['fit_linear'],
    starter: py`
      import numpy as np


      def fit_linear(X: np.ndarray, y: np.ndarray) -> tuple[np.ndarray, float]:
          ...
    `,
    solution: py`
      import numpy as np


      def fit_linear(X: np.ndarray, y: np.ndarray) -> tuple[np.ndarray, float]:
          X = np.asarray(X, dtype=float)
          design = np.column_stack([X, np.ones(len(X))])
          theta, *_ = np.linalg.lstsq(design, y, rcond=None)
          return theta[:-1], float(theta[-1])
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        import pytest
        from solution import fit_linear


        def test_recovers_an_exact_line():
            """y = 2x + 1 gives w = [2] and b = 1"""
            X = np.array([[0.0], [1.0], [2.0], [3.0]])
            w, b = fit_linear(X, 2 * X[:, 0] + 1)
            np.testing.assert_allclose(w, [2.0], atol=1e-10)
            assert b == pytest.approx(1.0)


        def test_returns_a_vector_and_a_number():
            """w has one weight per feature and b is a float"""
            X = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0], [2.0, 1.0]])
            w, b = fit_linear(X, np.array([1.0, 2.0, 3.0, 4.0]))
            assert w.shape == (2,)
            assert isinstance(b, float)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        import pytest
        from solution import fit_linear

        rng = np.random.default_rng(7)
        X = rng.normal(size=(40, 3))
        y = X @ np.array([1.5, -2.0, 0.5]) + 4.0 + rng.normal(scale=0.1, size=40)


        def test_several_features():
            """Recovers weights and intercept from slightly noisy data"""
            w, b = fit_linear(X, y)
            np.testing.assert_allclose(w, [1.5, -2.0, 0.5], atol=0.1)
            assert b == pytest.approx(4.0, abs=0.1)


        def test_residuals_are_orthogonal_to_the_features():
            """At the optimum the residual is perpendicular to every feature column"""
            w, b = fit_linear(X, y)
            np.testing.assert_allclose(X.T @ (y - (X @ w + b)), np.zeros(3), atol=1e-8)


        def test_residuals_sum_to_zero():
            """The intercept makes the residuals average out to zero"""
            w, b = fit_linear(X, y)
            assert np.sum(y - (X @ w + b)) == pytest.approx(0.0, abs=1e-8)


        def test_matches_polyfit_for_one_feature():
            """Agrees with np.polyfit on a single feature"""
            x = np.array([0.0, 1.0, 2.0, 4.0, 5.0])
            t = np.array([1.0, 2.5, 2.9, 5.2, 6.1])
            w, b = fit_linear(x.reshape(-1, 1), t)
            slope, intercept = np.polyfit(x, t, 1)
            assert w[0] == pytest.approx(slope)
            assert b == pytest.approx(intercept)
      `,
    },
    hint: 'Build design = np.column_stack([X, np.ones(len(X))]), then theta, *_ = np.linalg.lstsq(design, y, rcond=None). The last entry of theta is b.',
    explanation:
      'A column of ones turns the intercept into an ordinary weight, so one least-squares solve finds both. lstsq solves the problem through an SVD, which stays accurate even when features are nearly collinear. Because the ones column is part of the design, the residual is orthogonal to it, which is why the residuals sum to zero.',
  },
  {
    type: 'code',
    id: 'math-systems-3',
    topic: 'math-systems',
    title: 'Ridge regression',
    prompt:
      'Write ridge(X, y, lam) that returns the weights minimizing ‖Xw − y‖² + λ‖w‖². Setting the gradient to zero gives (XᵀX + λI)w = Xᵀy; solve it with np.linalg.solve. Assume the data is centred, so there is no intercept. With λ > 0 this works even when there are more features than examples.',
    filename: 'solution.py',
    exports: ['ridge'],
    starter: py`
      import numpy as np


      def ridge(X: np.ndarray, y: np.ndarray, lam: float) -> np.ndarray:
          ...
    `,
    solution: py`
      import numpy as np


      def ridge(X: np.ndarray, y: np.ndarray, lam: float) -> np.ndarray:
          X = np.asarray(X, dtype=float)
          d = X.shape[1]
          return np.linalg.solve(X.T @ X + lam * np.eye(d), X.T @ y)
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        from solution import ridge

        X = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0], [2.0, -1.0]])
        y = np.array([1.0, 2.0, 2.5, 0.5])


        def test_zero_penalty_is_least_squares():
            """lam = 0 gives the ordinary least-squares weights"""
            expected, *_ = np.linalg.lstsq(X, y, rcond=None)
            np.testing.assert_allclose(ridge(X, y, 0.0), expected, atol=1e-10)


        def test_penalty_shrinks_the_weights():
            """A larger penalty gives a shorter weight vector"""
            assert np.linalg.norm(ridge(X, y, 10.0)) < np.linalg.norm(ridge(X, y, 0.1))
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        from solution import ridge

        rng = np.random.default_rng(3)
        X = rng.normal(size=(30, 4))
        y = rng.normal(size=30)


        def test_gradient_is_zero_at_the_answer():
            """2 X.T (Xw - y) + 2 lam w = 0 at the returned w"""
            w = ridge(X, y, 2.5)
            np.testing.assert_allclose(2 * X.T @ (X @ w - y) + 2 * 2.5 * w, np.zeros(4), atol=1e-8)


        def test_more_features_than_examples():
            """With 3 examples and 6 features, lam > 0 still gives one answer"""
            wide = rng.normal(size=(3, 6))
            target = rng.normal(size=3)
            w = ridge(wide, target, 0.5)
            assert w.shape == (6,)
            np.testing.assert_allclose(wide.T @ (wide @ w - target) + 0.5 * w, np.zeros(6), atol=1e-8)


        def test_huge_penalty_drives_weights_to_zero():
            """An enormous penalty leaves almost nothing"""
            assert np.linalg.norm(ridge(X, y, 1e9)) < 1e-6


        def test_penalty_on_every_weight():
            """Adds lam to every diagonal entry: for X = I, w = y / (1 + lam)"""
            w = ridge(np.eye(3), np.array([2.0, 4.0, 6.0]), 1.0)
            np.testing.assert_allclose(w, [1.0, 2.0, 3.0], atol=1e-12)
      `,
    },
    hint: 'np.eye(d) is the d × d identity, where d = X.shape[1]. Solve np.linalg.solve(X.T @ X + lam * np.eye(d), X.T @ y).',
    explanation:
      'The penalty adds λ to every eigenvalue of XᵀX, so the matrix becomes invertible even when features outnumber examples or are collinear, and the solution shrinks toward zero. In probability terms, ridge regression is the MAP estimate under a Gaussian prior on the weights, with λ equal to the noise variance divided by the prior variance.',
  },
  {
    type: 'code',
    id: 'math-eigen-1',
    topic: 'math-eigen',
    title: 'Power iteration',
    prompt:
      'Write power_iteration(A, steps=200) for a symmetric matrix A. Start from a vector of ones, then repeatedly multiply by A and rescale to length 1. Return (eigenvalue, vector): the unit vector you end with, and its Rayleigh quotient vᵀAv, which estimates the eigenvalue that is largest in absolute value.',
    filename: 'solution.py',
    exports: ['power_iteration'],
    starter: py`
      import numpy as np


      def power_iteration(A: np.ndarray, steps: int = 200) -> tuple[float, np.ndarray]:
          v = np.ones(A.shape[0])
          for _ in range(steps):
              ...
          return ..., v
    `,
    solution: py`
      import numpy as np


      def power_iteration(A: np.ndarray, steps: int = 200) -> tuple[float, np.ndarray]:
          A = np.asarray(A, dtype=float)
          v = np.ones(A.shape[0])
          for _ in range(steps):
              v = A @ v
              v = v / np.linalg.norm(v)
          return float(v @ A @ v), v
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        import pytest
        from solution import power_iteration


        def test_diagonal_matrix():
            """The largest entry of a diagonal matrix is its top eigenvalue"""
            value, vector = power_iteration(np.diag([1.0, 5.0, 2.0]))
            assert value == pytest.approx(5.0)
            assert abs(vector[1]) == pytest.approx(1.0, abs=1e-6)


        def test_returns_a_unit_vector():
            """The vector has length 1"""
            _, vector = power_iteration(np.array([[2.0, 1.0], [1.0, 2.0]]))
            assert np.linalg.norm(vector) == pytest.approx(1.0)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        import pytest
        from solution import power_iteration

        A = np.array([[4.0, 1.0, 0.0], [1.0, 3.0, 1.0], [0.0, 1.0, 2.0]])


        def test_matches_eigh():
            """Agrees with np.linalg.eigh on the top eigenpair"""
            values, vectors = np.linalg.eigh(A)
            value, vector = power_iteration(A)
            assert value == pytest.approx(values[-1])
            assert abs(vector @ vectors[:, -1]) == pytest.approx(1.0, abs=1e-8)


        def test_is_an_eigenvector():
            """A v equals lambda v"""
            value, vector = power_iteration(A)
            np.testing.assert_allclose(A @ vector, value * vector, atol=1e-8)


        def test_largest_in_absolute_value():
            """Finds -6 when it dominates 2"""
            value, _ = power_iteration(np.diag([2.0, -6.0]))
            assert value == pytest.approx(-6.0)


        def test_covariance_direction():
            """Finds the main direction of a covariance matrix"""
            value, vector = power_iteration(np.array([[3.0, 2.0], [2.0, 3.0]]))
            assert value == pytest.approx(5.0)
            assert abs(vector @ np.array([1.0, 1.0])) / np.sqrt(2) == pytest.approx(1.0)
      `,
    },
    hint: 'Inside the loop: v = A @ v, then v = v / np.linalg.norm(v). After the loop, the eigenvalue estimate is v @ A @ v.',
    explanation:
      'Written in the eigenbasis, each multiplication scales every component of v by its eigenvalue, so the component with the largest |λ| grows fastest and soon dominates. Normalizing only stops the numbers overflowing. Convergence is geometric with rate |λ₂/λ₁|, so a small gap between the top two eigenvalues means slow progress. PageRank and many PCA solvers use this idea.',
  },
  {
    type: 'code',
    id: 'math-eigen-2',
    topic: 'math-eigen',
    title: 'PCA with the SVD',
    prompt:
      'Write pca(X, k) for data X of shape (n, d). Centre each column, take the SVD of the centred data, and return (components, scores, explained): the top k right singular vectors as the rows of a (k, d) array, the centred data projected onto them as an (n, k) array, and the fraction of the total variance each component explains, from the squared singular values.',
    filename: 'solution.py',
    exports: ['pca'],
    starter: py`
      import numpy as np


      def pca(X: np.ndarray, k: int):
          ...
    `,
    solution: py`
      import numpy as np


      def pca(X: np.ndarray, k: int):
          X = np.asarray(X, dtype=float)
          centred = X - X.mean(axis=0)
          _, s, vt = np.linalg.svd(centred, full_matrices=False)
          components = vt[:k]
          explained = s[:k] ** 2 / np.sum(s**2)
          return components, centred @ components.T, explained
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        from solution import pca

        X = np.array([[2.0, 0.0], [0.0, 2.0], [3.0, 1.0], [1.0, 3.0], [4.0, 2.0], [2.0, 4.0]])


        def test_shapes():
            """Returns (k, d) components, (n, k) scores and k ratios"""
            components, scores, explained = pca(X, 1)
            assert components.shape == (1, 2)
            assert scores.shape == (6, 1)
            assert explained.shape == (1,)


        def test_components_are_orthonormal():
            """Components are unit length and perpendicular"""
            components, _, _ = pca(X, 2)
            np.testing.assert_allclose(components @ components.T, np.eye(2), atol=1e-10)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        import pytest
        from solution import pca

        rng = np.random.default_rng(0)
        direction = np.array([3.0, 4.0]) / 5.0
        t = rng.normal(scale=5.0, size=200)
        noise = rng.normal(scale=0.2, size=200)
        X = 10.0 + np.outer(t, direction) + np.outer(noise, [-0.8, 0.6])


        def test_finds_the_main_direction():
            """The first component lines up with the stretched direction"""
            components, _, _ = pca(X, 1)
            assert abs(components[0] @ direction) == pytest.approx(1.0, abs=1e-3)


        def test_centres_the_data():
            """Scores have zero mean, so the offset of 10 is removed"""
            _, scores, _ = pca(X, 2)
            np.testing.assert_allclose(scores.mean(axis=0), [0.0, 0.0], atol=1e-10)


        def test_explained_variance_ratio():
            """Ratios match the covariance eigenvalues and add up to 1 with every component"""
            _, _, explained = pca(X, 2)
            eigenvalues = np.linalg.eigvalsh(np.cov(X, rowvar=False))[::-1]
            np.testing.assert_allclose(explained, eigenvalues / eigenvalues.sum(), atol=1e-10)
            assert explained.sum() == pytest.approx(1.0)


        def test_scores_are_projections():
            """Scores are the centred data times the components"""
            components, scores, _ = pca(X, 1)
            np.testing.assert_allclose(scores, (X - X.mean(axis=0)) @ components.T, atol=1e-10)


        def test_all_components_rebuild_the_data():
            """With k = d, scores @ components restores the centred data"""
            components, scores, _ = pca(X, 2)
            np.testing.assert_allclose(scores @ components, X - X.mean(axis=0), atol=1e-8)
      `,
    },
    hint: 'Subtract X.mean(axis=0), then call np.linalg.svd(centred, full_matrices=False). The rows of vt are the directions; s ** 2 / np.sum(s ** 2) gives the variance ratios.',
    explanation:
      'For centred data X = USVᵀ, the covariance is VS²Vᵀ/(n − 1), so the right singular vectors are the covariance eigenvectors and the squared singular values are proportional to the variance along each. Using the SVD avoids forming XᵀX, which squares the condition number. Forgetting to centre makes the first component point at the mean instead of along the spread.',
  },
  {
    type: 'code',
    id: 'math-eigen-3',
    topic: 'math-eigen',
    title: 'Best low-rank approximation',
    prompt:
      'Write low_rank(A, k) that returns the best rank-k approximation of A: keep the k largest singular values from the SVD with their singular vectors, and drop the rest. By the Eckart–Young theorem, no other rank-k matrix is closer to A.',
    filename: 'solution.py',
    exports: ['low_rank'],
    starter: py`
      import numpy as np


      def low_rank(A: np.ndarray, k: int) -> np.ndarray:
          ...
    `,
    solution: py`
      import numpy as np


      def low_rank(A: np.ndarray, k: int) -> np.ndarray:
          u, s, vt = np.linalg.svd(np.asarray(A, dtype=float), full_matrices=False)
          return u[:, :k] @ np.diag(s[:k]) @ vt[:k]
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        from solution import low_rank

        A = np.array([[3.0, 1.0, 1.0], [-1.0, 3.0, 1.0]])


        def test_rank_and_shape():
            """The result has A's shape and rank k"""
            B = low_rank(A, 1)
            assert B.shape == A.shape
            assert np.linalg.matrix_rank(B) == 1


        def test_full_rank_returns_a():
            """Keeping every singular value rebuilds A"""
            np.testing.assert_allclose(low_rank(A, 2), A, atol=1e-10)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        import pytest
        from solution import low_rank

        rng = np.random.default_rng(11)
        A = rng.normal(size=(6, 5))
        s = np.linalg.svd(A, compute_uv=False)


        def test_error_is_the_dropped_singular_values():
            """The Frobenius error is the root sum of squares of the dropped values"""
            for k in range(1, 5):
                error = np.linalg.norm(A - low_rank(A, k))
                assert error == pytest.approx(np.sqrt(np.sum(s[k:] ** 2)))


        def test_spectral_error():
            """The largest singular value of the error is the first one dropped"""
            assert np.linalg.norm(A - low_rank(A, 2), 2) == pytest.approx(s[2])


        def test_keeps_the_largest_values():
            """The approximation's singular values are A's top k"""
            kept = np.linalg.svd(low_rank(A, 3), compute_uv=False)
            np.testing.assert_allclose(kept[:3], s[:3], atol=1e-10)


        def test_beats_another_rank_two_guess():
            """It is at least as close as a truncated QR factorization"""
            q, r = np.linalg.qr(A)
            other = q[:, :2] @ r[:2]
            assert np.linalg.norm(A - low_rank(A, 2)) <= np.linalg.norm(A - other) + 1e-12
      `,
    },
    hint: 'u, s, vt = np.linalg.svd(A, full_matrices=False). Keep the first k columns of u, the first k values of s and the first k rows of vt, then multiply them back together.',
    explanation:
      'The SVD writes A as a sum of rank-1 layers σᵢuᵢvᵢᵀ, ordered by size. Keeping the first k gives the best rank-k approximation in both the Frobenius and spectral norms, with errors set by the dropped singular values. Image compression, recommender systems, denoising and low-rank adapters for large models all rely on this.',
  },
  {
    type: 'code',
    id: 'math-gradients-1',
    topic: 'math-gradients',
    title: 'A numerical gradient',
    prompt:
      'Write numerical_gradient(f, x, h=1e-5) that estimates the gradient of a scalar function f at x by central differences: for each entry, (f(x + h·e) − f(x − h·e)) / 2h, where e is 1 in that entry and 0 elsewhere. x may be a vector or a matrix. Return an array of the same shape, and do not change x.',
    filename: 'solution.py',
    exports: ['numerical_gradient'],
    starter: py`
      import numpy as np


      def numerical_gradient(f, x: np.ndarray, h: float = 1e-5) -> np.ndarray:
          x = np.array(x, dtype=float)
          grad = np.zeros_like(x)
          # np.ndindex(x.shape) visits every index of x, for vectors and matrices.
          ...
          return grad
    `,
    solution: py`
      import numpy as np


      def numerical_gradient(f, x: np.ndarray, h: float = 1e-5) -> np.ndarray:
          x = np.array(x, dtype=float)
          grad = np.zeros_like(x)
          for index in np.ndindex(x.shape):
              step = np.zeros_like(x)
              step[index] = h
              grad[index] = (f(x + step) - f(x - step)) / (2 * h)
          return grad
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        from solution import numerical_gradient


        def test_sum_of_squares():
            """The gradient of sum(x ** 2) is 2x"""
            x = np.array([1.0, -2.0, 3.0])
            np.testing.assert_allclose(numerical_gradient(lambda v: np.sum(v**2), x), 2 * x, atol=1e-6)


        def test_linear_function():
            """The gradient of a @ x is a"""
            a = np.array([4.0, -1.0])
            np.testing.assert_allclose(numerical_gradient(lambda v: a @ v, np.zeros(2)), a, atol=1e-8)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        from solution import numerical_gradient


        def test_uses_central_differences():
            """Accurate to 1e-7 on a cubic, which one-sided differences miss"""
            x = np.array([1.0, 2.0])
            grad = numerical_gradient(lambda v: np.sum(v**3), x)
            np.testing.assert_allclose(grad, 3 * x**2, atol=1e-7)


        def test_matrix_input():
            """Works for a matrix and returns the same shape"""
            W = np.array([[1.0, 2.0], [3.0, 4.0], [5.0, 6.0]])
            grad = numerical_gradient(lambda M: np.sum(M**2), W)
            assert grad.shape == (3, 2)
            np.testing.assert_allclose(grad, 2 * W, atol=1e-6)


        def test_does_not_change_x():
            """x is the same after the call"""
            x = np.array([0.5, 1.5])
            numerical_gradient(lambda v: np.sum(np.sin(v)), x)
            np.testing.assert_array_equal(x, [0.5, 1.5])


        def test_uses_the_step_it_is_given():
            """Evaluates f at x + h and x - h"""
            calls = []

            def f(v):
                calls.append(float(v[0]))
                return float(np.sum(v))

            numerical_gradient(f, np.zeros(1), h=0.25)
            assert sorted(calls) == [-0.25, 0.25]
      `,
    },
    hint: 'Loop with for index in np.ndindex(x.shape). Build step = np.zeros_like(x) with step[index] = h, then set grad[index] = (f(x + step) - f(x - step)) / (2 * h).',
    explanation:
      'Central differences cancel the second-order term of the Taylor expansion, so the error shrinks like h² instead of h. That accuracy makes gradient checking useful: compare an analytic gradient with this estimate, and a relative error near 1e-7 means the formula is right. It costs two function calls per parameter, which is why training uses backpropagation instead.',
  },
  {
    type: 'code',
    id: 'math-gradients-2',
    topic: 'math-gradients',
    title: 'Gradient of a quadratic form',
    prompt:
      'Write quadratic_grad(A, b, x) that returns the gradient of f(x) = xᵀAx + bᵀx with respect to x. A is square but not necessarily symmetric. Derive it before coding: the answer is not simply 2Ax.',
    filename: 'solution.py',
    exports: ['quadratic_grad'],
    support: numericSupport,
    starter: py`
      import numpy as np


      def quadratic_grad(A: np.ndarray, b: np.ndarray, x: np.ndarray) -> np.ndarray:
          ...
    `,
    solution: py`
      import numpy as np


      def quadratic_grad(A: np.ndarray, b: np.ndarray, x: np.ndarray) -> np.ndarray:
          return (A + A.T) @ x + b
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        from solution import quadratic_grad


        def test_identity():
            """For A = I and b = 0, the gradient of |x|^2 is 2x"""
            x = np.array([1.0, -3.0])
            np.testing.assert_allclose(quadratic_grad(np.eye(2), np.zeros(2), x), 2 * x)


        def test_linear_term():
            """With A = 0, the gradient is b"""
            b = np.array([5.0, -2.0, 1.0])
            np.testing.assert_allclose(quadratic_grad(np.zeros((3, 3)), b, np.ones(3)), b)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        from numeric import numerical_gradient
        from solution import quadratic_grad

        A = np.array([[1.0, 4.0, 0.0], [-2.0, 3.0, 1.0], [0.5, 0.0, 2.0]])
        b = np.array([1.0, -1.0, 2.0])
        x = np.array([0.3, -1.2, 2.0])


        def test_matrix_that_is_not_symmetric():
            """Matches finite differences when A is not symmetric"""
            expected = numerical_gradient(lambda v: v @ A @ v + b @ v, x)
            np.testing.assert_allclose(quadratic_grad(A, b, x), expected, atol=1e-6)


        def test_symmetric_matrix():
            """For symmetric S the gradient is 2Sx + b"""
            S = A + A.T
            np.testing.assert_allclose(quadratic_grad(S, b, x), 2 * S @ x + b, atol=1e-12)


        def test_zero_at_the_minimum():
            """For positive definite S the gradient vanishes at x = -(2S)^-1 b"""
            S = np.array([[2.0, 0.5], [0.5, 1.0]])
            c = np.array([1.0, -1.0])
            x_star = -np.linalg.solve(2 * S, c)
            np.testing.assert_allclose(quadratic_grad(S, c, x_star), np.zeros(2), atol=1e-12)
      `,
    },
    hint: 'Write xᵀAx as the sum of xᵢAᵢⱼxⱼ over i and j and differentiate with respect to xₖ: one term comes from i = k and one from j = k. Together they give (A + Aᵀ)x.',
    explanation:
      'xᵀAx only sees the symmetric part of A, (A + Aᵀ)/2, so its gradient is (A + Aᵀ)x. The familiar 2Ax holds only when A is symmetric, as covariance matrices and Hessians are. Setting a gradient like this to zero is how least squares and Gaussian log-densities are solved in closed form.',
  },
  {
    type: 'code',
    id: 'math-gradients-3',
    topic: 'math-gradients',
    title: 'Loss and gradient for least squares',
    prompt:
      'Write mse_loss_grad(X, y, w) that returns (loss, grad) for the mean squared error L(w) = (1/n)‖Xw − y‖². Derive the gradient with the chain rule: it is a vector with one entry per weight. Use matrix operations, not loops.',
    filename: 'solution.py',
    exports: ['mse_loss_grad'],
    support: numericSupport,
    starter: py`
      import numpy as np


      def mse_loss_grad(X: np.ndarray, y: np.ndarray, w: np.ndarray):
          ...
    `,
    solution: py`
      import numpy as np


      def mse_loss_grad(X: np.ndarray, y: np.ndarray, w: np.ndarray):
          n = len(y)
          residual = X @ w - y
          return float(residual @ residual / n), 2 * X.T @ residual / n
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        import pytest
        from solution import mse_loss_grad

        X = np.array([[1.0, 2.0], [3.0, 4.0], [5.0, 6.0]])
        y = np.array([1.0, 0.0, 2.0])


        def test_loss_value():
            """At w = 0 the loss is the mean of y squared"""
            loss, _ = mse_loss_grad(X, y, np.zeros(2))
            assert loss == pytest.approx(5.0 / 3.0)


        def test_gradient_shape():
            """The gradient has one entry per weight"""
            _, grad = mse_loss_grad(X, y, np.zeros(2))
            assert grad.shape == (2,)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        import pytest
        from numeric import numerical_gradient
        from solution import mse_loss_grad

        rng = np.random.default_rng(5)
        X = rng.normal(size=(8, 3))
        y = rng.normal(size=8)
        w = rng.normal(size=3)


        def test_matches_finite_differences():
            """The gradient agrees with a numerical estimate"""
            _, grad = mse_loss_grad(X, y, w)
            expected = numerical_gradient(lambda v: mse_loss_grad(X, y, v)[0], w)
            np.testing.assert_allclose(grad, expected, atol=1e-6)


        def test_zero_at_the_least_squares_solution():
            """The gradient vanishes at the lstsq weights"""
            best, *_ = np.linalg.lstsq(X, y, rcond=None)
            _, grad = mse_loss_grad(X, y, best)
            np.testing.assert_allclose(grad, np.zeros(3), atol=1e-10)


        def test_uses_the_mean():
            """Duplicating every example leaves the loss and gradient unchanged"""
            loss, grad = mse_loss_grad(X, y, w)
            loss2, grad2 = mse_loss_grad(np.vstack([X, X]), np.concatenate([y, y]), w)
            assert loss2 == pytest.approx(loss)
            np.testing.assert_allclose(grad2, grad, atol=1e-12)
      `,
    },
    hint: 'Let r = X @ w - y. The loss is r @ r / n, and by the chain rule the gradient is 2 * X.T @ r / n.',
    explanation:
      'With r = Xw − y, dL/dr = 2r/n and dr/dw = X, so the chain rule gives ∇L = (2/n)Xᵀ(Xw − y). Setting it to zero recovers the normal equations, and following it downhill is gradient descent for linear regression. A finite-difference check catches the usual slips: a missing 2, a missing 1/n, or X where Xᵀ belongs.',
  },
  {
    type: 'code',
    id: 'math-jacobians-1',
    topic: 'math-jacobians',
    title: 'The softmax Jacobian',
    prompt:
      'Write softmax(z) and softmax_jacobian(z) for a 1-D vector z. softmax must subtract max(z) before exponentiating, so that large inputs do not overflow. The Jacobian J has entries J[i, j] = ∂sᵢ/∂zⱼ = sᵢ(δᵢⱼ − sⱼ), which in matrix form is diag(s) − ssᵀ.',
    filename: 'solution.py',
    exports: ['softmax', 'softmax_jacobian'],
    support: numericSupport,
    starter: py`
      import numpy as np


      def softmax(z: np.ndarray) -> np.ndarray:
          ...


      def softmax_jacobian(z: np.ndarray) -> np.ndarray:
          ...
    `,
    solution: py`
      import numpy as np


      def softmax(z: np.ndarray) -> np.ndarray:
          e = np.exp(z - np.max(z))
          return e / e.sum()


      def softmax_jacobian(z: np.ndarray) -> np.ndarray:
          s = softmax(z)
          return np.diag(s) - np.outer(s, s)
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        import pytest
        from solution import softmax, softmax_jacobian


        def test_softmax_adds_up_to_one():
            """Outputs are positive and add up to 1"""
            s = softmax(np.array([1.0, 2.0, 3.0]))
            assert np.all(s > 0)
            assert np.sum(s) == pytest.approx(1.0)


        def test_jacobian_of_two_equal_inputs():
            """For z = [0, 0], s = [0.5, 0.5] and J = [[0.25, -0.25], [-0.25, 0.25]]"""
            np.testing.assert_allclose(softmax_jacobian(np.zeros(2)), [[0.25, -0.25], [-0.25, 0.25]])
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        from numeric import numerical_jacobian
        from solution import softmax, softmax_jacobian

        z = np.array([0.5, -1.0, 2.0, 0.0])


        def test_matches_finite_differences():
            """Agrees with a numerical Jacobian"""
            np.testing.assert_allclose(softmax_jacobian(z), numerical_jacobian(softmax, z), atol=1e-8)


        def test_rows_and_columns_sum_to_zero():
            """Probabilities always add up to 1, so their changes add up to 0"""
            J = softmax_jacobian(z)
            np.testing.assert_allclose(J.sum(axis=0), np.zeros(4), atol=1e-12)
            np.testing.assert_allclose(J.sum(axis=1), np.zeros(4), atol=1e-12)


        def test_symmetric():
            """The softmax Jacobian is symmetric"""
            J = softmax_jacobian(z)
            np.testing.assert_allclose(J, J.T, atol=1e-15)


        def test_large_inputs():
            """Large logits give finite values, not NaN"""
            np.testing.assert_allclose(softmax(np.array([1000.0, 1000.0])), [0.5, 0.5])
            assert np.all(np.isfinite(softmax_jacobian(np.array([1000.0, 999.0, -1000.0]))))


        def test_shift_invariant():
            """Adding a constant to z changes nothing"""
            np.testing.assert_allclose(softmax_jacobian(z + 50.0), softmax_jacobian(z), atol=1e-12)
      `,
    },
    hint: 'Compute s = softmax(z) once. np.diag(s) puts s on a diagonal and np.outer(s, s) builds ssᵀ; subtract the second from the first.',
    explanation:
      'Raising one logit increases its own probability by sᵢ(1 − sᵢ) and takes sᵢsⱼ from each other class, because the outputs must still add up to 1. That is why every row and column of J sums to zero. Frameworks rarely build this matrix: combined with cross-entropy, the gradient simplifies to s − y, as the softmax exercises show.',
  },
  {
    type: 'code',
    id: 'math-jacobians-2',
    topic: 'math-jacobians',
    title: 'Jacobian of a layer',
    prompt:
      'Write layer_jacobian(W, b, x) for the layer f(x) = tanh(Wx + b), where W has shape (m, n). Return the m × n Jacobian ∂f/∂x. By the chain rule it is the slope of tanh at each output, 1 − tanh², times W: diag(1 − tanh²(Wx + b)) W.',
    filename: 'solution.py',
    exports: ['layer_jacobian'],
    support: numericSupport,
    starter: py`
      import numpy as np


      def layer_jacobian(W: np.ndarray, b: np.ndarray, x: np.ndarray) -> np.ndarray:
          ...
    `,
    solution: py`
      import numpy as np


      def layer_jacobian(W: np.ndarray, b: np.ndarray, x: np.ndarray) -> np.ndarray:
          slopes = 1 - np.tanh(W @ x + b) ** 2
          return slopes[:, None] * W
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        from solution import layer_jacobian

        W = np.array([[1.0, 2.0, 0.0], [0.0, -1.0, 3.0]])


        def test_shape():
            """Two outputs and three inputs give a 2 x 3 Jacobian"""
            assert layer_jacobian(W, np.zeros(2), np.zeros(3)).shape == (2, 3)


        def test_at_zero_it_is_w():
            """tanh has slope 1 at 0, so the Jacobian there is W"""
            np.testing.assert_allclose(layer_jacobian(W, np.zeros(2), np.zeros(3)), W)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        from numeric import numerical_jacobian
        from solution import layer_jacobian

        rng = np.random.default_rng(2)
        W = rng.normal(size=(4, 3))
        b = rng.normal(size=4)
        x = rng.normal(size=3)


        def test_matches_finite_differences():
            """Agrees with a numerical Jacobian"""
            expected = numerical_jacobian(lambda v: np.tanh(W @ v + b), x)
            np.testing.assert_allclose(layer_jacobian(W, b, x), expected, atol=1e-8)


        def test_saturated_units_pass_nothing_back():
            """An output pushed deep into saturation has a near-zero row"""
            J = layer_jacobian(W, b + np.array([50.0, 0.0, 0.0, 0.0]), x)
            assert np.max(np.abs(J[0])) < 1e-10


        def test_scales_rows_not_columns():
            """Each output's row of W is scaled by that output's slope"""
            slopes = 1 - np.tanh(W @ x + b) ** 2
            np.testing.assert_allclose(layer_jacobian(W, b, x), np.diag(slopes) @ W, atol=1e-12)
      `,
    },
    hint: 'Compute slopes = 1 - np.tanh(W @ x + b) ** 2, one slope per output. slopes[:, None] * W scales row i of W by slopes[i], which equals np.diag(slopes) @ W.',
    explanation:
      'The chain rule multiplies the Jacobian of tanh, a diagonal matrix of slopes, by the Jacobian of Wx + b, which is W. Scaling rows with broadcasting gives the same result without building the diagonal matrix. Saturated units have slopes near zero, so almost no gradient flows back through them: the vanishing-gradient problem.',
  },
  {
    type: 'code',
    id: 'math-jacobians-3',
    topic: 'math-jacobians',
    title: 'Gradients of a linear layer',
    prompt:
      'A batch X of shape (n, d_in) goes through Y = XW + b, with W of shape (d_in, d_out) and b of shape (d_out,). Given G = ∂L/∂Y, the gradient of the loss with respect to the outputs, write linear_backward(X, W, G) that returns (dX, dW, db). Each gradient has the shape of the thing it differentiates, and the bias is shared by every row of the batch.',
    filename: 'solution.py',
    exports: ['linear_backward'],
    support: numericSupport,
    starter: py`
      import numpy as np


      def linear_backward(X: np.ndarray, W: np.ndarray, G: np.ndarray):
          ...
    `,
    solution: py`
      import numpy as np


      def linear_backward(X: np.ndarray, W: np.ndarray, G: np.ndarray):
          return G @ W.T, X.T @ G, G.sum(axis=0)
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        from solution import linear_backward

        X = np.array([[1.0, 2.0, 3.0], [4.0, 5.0, 6.0]])
        W = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])
        G = np.array([[1.0, 0.0], [0.0, 2.0]])


        def test_shapes_match_the_inputs():
            """dX, dW and db have the shapes of X, W and b"""
            dX, dW, db = linear_backward(X, W, G)
            assert dX.shape == (2, 3)
            assert dW.shape == (3, 2)
            assert db.shape == (2,)


        def test_bias_gradient_adds_up_the_batch():
            """Every example pushes on the same bias"""
            _, _, db = linear_backward(X, W, G)
            np.testing.assert_allclose(db, [1.0, 2.0])
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        from numeric import numerical_gradient
        from solution import linear_backward

        rng = np.random.default_rng(4)
        X = rng.normal(size=(5, 3))
        W = rng.normal(size=(3, 2))
        b = rng.normal(size=2)
        G = rng.normal(size=(5, 2))


        def loss(X, W, b):
            # A loss whose gradient with respect to Y is exactly G.
            return np.sum(G * (X @ W + b))


        def test_weight_gradient():
            """dW matches finite differences"""
            _, dW, _ = linear_backward(X, W, G)
            np.testing.assert_allclose(dW, numerical_gradient(lambda M: loss(X, M, b), W), atol=1e-6)


        def test_input_gradient():
            """dX matches finite differences"""
            dX, _, _ = linear_backward(X, W, G)
            np.testing.assert_allclose(dX, numerical_gradient(lambda M: loss(M, W, b), X), atol=1e-6)


        def test_bias_gradient():
            """db matches finite differences"""
            _, _, db = linear_backward(X, W, G)
            np.testing.assert_allclose(db, numerical_gradient(lambda v: loss(X, W, v), b), atol=1e-6)


        def test_square_weights_still_need_the_transpose():
            """With a square W, using W instead of W.T is still wrong"""
            S = rng.normal(size=(3, 3))
            H = rng.normal(size=(5, 3))
            dX, _, _ = linear_backward(X, S, H)
            np.testing.assert_allclose(dX, H @ S.T, atol=1e-12)
      `,
    },
    hint: 'Match the shapes: dW must be (d_in, d_out), and X.T @ G is. dX must be (n, d_in), and G @ W.T is. The bias appears in every row, so db = G.sum(axis=0).',
    explanation:
      'Each weight W[i, j] links input feature i to output j, so its gradient sums X[k, i]·G[k, j] over the batch: that is XᵀG. Each input receives gradient from every output it feeds, weighted by W, giving GWᵀ. A parameter used by every row collects the gradient of every row, so the bias gradient is a sum. Checking shapes catches most backprop mistakes before any numbers do.',
  },
  {
    type: 'code',
    id: 'math-backprop-1',
    topic: 'math-backprop',
    title: 'Logistic regression gradient',
    prompt:
      'Write logistic_loss_grad(w, X, y) for labels y in {0, 1}. With logits z = Xw, the mean binary cross-entropy is mean(log(1 + eᶻ) − yz). It equals −mean(y log σ(z) + (1 − y) log(1 − σ(z))) but stays finite for large |z|; np.logaddexp(0, z) computes log(1 + eᶻ) safely. Return (loss, grad) with grad = Xᵀ(σ(z) − y)/n.',
    filename: 'solution.py',
    exports: ['logistic_loss_grad'],
    support: numericSupport,
    starter: py`
      import numpy as np


      def logistic_loss_grad(w: np.ndarray, X: np.ndarray, y: np.ndarray):
          z = X @ w
          # np.logaddexp(0, z) is log(1 + exp(z)) without overflow.
          ...
    `,
    solution: py`
      import numpy as np


      def sigmoid(z):
          return np.exp(-np.logaddexp(0, -z))


      def logistic_loss_grad(w: np.ndarray, X: np.ndarray, y: np.ndarray):
          z = X @ w
          loss = np.mean(np.logaddexp(0, z) - y * z)
          grad = X.T @ (sigmoid(z) - y) / len(y)
          return float(loss), grad
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        import pytest
        from solution import logistic_loss_grad

        X = np.array([[1.0, 2.0], [1.0, -1.0], [1.0, 0.5]])
        y = np.array([1.0, 0.0, 1.0])


        def test_loss_at_zero_weights():
            """With w = 0 every prediction is 0.5, so the loss is log 2"""
            loss, _ = logistic_loss_grad(np.zeros(2), X, y)
            assert loss == pytest.approx(np.log(2))


        def test_gradient_at_zero_weights():
            """With w = 0 the gradient is X.T (0.5 - y) / n"""
            _, grad = logistic_loss_grad(np.zeros(2), X, y)
            np.testing.assert_allclose(grad, X.T @ (0.5 - y) / 3)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        import pytest
        from numeric import numerical_gradient
        from solution import logistic_loss_grad

        rng = np.random.default_rng(8)
        X = rng.normal(size=(20, 3))
        y = (rng.random(20) < 0.5).astype(float)
        w = rng.normal(size=3)


        def test_matches_finite_differences():
            """The gradient agrees with a numerical estimate"""
            _, grad = logistic_loss_grad(w, X, y)
            expected = numerical_gradient(lambda v: logistic_loss_grad(v, X, y)[0], w)
            np.testing.assert_allclose(grad, expected, atol=1e-7)


        def test_confident_and_right_is_nearly_free():
            """Large logits on the correct side give a loss near 0"""
            X2, y2 = np.array([[1.0], [-1.0]]), np.array([1.0, 0.0])
            loss, _ = logistic_loss_grad(np.array([50.0]), X2, y2)
            assert 0 <= loss < 1e-12


        def test_confident_and_wrong_stays_finite():
            """A logit of 1000 on the wrong side gives a large but finite loss"""
            loss, grad = logistic_loss_grad(np.array([1000.0]), np.array([[1.0]]), np.array([0.0]))
            assert loss == pytest.approx(1000.0)
            assert np.all(np.isfinite(grad))
      `,
    },
    hint: 'Compute z = X @ w. The loss is np.mean(np.logaddexp(0, z) - y * z). For σ(z) you can use 1 / (1 + np.exp(-z)); then grad = X.T @ (σ(z) - y) / len(y).',
    explanation:
      'Cross-entropy pairs with the sigmoid so neatly that the gradient with respect to each logit is just σ(z) − y, the prediction error. The chain rule then multiplies by Xᵀ and averages over the batch. Writing the loss with logaddexp avoids log(0) when the model is confidently wrong, which is exactly when you need a large, finite loss to learn from.',
  },
  {
    type: 'code',
    id: 'math-backprop-2',
    topic: 'math-backprop',
    title: 'Backpropagate through a network',
    prompt:
      'Write forward_backward(X, y, params) for a two-layer regression network: H = relu(XW₁ + b₁), pred = Hw₂ + b₂, loss = mean((pred − y)²). params holds "W1" (d, h), "b1" (h,), "w2" (h,) and "b2" (a number). Return (loss, grads), where grads has the same keys and shapes as params. Work backwards from the loss, reusing values from the forward pass.',
    filename: 'solution.py',
    exports: ['forward_backward'],
    support: numericSupport,
    starter: py`
      import numpy as np


      def forward_backward(X, y, params):
          W1, b1, w2, b2 = params["W1"], params["b1"], params["w2"], params["b2"]
          Z = X @ W1 + b1
          H = np.maximum(Z, 0)
          pred = H @ w2 + b2
          loss = float(np.mean((pred - y) ** 2))
          grads = {}
          # Fill in grads["w2"], grads["b2"], grads["W1"] and grads["b1"].
          ...
          return loss, grads
    `,
    solution: py`
      import numpy as np


      def forward_backward(X, y, params):
          W1, b1, w2, b2 = params["W1"], params["b1"], params["w2"], params["b2"]
          Z = X @ W1 + b1
          H = np.maximum(Z, 0)
          pred = H @ w2 + b2
          loss = float(np.mean((pred - y) ** 2))

          d_pred = 2 * (pred - y) / len(y)
          grads = {"w2": H.T @ d_pred, "b2": float(np.sum(d_pred))}
          dZ = np.outer(d_pred, w2) * (Z > 0)
          grads["W1"] = X.T @ dZ
          grads["b1"] = dZ.sum(axis=0)
          return loss, grads
    `,
    visible: {
      'test_examples.py': py`
        import numpy as np
        import pytest
        from solution import forward_backward

        X = np.array([[1.0, 2.0], [-1.0, 0.5], [0.0, 1.0]])
        y = np.array([1.0, 0.0, 2.0])
        params = {
            "W1": np.array([[1.0, -1.0, 0.5], [0.5, 1.0, -0.5]]),
            "b1": np.array([0.0, 0.1, 0.2]),
            "w2": np.array([1.0, -2.0, 0.5]),
            "b2": 0.3,
        }


        def test_gradient_shapes():
            """Every gradient has the shape of its parameter"""
            _, grads = forward_backward(X, y, params)
            assert grads["W1"].shape == (2, 3)
            assert grads["b1"].shape == (3,)
            assert grads["w2"].shape == (3,)
            assert np.ndim(grads["b2"]) == 0


        def test_output_bias_gradient():
            """The output bias gradient is the mean of 2(pred - y)"""
            loss, grads = forward_backward(X, y, params)
            H = np.maximum(X @ params["W1"] + params["b1"], 0)
            pred = H @ params["w2"] + params["b2"]
            assert loss == pytest.approx(np.mean((pred - y) ** 2))
            assert grads["b2"] == pytest.approx(np.mean(2 * (pred - y)))
      `,
    },
    hidden: {
      'test_extra.py': py`
        import numpy as np
        import pytest
        from numeric import numerical_gradient
        from solution import forward_backward

        rng = np.random.default_rng(6)
        X = rng.normal(size=(6, 3))
        y = rng.normal(size=6)
        params = {
            "W1": rng.normal(size=(3, 4)),
            "b1": rng.normal(size=4) * 0.1,
            "w2": rng.normal(size=4),
            "b2": 0.2,
        }


        def numeric(name):
            def loss_with(value):
                return forward_backward(X, y, dict(params, **{name: value}))[0]

            return numerical_gradient(loss_with, np.asarray(params[name], dtype=float))


        @pytest.mark.parametrize("name", ["W1", "b1", "w2", "b2"])
        def test_matches_finite_differences(name):
            """Each gradient agrees with a numerical estimate"""
            _, grads = forward_backward(X, y, params)
            np.testing.assert_allclose(grads[name], numeric(name), atol=1e-6)


        def test_dead_unit_gets_no_gradient():
            """A hidden unit that is off for every example has zero gradient"""
            dead = dict(params, b1=np.array([-100.0, 0.0, 0.0, 0.0]))
            _, grads = forward_backward(X, y, dead)
            np.testing.assert_allclose(grads["W1"][:, 0], np.zeros(3))
            assert grads["b1"][0] == 0.0
      `,
    },
    hint: 'Start from d_pred = 2 * (pred - y) / n. Then w2 gets H.T @ d_pred and b2 gets its sum. Send it back with np.outer(d_pred, w2), zero it where Z <= 0, and finish like a linear layer.',
    explanation:
      'Backpropagation applies the chain rule from the loss backwards, reusing Z and H from the forward pass. ReLU passes gradient only where it was active, so dZ is dH masked by Z > 0. From there each layer follows the linear-layer rule: inputsᵀ times the upstream gradient for weights, a sum over the batch for biases. One backward pass costs about as much as the forward pass, however many parameters there are.',
  },
  {
    type: 'tests',
    id: 'math-backprop-3',
    topic: 'math-backprop',
    title: 'Gradient-check a layer',
    prompt:
      'tanh_layer.py has forward(X, W, b) = tanh(XW + b) and backward(X, W, b, G), which returns (dX, dW, db) for the upstream gradient G = ∂L/∂Y. Write tests that check backward against finite differences. Four hidden versions of backward contain typical bugs, and your tests must fail on each one. Tip: the loss L = sum(G * forward(X, W, b)) has exactly G as its gradient with respect to the output.',
    implementation: { 'tanh_layer.py': tanhLayer },
    mutants: [
      {
        description: 'uses tanh(z) instead of 1 − tanh(z)² as the slope',
        files: {
          'tanh_layer.py': mutate(
            tanhLayer,
            'D = G * (1 - np.tanh(X @ W + b) ** 2)',
            'D = G * np.tanh(X @ W + b)',
          ),
        },
      },
      {
        description: 'forgets to multiply by the upstream gradient G',
        files: {
          'tanh_layer.py': mutate(
            tanhLayer,
            'D = G * (1 - np.tanh(X @ W + b) ** 2)',
            'D = 1 - np.tanh(X @ W + b) ** 2',
          ),
        },
      },
      {
        description: 'averages the bias gradient over the batch instead of adding it up',
        files: { 'tanh_layer.py': mutate(tanhLayer, 'D.sum(axis=0)', 'D.mean(axis=0)') },
      },
      {
        description: 'sends G back to X without the activation’s slope',
        files: { 'tanh_layer.py': mutate(tanhLayer, 'return D @ W.T', 'return G @ W.T') },
      },
    ],
    starter: py`
      import numpy as np
      from tanh_layer import backward, forward

      rng = np.random.default_rng(0)
      X = rng.normal(size=(4, 3))
      W = rng.normal(size=(3, 2))
      b = rng.normal(size=2)
      G = rng.normal(size=(4, 2))


      def loss(X, W, b):
          # Its gradient with respect to the layer's output is exactly G.
          return np.sum(G * forward(X, W, b))


      def numerical_gradient(f, x, h=1e-6):
          grad = np.zeros_like(x)
          for i in np.ndindex(x.shape):
              step = np.zeros_like(x)
              step[i] = h
              grad[i] = (f(x + step) - f(x - step)) / (2 * h)
          return grad


      # Write a test for each of dX, dW and db.
    `,
    solution: py`
      import numpy as np
      from tanh_layer import backward, forward

      rng = np.random.default_rng(0)
      X = rng.normal(size=(4, 3))
      W = rng.normal(size=(3, 2))
      b = rng.normal(size=2)
      G = rng.normal(size=(4, 2))


      def loss(X, W, b):
          return np.sum(G * forward(X, W, b))


      def numerical_gradient(f, x, h=1e-6):
          grad = np.zeros_like(x)
          for i in np.ndindex(x.shape):
              step = np.zeros_like(x)
              step[i] = h
              grad[i] = (f(x + step) - f(x - step)) / (2 * h)
          return grad


      def test_input_gradient():
          dX, _, _ = backward(X, W, b, G)
          np.testing.assert_allclose(dX, numerical_gradient(lambda M: loss(M, W, b), X), atol=1e-6)


      def test_weight_gradient():
          _, dW, _ = backward(X, W, b, G)
          np.testing.assert_allclose(dW, numerical_gradient(lambda M: loss(X, M, b), W), atol=1e-6)


      def test_bias_gradient():
          _, _, db = backward(X, W, b, G)
          np.testing.assert_allclose(db, numerical_gradient(lambda v: loss(X, W, v), b), atol=1e-6)
    `,
    hint: 'Write one test per gradient. For dW, compare backward’s dW with numerical_gradient(lambda M: loss(X, M, b), W). Use a batch of more than one row, so a mean and a sum differ.',
    explanation:
      'A gradient check compares the analytic gradient with a finite-difference estimate of the same loss, so it catches any formula slip without your having to predict which one. L = sum(G * Y) makes the upstream gradient exactly G, and random, non-unit values keep a missing factor or transpose from hiding. One check per output pins down each part of the backward pass.',
  },
];
