# Phase 5: MobileNetV3-Small Transfer Learning & Benchmarking

> **R&D Transfer Learning & Comparison** — Implements `MobileNetV3-Small` with two-stage transfer learning and a fair held-out benchmark against `CustomAcneCNN`. Not integrated into FastAPI and not a medical diagnostic system.

---

## 1. MobileNetV3-Small Architecture (`ml/models/mobilenet.py`)

- Uses `torchvision.models.mobilenet_v3_small` with `MobileNet_V3_Small_Weights.DEFAULT` (`IMAGENET1K_V1`).
- Replaces the final linear layer (`model.classifier[-1]`) with a 4-class `nn.Linear(in_features, 4)` head for acne severity grades 0–3.
- **Explicit Offline Behavior:** If `pretrained=True` and weights cannot be downloaded/loaded, a clear `RuntimeError` is raised rather than silently falling back to random initialization. Pass `--no-pretrained` for offline random initialization.

---

## 2. Two-Stage Transfer Learning (`ml/training/train_mobilenet.py`)

1. **Stage A — Feature Extraction:**
   - Freezes `model.features` and trains only `model.classifier` (`lr=1e-3`, default 5 epochs).
2. **Stage B — Fine-Tuning:**
   - Unfreezes the final `N` blocks of `model.features` (default `3`, configurable) while keeping early blocks frozen.
   - Uses separate `AdamW` parameter groups: `backbone_lr=1e-4` and `classifier_lr=1e-3` (default 10 epochs).

Reuses Phase 4's deterministic splits (`ml/artifacts/custom_cnn/splits/`), `AcneSeverityDataset`, `CrossEntropyLoss` with optional class weights, AMP on CUDA, and early stopping.

---

## 3. Benchmarking (`ml/evaluation/benchmark.py`)

- Evaluates `CustomAcneCNN` and `MobileNetV3-Small` on the **exact same** held-out `test.csv`.
- Validates that both checkpoints share the same split seed and `splits_dir` before running.
- Warms up each model before measuring average inference time per image (reported as hardware-dependent).
- Saves:
  - `ml/artifacts/benchmark/model_comparison.json`
  - `ml/artifacts/benchmark/model_comparison.png`

---

## 4. Hardware, Licensing & Fairness Limitations

- **Hardware:** Configured for an NVIDIA RTX 2050 (4 GB VRAM) and 8 GB RAM (`batch_size=8`, `num_workers=2`).
- **Licensing & Fairness:** ACNE04 is **research-only / non-commercial** and skewed toward East Asian skin tones. Do not claim clinical accuracy or generalization to Indian skin tones without diverse, permitted evaluation data.

---

## 5. Manual Training & Benchmark Commands

```bash
# 1. Train MobileNetV3-Small (reusing CustomAcneCNN splits)
python -m ml.training.train_mobilenet --manifest path/to/manifest.csv

# 2. Benchmark CustomAcneCNN vs MobileNetV3-Small on held-out test.csv
python -m ml.evaluation.benchmark
```
