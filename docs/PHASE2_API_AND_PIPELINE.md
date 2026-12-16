# Phase 2: Image Quality Pipeline & FastAPI Foundation

> **Phase 2 Scope** — Implements in-memory image quality checks and rule-based questionnaire skin profiling. No CNN inference, no dataset downloads, and no database.

---

## 1. Image Quality Methodology (`ml/preprocessing/image_quality.py`)

Uploaded images are decoded **in memory** using `cv2.imdecode` (never written to disk) and evaluated in the following order:

1. **Basic Validation:** Rejects empty files, corrupted/unsupported byte streams, and images smaller than `64 x 64` pixels.
2. **Face Detection:** Uses a modular `FaceDetector` protocol, currently backed by `HaarCascadeFaceDetector` (`haarcascade_frontalface_default.xml` bundled with OpenCV).
   - *Limitation:* Haar Cascades are sensitive to extreme head tilt, heavy occlusion, and very low contrast. The `FaceDetector` interface allows swapping in MediaPipe or a lightweight CNN detector in a future phase without changing the API.
3. **Lighting Assessment:** Computed on the detected face ROI (or full image if no face is found) using grayscale luminance:
   - `mean_brightness < 55.0` or `dark_pixel_ratio (>40) > 0.55` → `poor_lighting` (too dark)
   - `mean_brightness > 215.0` or `bright_pixel_ratio (>235) > 0.45` → `poor_lighting` (overexposed)
4. **Blur Detection:** Computed via Laplacian variance (`cv2.Laplacian(roi_gray, cv2.CV_64F).var()`).
   - `blur_score < 65.0` → `blurry`

> **Note:** Image quality metrics reflect photo clarity and lighting only—never skin health.

---

## 2. Questionnaire Classification Rules (`backend/app/services/questionnaire_service.py`)

Skin type is estimated **exclusively from questionnaire responses** (never from a photo):

- **Skin Types:** `oily`, `dry`, `normal`, `combination`.
  - `T_ZONE` oiliness with non-low oiliness or dryness → `combination`
  - High oiliness + low dryness → `oily`
  - High dryness + low oiliness → `dry`
  - Moderate/high oiliness + moderate/high dryness → `combination`
  - Otherwise → `normal`
- **Sensitivity (Separate Characteristic):** Evaluated independently from `irritation_or_sensitivity` and `product_sensitivities` (`low`, `moderate`, `high`), so any skin type can also be sensitive.
- **Uncertainty Notes:** Flagged when answers conflict (e.g., high oiliness + high dryness, or low oiliness + `all_over` oily areas).

---

## 3. API Endpoints & Examples

### `GET /health`
```json
{
  "status": "ok",
  "service": "SkinWise AI"
}
```

### `POST /api/v1/image/quality`
- **Request:** `multipart/form-data` with `file` (JPEG, PNG, or WEBP, max 10 MB).
- **Example Response (`200 OK`):**
```json
{
  "status": "acceptable",
  "checks": {
    "face_detected": true,
    "face_count": 1,
    "blur_score": 142.85,
    "mean_brightness": 128.4,
    "dark_pixel_ratio": 0.042,
    "bright_pixel_ratio": 0.015,
    "width": 1080,
    "height": 1440
  },
  "explanation": "The photo is clear, evenly lit, and shows a front-facing face.",
  "retake_suggestion": null,
  "disclaimer": "Image quality reflects photo clarity and lighting only, not skin health."
}
```

### `POST /api/v1/questionnaire/skin-profile`
- **Request:**
```json
{
  "oiliness": "moderate",
  "dryness_or_tightness": "low",
  "irritation_or_sensitivity": "moderate",
  "oily_areas": "t_zone",
  "product_sensitivities": ["fragrance"]
}
```
- **Example Response (`200 OK`):**
```json
{
  "estimated_skin_type": "combination",
  "sensitivity": {
    "is_sensitive": true,
    "level": "high",
    "reported_irritation": "moderate",
    "reported_product_sensitivities": ["fragrance"]
  },
  "explanation": "Classified as Combination because oiliness is concentrated in the T-zone while other areas behave differently.",
  "uncertainty_notes": [],
  "source": "questionnaire",
  "disclaimer": "This profile is estimated solely from your questionnaire responses and is not a medical diagnosis."
}
```

---

## 4. Privacy & Deferred Work
- **Privacy:** Uploaded images are read into memory, processed, and immediately discarded. No images are saved to disk or logged.
- **Deferred:** CNN-based skin characteristic estimation, routine generation, product discovery, and frontend UI integration.
