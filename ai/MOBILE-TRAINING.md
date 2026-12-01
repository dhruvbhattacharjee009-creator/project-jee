# Android 4 GB training strategy

## Target

The primary development device is an Android phone with 4 GB RAM. Treat it as a CPU-only development and small-experiment machine. Do not plan on training a large language model on this device.

## Toolchain

- Termux with Python.
- NumPy for the current model and future vectorized operations.
- GitHub for source control and CI.
- Keep experiments runnable from the command line.

Install packages in Termux using its package manager where available. The exact install command can vary by Termux distribution and repository state; avoid mixing packages from unrelated Python installations.

## Memory policy

- Start with a corpus cap of 100,000 characters.
- Keep vocabulary at or below 256 for the first Transformer experiments.
- Start with context length 64, batch size 8, embedding dimension 32, one layer, and two attention heads.
- Use float32 initially for predictable numerical behavior.
- Save checkpoints periodically.
- Read corpus files incrementally and never load a full large corpus by default.
- Record elapsed time, peak memory when measurable, training loss, and validation loss.

The values are conservative experiment caps, not a promise that every Android device will fit or train at a useful speed. Profile before increasing them.

## Training-data rules

Only use original material, open-licensed resources whose terms permit model training, or material for which permission has been obtained. Store source URL, author/publisher, license, retrieval date, and permitted uses with every dataset item. Keep copyrighted JEE paper text out of the training corpus unless permission allows it.

## Development sequence

1. Character tokenizer and bounded corpus loader.
2. Numerical gradient checks.
3. Small vectorized neural network layers.
4. Tiny decoder-only Transformer.
5. Small licensed corpus and train/validation evaluation.
6. JEE-specific evaluation set written from original questions and solutions.

The model must be described as experimental until it passes subject-specific accuracy and reliability evaluations.
