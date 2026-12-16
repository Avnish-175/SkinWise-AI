# Privacy & Responsible AI

## Image handling
- SkinWise AI does not create a photo gallery, user profile, or permanent image record.
- Application code reads only up to the configured upload limit, processes image bytes in memory, and closes the upload object after processing.
- The application does not intentionally write selfies to project storage, a database, analytics, or application logs.
- **Important framework/deployment limitation:** multipart request parsers may temporarily spool uploaded file data to a system temporary file before the route handler receives it. Therefore, the current implementation does not promise RAM-only processing end-to-end. Production deployment must review the web server/framework upload behavior, restrict and protect temporary storage, use encrypted ephemeral storage where appropriate, and configure request-size limits at the reverse proxy or platform.
- The browser preview uses a temporary object URL and revokes it when the photo is removed or replaced. The service worker does not cache API responses or images.

## Responsible outputs
- Photo checks describe blur, lighting, and face presence only; they are not skin-health measurements.
- Skin type and sensitivity are questionnaire-derived estimates. Sensitivity is separate from skin type.
- Outputs are not medical diagnoses and must not recommend prescription treatment.
- Avoid numerical skin-health scores and claims that a selfie measures skin hydration.
- Clearly communicate uncertainty and encourage professional care for persistent, painful, rapidly changing, or concerning symptoms.

## Data and model governance
- Dataset terms must be reviewed before downloading, training, evaluation, or commercial use.
- Evaluate performance across skin tones, lighting conditions, and capture devices before making broad performance claims.
- Do not retain facial photos by default. Any future retention must be explicit, opt-in, purpose-limited, and supported by a documented deletion process.
