# Model Strategy & Training Plan

> **Phase 1 Plan** — Lightweight PyTorch modeling strategy for the supported 4-grade acne severity R&D prototype. No models are implemented or trained in Phase 1.

---

## 1. Target Hardware Constraints
- **Environment:** Windows PC, **8 GB RAM**, **NVIDIA RTX 2050** (4 GB VRAM).
- **Implications:**
  - Keep batch sizes small (e.g., `16` or `32` with gradient accumulation if needed).
  - Use mixed precision (`torch.cuda.amp`) to fit comfortably within 4 GB VRAM.
  - Keep data-loading workers modest (`num_workers=2` on Windows) to avoid exceeding 8 GB system RAM.

---

## 2. Planned Model Comparison

1. **Baseline: Custom CNN (from scratch in PyTorch)**
   - Lightweight 4–5 block convolutional network (Conv2d + BatchNorm + ReLU + MaxPool + GlobalAvgPool + Linear head).
   - Serves as a clean baseline to measure whether transfer learning provides a meaningful gain on small facial datasets.
2. **Transfer Learning: Pretrained `MobileNetV3-Small`**
   - `torchvision.models.mobilenet_v3_small` pretrained on ImageNet, fine-tuned for 4-class acne severity.
   - Chosen for mobile-first efficiency, low parameter count (~2.5M), and fast inference on CPU or RTX 2050.

---

## 3. Input, Preprocessing & Loss

- **Input Image Dimensions:** `224 x 224` RGB (standard for MobileNetV3-Small and lightweight on 4 GB VRAM).
- **Proposed Preprocessing:**
  - Face detection / center-crop to facial region (excluding background clutter).
  - Resize to `224 x 224`, normalize with ImageNet mean/std (`[0.485, 0.456, 0.406]`, `[0.229, 0.224, 0.225]`).
  - Training augmentations: random horizontal flip, mild rotation (±10°), slight brightness/contrast jitter (avoiding aggressive color shifts that distort redness/acne cues).
- **Loss Function:**
  - `CrossEntropyLoss` with class weights (to handle grade imbalance), or Ordinal/Focal Loss if adjacent-grade confusion is high.

---

## 4. Data Splitting & Class Imbalance

- **Subject-Independent Splits:**
  - Train / Validation / Test splits (e.g., 70% / 15% / 15% or ACNE04's 5-fold CV) **must** be strictly subject-independent—no images from the same person may appear in both train and validation/test sets.
- **Class Imbalance Handling:**
  - Compute inverse-frequency class weights for `CrossEntropyLoss` and/or use `WeightedRandomSampler` during training.

---

## 5. Evaluation & Fairness

- **Primary Metrics:**
  - Macro-averaged **F1-score** (primary, due to class imbalance).
  - Per-class Precision, Recall, and Confusion Matrix (to inspect adjacent-grade errors, e.g., Grade 1 vs. Grade 2).
  - Quadratic Weighted Kappa (QWK) to measure ordinal agreement across grades 0–3.
- **Fairness Evaluation:**
  - Evaluate performance stratified by **skin tone** (e.g., Fitzpatrick / Monk Skin Tone groups, using SCIN or future diverse test sets) and **lighting conditions** (normal vs. low-light/uneven lighting).
  - Document any performance gaps before considering any model for user-facing deployment.
