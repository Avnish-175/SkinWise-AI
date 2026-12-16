# Phase 11A: Multi-Dataset Acquisition & Preparation

> **Status:** Directory structure created; automated download **blocked** in this offline/sandboxed environment (`raw.githubusercontent.com` could not be resolved). Manual download is required.

---

## 1. Directory Structure Created

- `ml/datasets/acne04/{raw,images,annotations,metadata,processed}`
- `ml/datasets/scin/{raw,images,annotations,metadata,processed}`

---

## 2. Acquisition Status & Manual Steps

### A. ACNE04
- **Official Source:** `https://github.com/xpwu95/LDL`
- **Download Status:** Not downloaded (network unavailable in sandbox; official archives are hosted via Google Drive / Baidu links in the repository).
- **License:** **Academic and non-commercial research use only.** Commercial deployment is not permitted without author permission.
- **Compatibility:** 1,457 facial images with 4-grade Hayashi acne severity labels (`0–3`). Compatible with `ml/datasets/manifest.py` and `ml/datasets/split.py` (70/15/15, `seed=42`).

### B. Google SCIN
- **Official Source:** `https://github.com/google-research-datasets/scin` (and `https://github.com/stanfordmimi/SCIN`)
- **Download Status:** Not downloaded (network unavailable in sandbox).
- **License:** **SCIN Data Use Public License** (requires review before any commercial use).
- **Compatibility:** Crowdsourced general dermatology conditions across diverse body areas with Fitzpatrick and Monk Skin Tone metadata. **Not** directly compatible with 4-grade facial acne severity; keep separate from ACNE04 training and test splits.

---

## 3. GPU Readiness (RTX 2050, 4 GB VRAM, 8 GB RAM)

Verified in `ml/training/train.py` and `ml/training/train_mobilenet.py`:
- Automatic CUDA detection with CPU fallback.
- `batch_size=8`, `num_workers=2`, on-demand image loading (never loads full dataset into GPU memory).
- Mixed precision (`torch.amp.autocast` + `GradScaler`) enabled on CUDA.
