# Dataset Research & Feasibility Audit

> **Phase 1 Audit** — Conducted prior to downloading any dataset or training any model. All findings below are based on official dataset repositories, publications, and data-use agreements.

---

## 1. Candidate Dataset Comparison

| Criterion | ACNE04 | Google SCIN | Stanford DDI |
| :--- | :--- | :--- | :--- |
| **Official Source** | [xpwu95/LDL](https://github.com/xpwu95/LDL) (ICCV 2019) | [google-research-datasets/scin](https://github.com/google-research-datasets/scin) | [Stanford AIMI — DDI](https://ddi-dataset.github.io/) / Redivis |
| **Images / Cases** | 1,457 facial images | ~10,408 images from ~5,033 volunteer cases | 656 images from 570 patients |
| **Image Format & Size** | JPEG (tar archives via Google Drive/Baidu; ~hundreds of MB) | JPEG/PNG + CSV metadata (cloud-hosted / HF) | PNG images + CSV metadata |
| **Labels / Annotations** | 4-grade Hayashi acne severity (0–3); >18,000 lesion bounding boxes (Pascal VOC) | Dermatologist-verified skin condition labels, patient-reported symptoms, sFST, eFST, eMST | Biopsy-proven benign vs. malignant, specific disease diagnoses, FST (I–VI), anatomical site |
| **Body Areas** | Facial images only | Diverse body areas (crowdsourced; not restricted to face) | Diverse body areas (head, neck, trunk, extremities) |
| **Skin-Tone Representation** | Heavily skewed toward East Asian (Chinese) facial skin | Designed for diversity: includes sFST (1–6), eFST, and Monk Skin Tone (eMST) | Balanced across FST I–II (208), FST III–IV (241), FST V–VI (207) |
| **License** | Academic & non-commercial research only | SCIN Data Use Public License | Stanford University Dataset Research Use Agreement (non-commercial) |
| **Commercial Use** | **No** (requires author permission) | **Restricted / Needs Legal Review** (open-access for research/equitable tools; review SCIN Data Use Public License terms before any commercial deployment) | **No** (non-commercial research only) |
| **Suitability for SkinWise AI** | **High for R&D acne grading** (4-grade facial acne); **No-Go for commercial** without license | **Moderate** (good for skin-tone fairness & general condition context, but not facial-selfie skincare) | **Low** (biopsy-proven lesion malignancy, not cosmetic skincare) |
| **Decision** | **NEEDS REVIEW** (GO for non-commercial R&D/prototyping; NO-GO for commercial launch) | **NEEDS REVIEW** (GO for fairness/auxiliary evaluation; NO-GO as primary facial skincare training set) | **NO-GO** (Out of scope: medical malignancy diagnosis, non-facial) |

---

## 2. Detailed Dataset Assessments

### A. ACNE04
- **Official Source:** [https://github.com/xpwu95/LDL](https://github.com/xpwu95/LDL) (accompanying *Joint Acne Image Grading and Counting via Label Distribution Learning*, ICCV 2019).
- **Scale & Format:** 1,457 facial acne photographs distributed as tar archives (classification + Pascal VOC bounding-box annotations, with 5-fold cross-validation splits).
- **Labels:**
  - Global acne severity: 4 grades (`0` Clear/Mild, `1` Mild/Moderate, `2` Severe, `3` Very Severe) based on the Hayashi grading criterion.
  - Lesion-level bounding boxes (>18,000 annotations for papules, pustules, blackheads, nodules).
- **Body Area & Skin Tone:** Facial images only, sourced from clinical settings primarily featuring East Asian (Chinese) patients.
- **License & Commercial Use:** Released strictly for **academic and research use only**. Commercial use is **not permitted** without explicit permission from the original authors.
- **Suitability & Risks:**
  - *Pros:* Directly supports 4-grade facial acne severity classification.
  - *Cons:* Severe demographic/skin-tone skew (underrepresents darker Fitzpatrick types common in India); non-commercial license blocks direct commercial productization.
- **Decision:** **NEEDS REVIEW** — Suitable as a **non-commercial R&D benchmark** for 4-grade acne severity prototyping, but cannot be used in a commercial product without licensing clearance or replacing it with commercially licensed/consented data.

### B. Google SCIN (Skin Condition Image Network)
- **Official Source:** [https://github.com/google-research-datasets/scin](https://github.com/google-research-datasets/scin)
- **Scale & Format:** ~10,408 images across ~5,033 volunteer contributions (typically multiple angles per case), with tabular CSV metadata.
- **Labels:** Dermatologist-verified skin condition labels, self-reported symptoms, self-reported Fitzpatrick Skin Type (sFST 1–6), dermatologist-estimated FST (eFST), and Monk Skin Tone (eMST).
- **Body Area & Skin Tone:** Crowdsourced across **all body areas** (not facial-selfie specific). Explicitly designed for skin-tone diversity.
- **License & Commercial Use:** Distributed under the **SCIN Data Use Public License** (repository code under Apache 2.0). Intended for health education, scientific research, and equitable AI development; commercial deployment requires formal legal review of the SCIN Data Use Public License.
- **Suitability & Risks:**
  - *Pros:* Strong skin-tone metadata (FST + Monk Skin Tone) and real-world lighting/camera variability.
  - *Cons:* Focuses on clinical dermatological conditions across arbitrary body parts rather than facial cosmetic skincare characteristics (e.g., uneven texture, cosmetic redness).
- **Decision:** **NEEDS REVIEW** — Useful for **fairness benchmarking** and studying real-world mobile image quality/lighting, but **not suitable** as the primary training dataset for facial skincare characteristics.

### C. Stanford DDI (Diverse Dermatology Images)
- **Official Source:** [https://ddi-dataset.github.io/](https://ddi-dataset.github.io/) (hosted via Stanford AIMI / Redivis).
- **Scale & Format:** 656 PNG images from 570 unique patients, with CSV clinical metadata.
- **Labels:** Biopsy-proven **benign vs. malignant** binary labels, specific clinical diagnoses, FST (I–II: 208, III–IV: 241, V–VI: 207), and anatomical site.
- **Body Area & Skin Tone:** Clinical lesion photos across various body sites; well-balanced across Fitzpatrick skin types.
- **License & Commercial Use:** **Stanford University Dataset Research Use Agreement** — strictly **non-commercial research and academic use only**.
- **Suitability & Risks:**
  - *Pros:* Gold-standard skin-tone balance for clinical fairness evaluation.
  - *Cons:* Focused on skin cancer/malignancy diagnosis from close-up clinical lesion photos. Using it for a non-medical cosmetic skincare app is both out of scope and misaligned with our Responsible AI policy (no medical diagnosis).
- **Decision:** **NO-GO** — Out of scope for SkinWise AI.

---

## 3. Summary & Next Steps
- **Immediate Action:** Do not download any dataset yet.
- **For Phase 2 (Prototyping):** ACNE04 can be used strictly for **non-commercial academic/R&D prototyping** of 4-grade acne severity, provided we document its skin-tone bias and never ship ACNE04-trained weights commercially without licensing.
- **Gap Identified:** None of the three datasets provide labeled facial-selfie data for **image quality** (blurry, poor lighting, face not detected) or **cosmetic visible characteristics** (pigmentation/dark spots, redness, uneven texture). Those tasks must be deferred or addressed via lightweight heuristics (for image quality) and future consented/commercially licensed data collection.
