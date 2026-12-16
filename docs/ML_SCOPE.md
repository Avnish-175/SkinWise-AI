# Initial ML Scope & Feasibility

> **Phase 1 Scope Definition** — Defines what the ML pipeline will and will not attempt in early phases, grounded in dataset availability.

---

## 1. Task Feasibility Matrix

| Task | Proposed Classes / Outputs | Dataset Support | Phase 1 Decision |
| :--- | :--- | :--- | :--- |
| **A. Image Quality Classification** | `Acceptable`, `Blurry`, `Poor lighting`, `Face not detected` | None of the 3 audited datasets have these labels. | **Supported via non-CNN heuristics** (e.g., OpenCV Laplacian variance for blur, luminance histogram for lighting, lightweight face detector for face presence) rather than training a custom CNN. |
| **B. Acne Severity Estimation** | 4 grades (`0` Clear/Mild, `1` Mild/Moderate, `2` Severe, `3` Very Severe) | **ACNE04** provides 4-grade Hayashi severity labels on 1,457 facial images (non-commercial R&D only). | **IN SCOPE (R&D Prototype Only)** — Strictly for non-commercial benchmarking; commercial use requires licensed/consented data. |
| **C1. Acne-like spots** | Presence / severity | Partially covered by ACNE04 lesion bounding boxes. | **IN SCOPE (via Task B)** — Derived from acne severity/lesion cues in R&D. |
| **C2. Visible pigmentation / dark spots** | Presence / severity | No dedicated facial skincare labels in ACNE04, SCIN, or DDI. | **DEFERRED** — Insufficient labeled facial data. |
| **C3. Visible redness** | Presence / severity | No dedicated facial skincare labels in ACNE04, SCIN, or DDI. | **DEFERRED** — Insufficient labeled facial data. |
| **C4. Uneven texture** | Presence / severity | No dedicated facial skincare labels in ACNE04, SCIN, or DDI. | **DEFERRED** — Insufficient labeled facial data. |

---

## 2. Explicit Boundaries (Non-Negotiable)

1. **Skin Type via Questionnaire Only:**
   - Skin type (e.g., oily, dry, combination, sensitive, normal) **must** be estimated from user questionnaire responses, **not** from the CNN.
2. **No Hydration Claims:**
   - The system **must not** claim to detect or measure actual skin hydration from a selfie.
3. **No Medical Diagnosis:**
   - Outputs are cautious, cosmetic observations of visible characteristics—never a medical diagnosis or clinical treatment plan.
4. **No Numerical Skin-Health Score:**
   - Do not output a single aggregate "skin health score" (e.g., "78/100").
