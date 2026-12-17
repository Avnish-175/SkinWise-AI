# Dataset & Licensing

## ACNE04 Dataset

- **Usage:** Used for training and evaluating the 4-grade experimental acne severity classifier (`1,411` deduplicated images).
- **License:** **Academic / non-commercial research only.** Must not be used for commercial deployment without obtaining appropriate rights.
- **Demographic Limitation:** ACNE04 is skewed toward East Asian skin tones. The model has **not** been validated across Indian skin tones or diverse clinical populations.

## Repository Handling

- Raw datasets, extracted images, and trained `.pt` checkpoints are excluded from Git via `.gitignore` to respect dataset licensing and keep the repository lightweight.
