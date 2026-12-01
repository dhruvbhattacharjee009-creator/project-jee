import sys
import unittest
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from project_jee_ai.engine import (  # noqa: E402
    Embedding,
    Linear,
    cross_entropy_with_logits,
    finite_difference_gradient,
    relu,
    relu_backward,
    softmax,
)


class NeuralEngineTests(unittest.TestCase):
    def test_softmax_is_stable_and_rows_sum_to_one(self):
        probabilities = softmax(np.array([[10000.0, 10001.0], [-4.0, -5.0]]))
        self.assertTrue(np.all(np.isfinite(probabilities)))
        np.testing.assert_allclose(probabilities.sum(axis=1), 1.0)

    def test_cross_entropy_gradient_matches_finite_difference(self):
        logits = np.array([[0.2, -0.4, 0.7], [1.0, 0.1, -0.2]], dtype=np.float64)
        targets = np.array([2, 0], dtype=np.int64)
        loss, analytical = cross_entropy_with_logits(logits, targets)
        numerical = finite_difference_gradient(
            logits, lambda: cross_entropy_with_logits(logits, targets)[0]
        )
        self.assertGreater(loss, 0.0)
        np.testing.assert_allclose(analytical, numerical, rtol=1e-5, atol=1e-7)

    def test_linear_backward_matches_finite_difference(self):
        layer = Linear(3, 2, seed=7)
        inputs = np.array([[0.2, -0.3, 0.5], [0.7, 0.1, -0.2]])
        upstream = np.array([[0.4, -0.1], [0.2, 0.3]])
        layer.forward(inputs)
        layer.zero_grad()
        layer.backward(upstream)
        analytical = layer.grad_weights.copy()
        numerical = finite_difference_gradient(
            layer.weights,
            lambda: float(np.sum(layer.forward(inputs) * upstream)),
        )
        np.testing.assert_allclose(analytical, numerical, rtol=1e-5, atol=1e-7)

    def test_linear_supports_leading_batch_dimensions(self):
        layer = Linear(4, 3, seed=2)
        output = layer.forward(np.ones((2, 5, 4)))
        self.assertEqual(output.shape, (2, 5, 3))
        backward = layer.backward(np.ones_like(output))
        self.assertEqual(backward.shape, (2, 5, 4))

    def test_embedding_accumulates_repeated_token_gradients(self):
        layer = Embedding(5, 3, seed=4)
        ids = np.array([[1, 2, 1], [3, 1, 2]], dtype=np.int64)
        output = layer.forward(ids)
        layer.backward(np.ones_like(output))
        np.testing.assert_allclose(layer.grad_weights[1], np.full(3, 3.0))
        np.testing.assert_allclose(layer.grad_weights[2], np.full(3, 2.0))
        np.testing.assert_allclose(layer.grad_weights[3], np.full(3, 1.0))

    def test_relu_backward(self):
        values = np.array([-2.0, 0.0, 3.0])
        np.testing.assert_array_equal(relu(values), [0.0, 0.0, 3.0])
        np.testing.assert_array_equal(
            relu_backward(np.ones(3), values), [0.0, 0.0, 1.0]
        )

    def test_invalid_shapes_and_indices_are_rejected(self):
        with self.assertRaises(ValueError):
            cross_entropy_with_logits(np.ones((2, 3)), np.array([0]))
        with self.assertRaises(ValueError):
            Embedding(4, 2).forward(np.array([4]))
        with self.assertRaises(ValueError):
            Linear(3, 2).forward(np.ones((2, 4)))

    def test_backward_requires_forward(self):
        with self.assertRaises(RuntimeError):
            Linear(2, 2).backward(np.ones((1, 2)))
        with self.assertRaises(RuntimeError):
            Embedding(4, 2).backward(np.ones((1, 2)))


if __name__ == "__main__":
    unittest.main()
