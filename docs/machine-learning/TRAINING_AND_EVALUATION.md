# Training & Evaluation Results

## Training Configuration (`MobileNetV3-Small`)

- **Device:** CUDA (NVIDIA RTX 2050, 4 GB VRAM), AMP enabled, `batch_size=8`, `num_workers=2`
- **Dataset:** `ml/datasets/acne04/processed/manifest_deduplicated.csv` (`1,411` images)
- **Splits (`seed=42`):** `train.csv` (987) / `val.csv` (212) / `test.csv` (212)
- **Two-Stage Schedule:**
  - **Stage A:** 5 epochs, frozen backbone, `lr=1e-3` (Best Val Macro-F1: `0.5803`)
  - **Stage B:** 10 epochs, last 3 feature blocks unfrozen (`backbone_lr=1e-4`, `classifier_lr=1e-3`) (Best Val Macro-F1: `0.7097`)
- **Duration:** `24m 9s`

## Held-Out Test Results (`test.csv`, 212 images)

- **Accuracy:** `0.7453` (`74.53%`)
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

**Confusion Matrix (rows = true, cols = predicted):**
`[[56, 18, 1, 0], [15, 70, 6, 1], [0, 6, 18, 2], [0, 0, 5, 14]]`
