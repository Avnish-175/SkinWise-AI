# Phase 11B: ACNE04 Dataset Validation & Manifest Generation

> **Validation Complete** — ACNE04 is validated and split into `ml/artifacts/custom_cnn/splits/` for non-commercial R&D training.

---

## 1. Dataset Statistics & Verified Label Mapping

- **Manifest:** `ml/datasets/acne04/processed/manifest.csv`
- **Total Records:** **1,457** (`valid: 1,457`, `invalid: 0`)
- **Duplicate Hashes (SHA-256):** **38** exact-byte duplicates detected (retained without artificial deduplication; documented as a known limitation).
- **Verified Label Mapping (Hayashi Grading Criterion):**
  - `0`: Clear / Mild (513 images, 35.2%)
  - `1`: Mild / Moderate (633 images, 43.4%)
  - `2`: Severe (182 images, 12.5%)
  - `3`: Very Severe (129 images, 8.9%)
- **Class Imbalance:** Grades 2 and 3 are underrepresented (~21.4% combined). Existing inverse-frequency class weighting in `ml/training/train.py` and `train_mobilenet.py` (`use_class_weights=True`) is appropriate.

---

## 2. Splits & Data Leakage Check

Saved under `ml/artifacts/custom_cnn/splits/` (`seed=42`):
- **Train (`train.csv`):** 1,019 images (70%)
- **Validation (`val.csv`):** 219 images (15%)
- **Test (`test.csv`):** 219 images (15%)
- **Subject-Level Grouping:** `subject_independent: false`. ACNE04 does not provide reliable `subject_id`s, so `StratifiedShuffleSplit` was used. Combined with the 38 exact-hash duplicates, this benchmark **cannot** be treated as strictly subject-independent.

---

## 3. Training Readiness

- **Manifest & Split Compatibility:** Verified with `validate_manifest()` and `create_splits()`.
- **Model & Hardware Readiness:** `MobileNetV3-Small` (`num_classes=4`, `pretrained=True`) and `CustomAcneCNN` both support `batch_size=8`, `num_workers=2`, and CUDA AMP on the RTX 2050 (4 GB VRAM).
- **Known Biases:** ACNE04 is skewed toward East Asian skin tones and is **research-only / non-commercial**.


---

## 4. Phase 11B.1: Duplicate Leakage Audit & Deduplication

- **Original Image Count:** 1,457
- **Unique SHA-256 Hashes:** 1,419
- **Duplicate Groups:** 38
- **Conflicting Label Groups:** **8** (excluded from `manifest_deduplicated.csv` and flagged for manual review)
- **Cross-Split Duplicates Before Deduplication:** 22
- **Cross-Split Duplicates After Deduplication:** **0**
- **Deduplicated Manifest:** `ml/datasets/acne04/processed/manifest_deduplicated.csv` (**1,411** images)
- **Class Distribution After Deduplication:**
  - `0`: 499
  - `1`: 608
  - `2`: 176
  - `3`: 128
- **Regenerated Splits (`ml/artifacts/custom_cnn/splits/`, `seed=42`):**
  - `train.csv`: **987** (70%)
  - `val.csv`: **212** (15%)
  - `test.csv`: **212** (15%)
