"""Small, vectorised neural-network primitives implemented with NumPy.

NumPy is used only for array storage and arithmetic. No pretrained weights,
autograd framework, or external model is loaded.
"""
from __future__ import annotations

import numpy as np


def softmax(logits: np.ndarray, axis: int = -1) -> np.ndarray:
    """Numerically stable softmax along one axis."""
    values = np.asarray(logits, dtype=np.float64)
    if values.ndim == 0:
        raise ValueError("logits must have at least one dimension")
    if not np.all(np.isfinite(values)):
        raise ValueError("logits must contain only finite values")
    shifted = values - np.max(values, axis=axis, keepdims=True)
    exponentials = np.exp(shifted)
    return exponentials / np.sum(exponentials, axis=axis, keepdims=True)


def cross_entropy_with_logits(
    logits: np.ndarray, targets: np.ndarray
) -> tuple[float, np.ndarray]:
    """Mean categorical cross-entropy and its gradient w.r.t. logits.

    logits must have shape (batch, classes); targets must contain one class
    index per row. The returned gradient has the same shape as logits.
    """
    values = np.asarray(logits, dtype=np.float64)
    labels = np.asarray(targets)
    if values.ndim != 2 or values.shape[0] == 0 or values.shape[1] == 0:
        raise ValueError("logits must be a non-empty 2D batch")
    if labels.shape != (values.shape[0],):
        raise ValueError("targets must have shape (batch,)")
    if not np.issubdtype(labels.dtype, np.integer):
        raise ValueError("targets must contain integer class indices")
    if np.any(labels < 0) or np.any(labels >= values.shape[1]):
        raise ValueError("target class index is out of range")
    probabilities = softmax(values, axis=1)
    rows = np.arange(values.shape[0])
    chosen = np.clip(probabilities[rows, labels], np.finfo(np.float64).tiny, 1.0)
    loss = float(-np.mean(np.log(chosen)))
    gradient = probabilities
    gradient[rows, labels] -= 1.0
    gradient /= values.shape[0]
    return loss, gradient


def relu(values: np.ndarray) -> np.ndarray:
    """Rectified linear unit activation."""
    return np.maximum(np.asarray(values), 0)


def relu_backward(gradient: np.ndarray, inputs: np.ndarray) -> np.ndarray:
    """Gradient of ReLU with respect to its input."""
    grad = np.asarray(gradient)
    source = np.asarray(inputs)
    if grad.shape != source.shape:
        raise ValueError("gradient and inputs must have identical shapes")
    return grad * (source > 0)


class Linear:
    """Trainable affine layer with explicit analytical backpropagation."""

    def __init__(self, in_features: int, out_features: int, seed: int = 0):
        if in_features < 1 or out_features < 1:
            raise ValueError("feature dimensions must be positive")
        rng = np.random.default_rng(seed)
        scale = np.sqrt(2.0 / in_features)
        self.weights = rng.normal(0.0, scale, (in_features, out_features))
        self.bias = np.zeros(out_features, dtype=np.float64)
        self.grad_weights = np.zeros_like(self.weights)
        self.grad_bias = np.zeros_like(self.bias)
        self._last_inputs: np.ndarray | None = None

    def forward(self, inputs: np.ndarray) -> np.ndarray:
        values = np.asarray(inputs, dtype=np.float64)
        if values.ndim < 1 or values.shape[-1] != self.weights.shape[0]:
            raise ValueError("last input dimension must match in_features")
        if not np.all(np.isfinite(values)):
            raise ValueError("inputs must contain only finite values")
        self._last_inputs = values
        return values @ self.weights + self.bias

    def backward(self, gradient: np.ndarray) -> np.ndarray:
        if self._last_inputs is None:
            raise RuntimeError("forward must be called before backward")
        grad = np.asarray(gradient, dtype=np.float64)
        expected = self._last_inputs.shape[:-1] + (self.weights.shape[1],)
        if grad.shape != expected:
            raise ValueError(f"gradient must have shape {expected}")
        flat_inputs = self._last_inputs.reshape(-1, self.weights.shape[0])
        flat_grad = grad.reshape(-1, self.weights.shape[1])
        self.grad_weights += flat_inputs.T @ flat_grad
        self.grad_bias += np.sum(flat_grad, axis=0)
        return grad @ self.weights.T

    def zero_grad(self) -> None:
        self.grad_weights.fill(0.0)
        self.grad_bias.fill(0.0)


class Embedding:
    """Trainable lookup table with repeated-index-safe gradient accumulation."""

    def __init__(self, vocabulary_size: int, embedding_dim: int, seed: int = 0):
        if vocabulary_size < 1 or embedding_dim < 1:
            raise ValueError("embedding dimensions must be positive")
        rng = np.random.default_rng(seed)
        self.weights = rng.normal(
            0.0, 0.02, (vocabulary_size, embedding_dim)
        )
        self.grad_weights = np.zeros_like(self.weights)
        self._last_ids: np.ndarray | None = None

    def forward(self, token_ids: np.ndarray) -> np.ndarray:
        ids = np.asarray(token_ids)
        if not np.issubdtype(ids.dtype, np.integer):
            raise ValueError("token IDs must be integers")
        if np.any(ids < 0) or np.any(ids >= self.weights.shape[0]):
            raise ValueError("token ID is out of range")
        self._last_ids = ids
        return self.weights[ids]

    def backward(self, gradient: np.ndarray) -> None:
        if self._last_ids is None:
            raise RuntimeError("forward must be called before backward")
        grad = np.asarray(gradient, dtype=np.float64)
        expected = self._last_ids.shape + (self.weights.shape[1],)
        if grad.shape != expected:
            raise ValueError(f"gradient must have shape {expected}")
        np.add.at(self.grad_weights, self._last_ids.reshape(-1), grad.reshape(-1, self.weights.shape[1]))

    def zero_grad(self) -> None:
        self.grad_weights.fill(0.0)


def finite_difference_gradient(
    parameter: np.ndarray,
    loss_function,
    epsilon: float = 1e-5,
) -> np.ndarray:
    """Slow numerical gradient for tiny test tensors only."""
    if epsilon <= 0:
        raise ValueError("epsilon must be positive")
    values = np.asarray(parameter)
    if not np.issubdtype(values.dtype, np.floating):
        raise ValueError("parameter must use a floating-point dtype")
    result = np.zeros_like(values, dtype=np.float64)
    for index in np.ndindex(values.shape):
        original = float(values[index])
        values[index] = original + epsilon
        upper = float(loss_function())
        values[index] = original - epsilon
        lower = float(loss_function())
        values[index] = original
        result[index] = (upper - lower) / (2.0 * epsilon)
    return result
