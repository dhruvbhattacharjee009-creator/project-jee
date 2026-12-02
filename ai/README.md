# PROJECT JEE AI — From-Scratch Track

This directory contains the independent, zero-budget AI research track for PROJECT JEE.

## Ground rules

- The core model is implemented by this project; no pretrained language model is loaded.
- NumPy supplies array operations only; model layers, forward passes, and backward passes are project code.
- Training data must be original, openly licensed, or otherwise permitted for this use.
- Official JEE paper links and verified metadata may be indexed, but copyrighted question text must not be copied into a training corpus without permission.
- A model-generated answer is not a verified PYQ solution. Verified facts must be linked to reviewed sources.
- We will report model size, training data, evaluation results, and limitations honestly.

## Milestones

| Milestone | Deliverable | Status |
|---|---|---|
| 0.1 | Character-level bigram neural language model using NumPy | Implemented in this branch |
| 0.2 | Character tokenizer, bounded corpus loader, train/validation split | Implemented in this branch |
| 0.3 | Vectorised neural primitives, explicit backpropagation, gradient checks | Implemented in this branch |
| 0.4 | Decoder-only Transformer implemented from first principles | Next |
| 0.5 | Licensed JEE learning corpus and provenance checks | Planned |
| 0.6 | Reproducible training and evaluation suite | Planned |
| 0.7 | Tutor workflows and safe website integration | Planned |

## Run the first model

Requires Python 3.10+ and NumPy.

```bash
python -m pip install -r ai/requirements.txt
python ai/examples/train_demo.py
```

Run tests:

```bash
python -m unittest discover -s ai/tests -v
```

The first model predicts the next **character** from the previous character. It is intentionally tiny and is a learning baseline, not a capable JEE tutor.

The neural engine in `src/project_jee_ai/engine.py` currently provides stable softmax, categorical cross-entropy with logits gradients, ReLU, trainable linear and embedding layers, and a finite-difference gradient checker for tiny test tensors. Backpropagation is explicit and vectorised; this is not a general-purpose automatic differentiation framework.

The tokenizer and bounded dataset pipeline are available in `src/project_jee_ai/tokenizer.py` and `src/project_jee_ai/dataset.py`. See `MOBILE-TRAINING.md` for conservative 4 GB Android experiment limits. The configured limits are starting caps, not a guarantee of phone performance.

## Zero-budget compute policy

Start with CPU-friendly experiments and short training runs. Free hosted accelerators may be used when available, but availability, quotas, and session duration are not guaranteed. No paid API or paid compute is required by this code.

## Current model

See `src/project_jee_ai/bigram.py`. It implements a trainable character-level bigram model with NumPy, stable softmax cross-entropy, and stochastic gradient descent.
