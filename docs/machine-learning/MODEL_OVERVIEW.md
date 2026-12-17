# Machine Learning Model Overview

SkinWise AI uses PyTorch for experimental visual acne-severity estimation across **4 grades (Group 0 – Group 3)**.

> **Important:** Image-model predictions are **experimental visual estimates only**, not medical diagnoses. Skin type and sensitivity are determined from **questionnaire responses**, not CNN inference.

## Architectures Implemented

1. **Custom CNN (`CustomAcneCNN`):**
   - Lightweight baseline convolutional network implemented in `ml/models/` for initial experimentation.
2. **Transfer Learning (`MobileNetV3-Small`):**
   - Primary production/demo architecture (`1,521,956` parameters, `5.934 MB` checkpoint).
   - Selected for fast CPU/GPU inference and compact footprint.

## Inference Behavior

- The backend automatically looks for `ml/artifacts/mobilenet_v3_small/best_model.pt` (or `SKINWISE_ACNE_MODEL_PATH`).
- If the checkpoint is absent, the API starts normally and returns `analysis_available: false` while questionnaire, routine, and product recommendations remain fully functional.
