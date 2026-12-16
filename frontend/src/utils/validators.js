export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;

export function validateImageFileClient(file) {
  if (!file) {
    return "Please choose an image file.";
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Unsupported format. Please select a JPEG, PNG, or WEBP image.";
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return "Image exceeds the 10 MB limit. Please choose a smaller file.";
  }
  return null;
}

export function parseCommaList(raw) {
  return String(raw || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}
