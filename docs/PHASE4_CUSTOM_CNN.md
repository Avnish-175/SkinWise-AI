# Phase 4: Custom PyTorch CNN & Training Pipeline

> **R&D Training Foundation** — Implements a lightweight custom PyTorch CNN (`CustomAcneCNN`) for 4-class acne severity grading (grades 0–3). Not integrated into the live API and not a medically validated system.

---

## 1. Custom CNN Architecture (`ml/models/custom_cnn.py`)

`CustomAcneCNN` takes `(B, 3, 224, 224)` RGB tensors and outputs `(B, 4)` raw logits:

1. **4 Convolutional Blocks (`features`):**
   - `3 -> 32 -> 64 -> 128 -> 256` channels, each using `Conv2d(3x3, padding=1)` → `BatchNorm2d` → `ReLU` → `MaxPool2d(2x2)`.
   - Spatial dimensions downsample `224 -> 112 -> 56 -> 28 -> 14`.
2. **Adaptive Pooling (`pool`):**
   - `nn.AdaptiveAvgPool2d((1, 1))` collapses `(B, 256, 14, 14)` to `(B, 256, 1, 1)`, decoupling the classifier from fixed spatial dimensions.
3. **Classifier Head (`classifier`):**
   - `Dropout(0.3)` → `Linear(256, 128)` → `ReLU` → `Dropout(0.3)` → `Linear(128, 4)`.

---

## 2. Dataset Manifest & Preprocessing (`ml/datasets/`)

- **CSV Manifest Format:** Requires `image_path` and `label` (`0`, `1`, `2`, `3`), plus optional `subject_id`.
- **Validation (`manifest.py`):** Checks file existence, integer labels in `0–3`, and image readability via `PIL.Image.verify()`. Invalid records are never silently discarded; all are logged in `dataset_validation_report.json`.
- **Preprocessing (`dataset.py`):**
  - *Train:* Resize to `224x224`, `RandomHorizontalFlip`, `RandomRotation(10)`, `ColorJitter(brightness=0.1, contrast=0.1)`, `ToTensor`, ImageNet normalization.
  - *Val/Test:* Deterministic `Resize(224, 224)` → `ToTensor` → ImageNet normalization.

---

## 3. Split Strategy & Leakage Prevention (`ml/datasets/split.py`)

- **70% Train / 15% Validation / 15% Test** with fixed seed `42`.
- **Subject-Level Grouping:** Uses `GroupShuffleSplit` on `subject_id` when available so no person appears across splits.
- **Missing `subject_id` Safeguard:** Falls back to `StratifiedShuffleSplit`, emits a warning, and marks `subject_independent: false` in `split_summary.json`.

---

## 4. Training & Evaluation (`ml/training/`, `ml/evaluation/`)

- **Training (`train.py`):** Automatic CUDA/CPU detection, `AdamW` (`lr=0.001`, `weight_decay=1e-4`), `CrossEntropyLoss` with optional inverse-frequency class weights, `batch_size=8`, `epochs=15`, early stopping on `val_macro_f1` (or `val_loss`), mixed precision (`torch.amp`) on CUDA, and best-checkpoint saving (`best_model.pt`).
- **Evaluation (`evaluate.py`):** Evaluates the held-out `test.csv` only after model selection, saving `evaluation_metrics.json` (accuracy, macro/per-class precision, recall, F1, confusion matrix, classification report) and `confusion_matrix.png`.

---

## 5. Hardware & Licensing Limitations

- **Hardware:** Designed for an NVIDIA RTX 2050 (4 GB VRAM) and 8 GB RAM (`batch_size=8`, `num_workers=2`, AMP on CUDA, on-demand image loading).
- **Licensing:** ACNE04 is **research-only / non-commercial** and skewed toward East Asian skin tones. Do not claim clinical accuracy or generalization to Indian skin tones.

---

## 6. Reproducing an Experiment

Once a permitted dataset and CSV manifest are available locally:

```bash
python -m ml.training.train --manifest path/to/manifest.csv
python -m ml.evaluation.evaluate --checkpoint ml/artifacts/custom_cnn/best_model.pt --test-manifest ml/artifacts/custom_cnn/splits/test.csv
```
