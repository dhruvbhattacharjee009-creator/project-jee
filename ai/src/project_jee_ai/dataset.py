"""Small, bounded text-corpus utilities for mobile CPU experiments."""
from __future__ import annotations

from pathlib import Path
from collections.abc import Iterable


def load_text_files(paths: Iterable[str | Path], max_chars: int = 100_000) -> str:
    """Read UTF-8 text files up to a strict total character budget.

    Files are consumed in order and never read wholly into memory. The returned
    corpus is capped to max_chars; callers should keep the cap conservative on
    low-memory devices.
    """
    if max_chars < 2:
        raise ValueError("max_chars must be at least 2")

    chunks: list[str] = []
    remaining = max_chars
    for raw_path in paths:
        if remaining <= 0:
            break
        path = Path(raw_path)
        with path.open("r", encoding="utf-8") as handle:
            while remaining > 0:
                chunk = handle.read(min(4096, remaining))
                if not chunk:
                    break
                chunks.append(chunk)
                remaining -= len(chunk)
    corpus = "".join(chunks)
    if len(corpus) < 2:
        raise ValueError("corpus must contain at least two characters")
    return corpus


def train_validation_split(text: str, validation_fraction: float = 0.1) -> tuple[str, str]:
    """Split chronologically/contiguously so adjacent characters don't cross sets."""
    if not 0.05 <= validation_fraction <= 0.4:
        raise ValueError("validation_fraction must be between 0.05 and 0.4")
    if len(text) < 20:
        raise ValueError("text must contain at least 20 characters")
    split_at = int(len(text) * (1.0 - validation_fraction))
    if split_at < 2 or len(text) - split_at < 2:
        raise ValueError("train and validation sets must each contain at least 2 characters")
    return text[:split_at], text[split_at:]
