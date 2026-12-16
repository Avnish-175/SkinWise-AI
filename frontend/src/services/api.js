const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000").replace(
  /\/$/,
  ""
);

async function parseResponse(response, fallbackMessage) {
  let data = null;
  try {
    data = await response.json();
  } catch {
    throw new Error(fallbackMessage);
  }
  if (!response.ok) {
    throw new Error((data && data.detail) || fallbackMessage);
  }
  return data;
}

async function postForm(path, file, fallbackMessage) {
  const formData = new FormData();
  formData.append("file", file);
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      body: formData,
    });
  } catch {
    throw new Error("Could not reach the SkinWise AI backend. Check that the server is running.");
  }
  return parseResponse(response, fallbackMessage);
}

async function postJson(path, payload, fallbackMessage) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Could not reach the SkinWise AI backend. Check that the server is running.");
  }
  return parseResponse(response, fallbackMessage);
}

export function validateImage(file) {
  return postForm("/api/v1/image/quality", file, "Image validation failed.");
}

export function analyzeImage(file) {
  return postForm("/api/v1/image/analyze", file, "Image analysis failed.");
}

export function submitQuestionnaire(payload) {
  return postJson(
    "/api/v1/questionnaire/skin-profile",
    payload,
    "Questionnaire could not be processed."
  );
}

export function generateRoutine(payload) {
  return postJson(
    "/api/v1/recommendations/routine",
    payload,
    "Routine generation failed."
  );
}

export function getRecommendedProducts(payload) {
  return postJson(
    "/api/v1/recommendations/products",
    payload,
    "Product matching failed."
  );
}
