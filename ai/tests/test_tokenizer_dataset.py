import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from project_jee_ai.dataset import load_text_files, train_validation_split  # noqa: E402
from project_jee_ai.tokenizer import CharacterTokenizer  # noqa: E402


class TokenizerTests(unittest.TestCase):
    def test_round_trip_including_unicode(self):
        text = "JEE 2028 — गणित"
        tokenizer = CharacterTokenizer.from_text(text)
        self.assertEqual(tokenizer.decode(tokenizer.encode(text)), text)

    def test_rejects_unknown_character(self):
        tokenizer = CharacterTokenizer.from_text("abc")
        with self.assertRaises(ValueError):
            tokenizer.encode("abcd")

    def test_enforces_vocabulary_limit(self):
        with self.assertRaises(ValueError):
            CharacterTokenizer.from_text("abcdef", max_vocabulary=5)

    def test_rejects_invalid_token_id(self):
        tokenizer = CharacterTokenizer.from_text("abc")
        with self.assertRaises(ValueError):
            tokenizer.decode([99])


class DatasetTests(unittest.TestCase):
    def test_loader_respects_total_character_budget(self):
        with tempfile.TemporaryDirectory() as directory:
            first = Path(directory) / "one.txt"
            second = Path(directory) / "two.txt"
            first.write_text("abcdefgh", encoding="utf-8")
            second.write_text("ijklmnop", encoding="utf-8")
            result = load_text_files([first, second], max_chars=11)
            self.assertEqual(result, "abcdefghijk")
            self.assertEqual(len(result), 11)

    def test_train_validation_split_has_no_overlap(self):
        train, validation = train_validation_split("0123456789" * 10, 0.2)
        self.assertEqual(train + validation, "0123456789" * 10)
        self.assertEqual(len(train), 80)
        self.assertEqual(len(validation), 20)

    def test_rejects_small_budget_and_short_text(self):
        with self.assertRaises(ValueError):
            load_text_files([], max_chars=1)
        with self.assertRaises(ValueError):
            train_validation_split("short")


if __name__ == "__main__":
    unittest.main()
