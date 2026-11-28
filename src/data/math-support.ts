import { py } from './python-support';

// Finite differences let the tests check any gradient the learner derives.
// The file is shown read-only beside the exercises that use it, so it is also
// a worked example of a gradient check.
export const numericSupport = {
  'numeric.py': py`
    """Finite-difference helpers the tests use to check your gradients."""
    import numpy as np


    def numerical_gradient(f, x, h=1e-6):
        """Central-difference gradient of a scalar function f at x."""
        x = np.array(x, dtype=float)
        grad = np.zeros_like(x)
        for index in np.ndindex(x.shape):
            step = np.zeros_like(x)
            step[index] = h
            grad[index] = (f(x + step) - f(x - step)) / (2 * h)
        return grad


    def numerical_jacobian(f, x, h=1e-6):
        """Central-difference Jacobian: entry [i, j] is d f_i / d x_j."""
        x = np.array(x, dtype=float)
        out = np.asarray(f(x), dtype=float)
        jac = np.zeros(out.shape + x.shape)
        for index in np.ndindex(x.shape):
            step = np.zeros_like(x)
            step[index] = h
            jac[(...,) + index] = (np.asarray(f(x + step)) - np.asarray(f(x - step))) / (2 * h)
        return jac
  `,
};
