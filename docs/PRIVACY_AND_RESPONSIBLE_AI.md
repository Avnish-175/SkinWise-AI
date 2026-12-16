# Privacy & Responsible AI Policy

> **Phase 1 Governance** — Core privacy, safety, and transparency requirements for SkinWise AI.

---

## 1. Image Privacy & Data Retention

- **No Default Retention:** Facial images uploaded or captured via camera **must not** be retained by default.
- **Temporary Processing Only:** Images are processed in-memory or in ephemeral temporary storage solely for the duration of the inference request, then immediately discarded.
- **Explicit Consent for Storage:** Persistent photo storage (e.g., for progress tracking) **must** be opt-in and require explicit, informed user consent.

---

## 2. Responsible AI & Clinical Boundaries

- **Not a Medical Device:** SkinWise AI is a cosmetic skincare guidance and product-discovery tool. It **must not** provide medical diagnoses, disease labels, or clinical treatment recommendations.
- **No Numerical Skin-Health Score:** The application **must not** generate an aggregate numerical "skin health score" (e.g., "82/100").
- **Uncertainty & Transparency:**
  - Model outputs must be presented as **cautious visual estimates** with clear uncertainty/confidence framing.
  - The UI must clearly distinguish **user-provided questionnaire answers** (e.g., skin type, sensitivity, preferences) from **model-observed visual cues**.
- **Target Audience:** Initial target audience is **adults (18+)**.
