import sys
import unittest
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from project_jee_ai import CharacterBigramLM  # noqa: E402


class CharacterBigramTests(unittest.TestCase):
    def test_training_reduces_loss(self):
        model = CharacterBigramLM(learning_rate=0.8, seed=3)
        result = model.fit("abcabcabcabc " * 20, epochs=250)
        self.assertLess(result.final_loss, result.initial_loss)
        self.assertTrue(model.is_fitted)

    def test_generated_text_uses_known_vocabulary(self):
        model = CharacterBigramLM(seed=4)
        model.fit("math and physics " * 15, epochs=100)
        generated = model.sample(start="m", length=80)
        self.assertEqual(len(generated), 81)
        self.assertTrue(set(generated).issubset(set(model.vocabulary)))

    def test_rejects_invalid_training_data(self):
        with self.assertRaises(ValueError):
            CharacterBigramLM().fit("a", epochs=5)
        with self.assertRaises(ValueError):
            CharacterBigramLM().fit("aaaaaa", epochs=5)

    def test_reproducible_initial_training(self):
        text = "abc cab abc cab " * 10
        first = CharacterBigramLM(seed=19)
        second = CharacterBigramLM(seed=19)
        first.fit(text, epochs=30)
        second.fit(text, epochs=30)
        np.testing.assert_allclose(first.weights, second.weights)
        np.testing.assert_allclose(first.bias, second.bias)


if __name__ == "__main__":
    unittest.main()
