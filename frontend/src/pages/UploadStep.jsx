import ErrorState from "../components/ErrorState";
import ImagePreview from "../components/ImagePreview";
import ImageUploader from "../components/ImageUploader";
import LoadingState from "../components/LoadingState";

export default function UploadStep({
  selectedFile,
  previewUrl,
  isValidating,
  validation,
  error,
  isAccepted,
  onSelectFile,
  onRemoveFile,
  onValidate,
  onContinue,
}) {
  return (
    <section className="panel" aria-label="Step 1: Photo upload and validation">
      {!previewUrl ? (
        <ImageUploader onSelectFile={onSelectFile} />
      ) : (
        <ImagePreview
          previewUrl={previewUrl}
          fileName={selectedFile ? selectedFile.name : ""}
          onRemove={onRemoveFile}
        />
      )}

      {isValidating ? (
        <LoadingState
          title="Validating photo…"
          message="Checking image format, dimensions, lighting, and clarity in memory."
        />
      ) : null}

      <ErrorState title="Photo validation issue" message={error} />

      {validation ? (
        <div
          className="status-box"
          data-state={isAccepted ? "success" : "error"}
          role="status"
          aria-live="polite"
        >
          <strong>{isAccepted ? "Photo validated" : "Photo needs adjustment"}</strong>
          <span>{validation.retake_suggestion || validation.explanation}</span>
        </div>
      ) : null}

      <div className="nav-row">
        <button
          className="button button-secondary"
          type="button"
          disabled={!selectedFile || isValidating}
          onClick={onValidate}
        >
          {isValidating ? "Validating…" : "Validate photo"}
        </button>
        <button
          className="button button-primary"
          type="button"
          disabled={!isAccepted || isValidating}
          onClick={onContinue}
        >
          Continue →
        </button>
      </div>

      <p className="privacy-note">
        Photos are processed in memory and never permanently stored. Continue unlocks only after
        backend validation succeeds.
      </p>
    </section>
  );
}
