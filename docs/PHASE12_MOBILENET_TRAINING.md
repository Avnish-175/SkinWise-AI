# Phase 12: MobileNetV3-Small GPU Training & Evaluation

> **R&D Experimental Run** — Trained on deduplicated ACNE04 (`1,411` images) using `MobileNetV3-Small` on CUDA. ACNE04 is **research-only / non-commercial** and skewed toward East Asian skin tones; do not claim clinical accuracy or Indian-population generalization.

---

## 1. Hardware & Training Configuration

- **Device:** CUDA (NVIDIA RTX 2050, 4 GB VRAM), AMP enabled, `batch_size=8`, `num_workers=2`
- **Dataset:** `ml/datasets/acne04/processed/manifest_deduplicated.csv`
- **Splits (`seed=42`):** `train.csv` (987) / `val.csv` (212) / `test.csv` (212)
- **Model:** `MobileNetV3-Small` (`1,521,956` parameters, `5.934 MB` checkpoint)
- **Schedule:** Stage A (5 epochs, frozen backbone, `lr=1e-3`) → Stage B (10 epochs, last 3 feature blocks unfrozen from best Stage A checkpoint, `backbone_lr=1e-4`, `classifier_lr=1e-3`)
- **Duration:** `24m 9s`

---

## 2. Training & Best Checkpoint

- **Stage A Best Validation Macro-F1:** `0.5803` (Epoch 4, `val_loss=0.8713`)
- **Stage B Best Validation Macro-F1:** `0.7097` (Epoch 5, `val_loss=0.7043`)
- **Selected Checkpoint:** `ml/artifacts/mobilenet_v3_small/best_model.pt`

---

## 3. Held-Out Test Results (`test.csv`, 212 images)

- **Accuracy:** `0.7453`
- **Macro Precision:** `0.7392`
- **Macro Recall:** `0.7342`
- **Macro F1:** `0.7351`
- **Avg Inference Latency (CUDA, warmed-up):** `8.511 ms/image` *(hardware-dependent)*

| Grade | Precision | Recall | F1 | Support |
| :--- | :--- | :--- | :--- | :--- |
| Grade 0 | 0.7887 | 0.7467 | 0.7671 | 75 |
| Grade 1 | 0.7447 | 0.7609 | 0.7527 | 92 |
| Grade 2 | 0.6000 | 0.6923 | 0.6429 | 26 |
| Grade 3 | 0.8235 | 0.7368 | 0.7778 | 19 |

**Confusion Matrix (rows=true, cols=pred):**
`[[56, 18, 1, 0], [15, 70, 6, 1], [0, 6, 18, 2], [0, 0, 5, 14]]`
