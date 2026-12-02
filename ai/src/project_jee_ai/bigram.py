"""A small character-level neural language model built with NumPy only.

This is a transparent educational baseline, not a production JEE tutor.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Iterable

import numpy as np


@dataclass(frozen=True)
class TrainingResult:
    initial_loss: float
    final_loss: float
    losses: tuple[float, ...]
    steps: int


class CharacterBigramLM:
    """Learn P(next_character | current_character) with a trainable matrix."""

    def __init__(self, learning_rate: float = 0.5, seed: int = 7) -> None:
        if learning_rate <= 0:
            raise ValueError("learning_rate must be positive")
        self.learning_rate = float(learning_rate)
        self.seed = int(seed)
        self.rng = np.random.default_rng(self.seed)
        self.vocabulary: tuple[str, ...] = ()
        self.char_to_id: dict[str, int] = {}
        self.weights: np.ndarray | None = None
        self.bias: np.ndarray | None = None

    @property
    def is_fitted(self) -> bool:
        return self.weights is not None and self.bias is not None

    def _encode_training_text(self, text: str) -> tuple[np.ndarray, np.ndarray]:
        if len(text) < 2:
            raise ValueError("training text must contain at least two characters")
        self.vocabulary = tuple(sorted(set(text)))
        if len(self.vocabulary) < 2:
            raise ValueError("training text must contain at least two unique characters")
        self.char_to_id = {char: index for index, char in enumerate(self.vocabulary)}
        ids = np.fromiter((self.char_to_id[c] for c in text), dtype=np.int64)
        return ids[:-1], ids[1:]

    @staticmethod
    def _softmax(logits: np.ndarray) -> np.ndarray:
        shifted = logits - np.max(logits, axis=1, keepdims=True)
        exp_values = np.exp(shifted)
        return exp_values / np.sum(exp_values, axis=1, keepdims=True)

    def _loss_and_probabilities(
        self, inputs: np.ndarray, targets: np.ndarray
    ) -> tuple[float, np.ndarray]:
        assert self.weights is not None and self.bias is not None
        probabilities = self._softmax(self.weights[inputs] + self.bias)
        chosen = probabilities[np.arange(targets.size), targets]
        loss = -float(np.mean(np.log(np.clip(chosen, 1e-12, 1.0))))
        return loss, probabilities

    def fit(self, text: str, epochs: int = 300) -> TrainingResult:
        """Train on adjacent character pairs using full-batch gradient descent."""
        if epochs < 1:
            raise ValueError("epochs must be at least 1")
        inputs, targets = self._encode_training_text(text)
        vocab_size = len(self.vocabulary)
        self.weights = self.rng.normal(0.0, 0.01, size=(vocab_size, vocab_size))
        self.bias = np.zeros(vocab_size, dtype=np.float64)

        initial_loss, _ = self._loss_and_probabilities(inputs, targets)
        checkpoints: list[float] = [initial_loss]
        sample_count = targets.size

        for epoch in range(epochs):
            loss, probabilities = self._loss_and_probabilities(inputs, targets)
            probabilities[np.arange(sample_count), targets] -= 1.0
            probabilities /= sample_count

            grad_weights = np.zeros_like(self.weights)
            np.add.at(grad_weights, inputs, probabilities)
            grad_bias = np.sum(probabilities, axis=0)

            self.weights -= self.learning_rate * grad_weights
            self.bias -= self.learning_rate * grad_bias

            if (epoch + 1) % max(1, epochs // 10) == 0 or epoch == epochs - 1:
                current_loss, _ = self._loss_and_probabilities(inputs, targets)
                checkpoints.append(current_loss)

        final_loss, _ = self._loss_and_probabilities(inputs, targets)
        return TrainingResult(
            initial_loss=initial_loss,
            final_loss=final_loss,
            losses=tuple(checkpoints),
            steps=epochs,
        )

    def sample(self, start: str = "", length: int = 120) -> str:
        """Generate characters by sampling from the learned next-char distribution."""
        if not self.is_fitted:
            raise RuntimeError("fit the model before sampling")
        if length < 0:
            raise ValueError("length cannot be negative")
        assert self.weights is not None and self.bias is not None

        if not self.vocabulary:
            return ""
        current = self.char_to_id.get(start[-1], 0) if start else 0
        output = list(start)

        for _ in range(length):
            logits = self.weights[current] + self.bias
            probabilities = self._softmax(logits.reshape(1, -1))[0]
            current = int(self.rng.choice(len(self.vocabulary), p=probabilities))
            output.append(self.vocabulary[current])
        return "".join(output)
