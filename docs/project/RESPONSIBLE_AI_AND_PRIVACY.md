# Responsible AI & Privacy

## Image Handling
- SkinWise AI does not create a photo gallery, user profile, or permanent image record.
- Application code reads only up to the configured upload limit, processes image bytes in memory, and closes the upload object after processing.
- The browser preview uses a temporary object URL and revokes it when the photo is removed or replaced.
- **Framework/Deployment Note:** Multipart request parsers may temporarily spool uploaded file data to a system temporary file before the route handler receives it. Production deployments must configure request-size limits and secure ephemeral storage.

## Responsible Outputs
- Photo checks describe blur, lighting, and face presence only; they are not skin-health measurements.
- Skin type and sensitivity are questionnaire-derived estimates.
- Outputs are **not** medical diagnoses, do not measure skin hydration, and must not recommend prescription treatment.

## Data & Model Governance
- ACNE04 is restricted to academic/non-commercial research.
- Evaluate performance across diverse skin tones, lighting conditions, and capture devices before making broad performance claims.
