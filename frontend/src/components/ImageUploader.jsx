export default function ImageUploader({ onSelectFile }) {
  const handleChange = (event) => {
    const file = event.target.files && event.target.files[0];
    if (file) {
      onSelectFile(file);
    }
    event.target.value = "";
  };

  return (
    <label className="upload-zone" htmlFor="photo-input">
      <input
        id="photo-input"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="user"
        onChange={handleChange}
      />
      <span className="upload-icon" aria-hidden="true">＋</span>
      <strong>Take a selfie or choose an image</strong>
      <span>JPEG, PNG or WEBP · Max 10 MB</span>
      <span className="upload-action">Choose photo</span>
    </label>
  );
}
