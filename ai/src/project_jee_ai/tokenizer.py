"""Deterministic character tokenizer for tiny from-scratch experiments."""
from __future__ import annotations


class CharacterTokenizer:
    """Map Unicode characters to stable integer IDs.

    Vocabulary is built only from the supplied training text. Unknown characters
    are rejected instead of silently mapped to a potentially misleading token.
    """

    def __init__(self, vocabulary: tuple[str, ...]) -> None:
        if not vocabulary:
            raise ValueError("vocabulary cannot be empty")
        if len(set(vocabulary)) != len(vocabulary):
            raise ValueError("vocabulary characters must be unique")
        self.vocabulary = tuple(vocabulary)
        self.char_to_id = {char: index for index, char in enumerate(self.vocabulary)}

    @classmethod
    def from_text(cls, text: str, max_vocabulary: int = 512) -> "CharacterTokenizer":
        if not text:
            raise ValueError("cannot build vocabulary from empty text")
        if max_vocabulary < 1:
            raise ValueError("max_vocabulary must be positive")
        chars = tuple(sorted(set(text)))
        if len(chars) > max_vocabulary:
            raise ValueError(
                f"vocabulary size {len(chars)} exceeds limit {max_vocabulary}"
            )
        return cls(chars)

    def encode(self, text: str) -> list[int]:
        unknown = sorted(set(text).difference(self.char_to_id))
        if unknown:
            raise ValueError(f"text contains characters outside vocabulary: {unknown!r}")
        return [self.char_to_id[char] for char in text]

    def decode(self, token_ids: list[int]) -> str:
        output: list[str] = []
        for token_id in token_ids:
            if not isinstance(token_id, int) or token_id < 0 or token_id >= len(self.vocabulary):
                raise ValueError(f"invalid token ID: {token_id!r}")
            output.append(self.vocabulary[token_id])
        return "".join(output)
