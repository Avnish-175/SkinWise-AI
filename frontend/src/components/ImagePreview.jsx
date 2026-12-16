export default function ImagePreview({ previewUrl, fileName, onRemove }) {
  if (!previewUrl) return null;

  return (
    <div className="preview-wrap">
      <img src={previewUrl} alt="Selected selfie preview" />
      <div className="preview-meta">
        <span className="file-name">{fileName}</span>
        <button className="text-button" type="button" onClick={onRemove}>
          Replace or remove photo
        </button>
      </div>
    </div>
  );
}
