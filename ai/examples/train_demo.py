"""Train the scratch-built character model on a tiny original demo corpus."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from project_jee_ai import CharacterBigramLM  # noqa: E402


# Original demonstration text only. This is not a JEE training dataset.
DEMO_TEXT = (
    "Physics studies motion, energy, and matter. "
    "Chemistry studies atoms, molecules, and reactions. "
    "Mathematics uses patterns, logic, and precise reasoning. "
) * 30


def main() -> None:
    model = CharacterBigramLM(learning_rate=0.8, seed=11)
    result = model.fit(DEMO_TEXT, epochs=500)
    print("PROJECT JEE scratch model — character bigram baseline")
    print(f"Vocabulary size: {len(model.vocabulary)}")
    print(f"Training steps: {result.steps}")
    print(f"Initial loss: {result.initial_loss:.4f}")
    print(f"Final loss:   {result.final_loss:.4f}")
    print("\nSample (experimental, not factual output):")
    print(model.sample(start="P", length=220))


if __name__ == "__main__":
    main()
