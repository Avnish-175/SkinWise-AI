(() => {
  const API_BASE = (window.SKINWISE_API_BASE || "").replace(/\/$/, "");
  const photoInput = document.getElementById("photo-input");
  const previewWrap = document.getElementById("preview-wrap");
  const preview = document.getElementById("photo-preview");
  const fileName = document.getElementById("file-name");
  const checkButton = document.getElementById("check-photo");
  const qualityResult = document.getElementById("quality-result");
  const analysisResult = document.getElementById("analysis-result");
  const uploadZone = document.getElementById("upload-zone");
  let selectedFile = null;
  let previewUrl = null;
  let latestAcneGrade = null;
  let photoRequestId = 0;

  function showQuality(state, title, detail) {
    qualityResult.dataset.state = state;
    qualityResult.replaceChildren();
    const heading = document.createElement("strong");
    heading.textContent = title;
    const message = document.createElement("span");
    message.textContent = detail;
    qualityResult.append(heading, message);
    qualityResult.hidden = false;
  }

  function clearPreview() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = null;
    selectedFile = null;
    latestAcneGrade = null;
    photoRequestId += 1;
    photoInput.value = "";
    preview.removeAttribute("src");
    previewWrap.hidden = true;
    uploadZone.hidden = false;
    checkButton.disabled = true;
    qualityResult.hidden = true;
    analysisResult.hidden = true;
  }

  photoInput.addEventListener("change", () => {
    const file = photoInput.files && photoInput.files[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      showQuality("error", "Unsupported image", "Please choose a JPEG, PNG or WEBP image.");
      photoInput.value = "";
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showQuality("error", "Image is too large", "Choose an image smaller than 10 MB.");
      photoInput.value = "";
      return;
    }
    selectedFile = file;
    latestAcneGrade = null;
    photoRequestId += 1;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(file);
    preview.src = previewUrl;
    fileName.textContent = file.name;
    previewWrap.hidden = false;
    uploadZone.hidden = true;
    checkButton.disabled = false;
    qualityResult.hidden = true;
    analysisResult.hidden = true;
  });

  document.getElementById("remove-photo").addEventListener("click", clearPreview);

  checkButton.addEventListener("click", async () => {
    if (!selectedFile) return;
    checkButton.disabled = true;
    const requestId = ++photoRequestId;
    const fileBeingChecked = selectedFile;
    checkButton.textContent = "Checking photo…";
    qualityResult.hidden = true;
    analysisResult.hidden = true;
    const formData = new FormData();
    formData.append("file", fileBeingChecked);
    try {
      const response = await fetch(API_BASE + "/api/v1/image/analyze", {
        method: "POST",
        body: formData
      });
      const data = await response.json();
      if (requestId !== photoRequestId || selectedFile !== fileBeingChecked) return;
      if (!response.ok) throw new Error(data.detail || "The photo could not be checked.");
      const quality = data.quality;
      const labels = {
        acceptable: "Photo looks suitable",
        blurry: "Photo appears blurry",
        poor_lighting: "Lighting needs adjustment",
        face_not_detected: "No face detected"
      };
      const detail = quality.retake_suggestion || quality.explanation;
      showQuality(quality.status === "acceptable" ? "success" : "error", labels[quality.status] || "Photo checked", detail);

      analysisResult.replaceChildren();
      const heading = document.createElement("strong");
      const message = document.createElement("span");
      if (data.analysis_available) {
        latestAcneGrade = data.predicted_grade;
        analysisResult.dataset.state = "success";
        const gradeLabels = {
          0: "Group 0 (minimal visible spots)",
          1: "Group 1 (mild visible spots)",
          2: "Group 2 (moderate visible spots)",
          3: "Group 3 (more pronounced visible spots)"
        };
        heading.textContent = `Experimental visual estimate: ${gradeLabels[data.predicted_grade] || `Grade ${data.predicted_grade}`}`;
        const probs = Object.entries(data.class_probabilities || {})
          .map(([k, v]) => `${k}: ${(v * 100).toFixed(1)}%`)
          .join(" · ");
        message.textContent = `${data.analysis_explanation} (${probs}) ${data.disclaimer}`;
      } else {
        latestAcneGrade = null;
        analysisResult.dataset.state = "info";
        heading.textContent = "Experimental CNN analysis unavailable";
        message.textContent = data.analysis_explanation;
      }
      analysisResult.append(heading, message);
      analysisResult.hidden = false;
    } catch (error) {
      if (requestId === photoRequestId) {
        showQuality("error", "Couldn't reach SkinWise AI", error.message || "Check that the API is running and try again.");
      }
    } finally {
      if (requestId === photoRequestId) {
        checkButton.disabled = !selectedFile;
        checkButton.textContent = "Check photo & visual estimate ↗";
      }
    }
  });

  document.getElementById("skin-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const submit = document.getElementById("submit-profile");
    const formData = new FormData(form);
    const payload = {
      oiliness: formData.get("oiliness"),
      dryness_or_tightness: formData.get("dryness_or_tightness"),
      irritation_or_sensitivity: formData.get("irritation_or_sensitivity"),
      oily_areas: formData.get("oily_areas"),
      product_sensitivities: String(formData.get("product_sensitivities") || "")
        .split(",").map(item => item.trim()).filter(Boolean)
    };
    submit.disabled = true;
    submit.textContent = "Building your profile…";
    document.getElementById("profile-result").hidden = true;
    document.getElementById("routine-result").hidden = true;
    document.getElementById("products-result").hidden = true;
    document.getElementById("routine-result").hidden = true;
    try {
      const response = await fetch(API_BASE + "/api/v1/questionnaire/skin-profile", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Your answers could not be processed.");
      document.getElementById("skin-type").textContent = data.estimated_skin_type;
      document.getElementById("skin-explanation").textContent = data.explanation;
      document.getElementById("sensitivity-level").textContent = data.sensitivity.level;
      document.getElementById("profile-disclaimer").textContent = data.disclaimer;
      const list = document.getElementById("uncertainty-list");
      list.replaceChildren();
      data.uncertainty_notes.forEach(note => {
        const item = document.createElement("li");
        item.textContent = note;
        list.append(item);
      });
      document.getElementById("profile-result").hidden = false;

      const routineRes = await fetch(API_BASE + "/api/v1/recommendations/routine", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          skin_type: data.estimated_skin_type,
          is_sensitive: data.sensitivity.is_sensitive,
          sensitivity_level: data.sensitivity.level,
          product_sensitivities: data.sensitivity.reported_product_sensitivities,
          acne_grade: latestAcneGrade
        })
      });
      const routineData = await routineRes.json();
      if (!routineRes.ok) {
        throw new Error(routineData.detail || "Your skincare routine could not be generated.");
      }
      {
        const routine = routineData;
        const renderSteps = (id, steps) => {
          const el = document.getElementById(id);
          el.replaceChildren();
          steps.forEach(s => {
            const li = document.createElement("li");
            li.textContent = `${s.step}: ${s.guidance}`;
            el.appendChild(li);
          });
        };
        const renderIngredients = (id, items) => {
          const el = document.getElementById(id);
          el.replaceChildren();
          items.forEach(item => {
            const li = document.createElement("li");
            const caution = item.extra_caution ? ` Note: ${item.extra_caution}` : "";
            li.textContent = `${item.name} — ${item.purpose} (${item.irritation_notes})${caution}`;
            el.appendChild(li);
          });
        };
        renderSteps("morning-routine-list", routine.morning_routine);
        renderSteps("evening-routine-list", routine.evening_routine);
        renderIngredients("suggested-ingredients-list", routine.suggested_ingredients);
        renderIngredients("cautious-ingredients-list", routine.cautious_ingredients);
        const explanationList = document.getElementById("routine-explanations-list");
        explanationList.replaceChildren();
        routine.explanations.forEach(note => {
          const li = document.createElement("li");
          li.textContent = note;
          explanationList.append(li);
        });
        document.getElementById("routine-disclaimer").textContent = routine.disclaimer;
        document.getElementById("routine-result").hidden = false;

        const productsSection = document.getElementById("products-result");
        const productsStatus = document.getElementById("products-status");
        const productsContainer = document.getElementById("products-categories");
        productsStatus.textContent = "Searching Indian retailers…";
        productsContainer.replaceChildren();
        productsSection.hidden = false;

        try {
          const prodRes = await fetch(API_BASE + "/api/v1/recommendations/products", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
              skin_type: data.estimated_skin_type,
              is_sensitive: data.sensitivity.is_sensitive,
              sensitivity_level: data.sensitivity.level,
              product_sensitivities: data.sensitivity.reported_product_sensitivities,
              suggested_ingredients: routine.suggested_ingredients.map(i => i.name),
              acne_grade: latestAcneGrade
            })
          });
          if (!prodRes.ok) throw new Error("Unable to load product suggestions.");
          const prodData = await prodRes.json();
          productsStatus.textContent = prodData.provider_message;
          document.getElementById("products-disclaimer").textContent = prodData.disclaimer;

          prodData.categories.forEach(group => {
            const wrap = document.createElement("div");
            wrap.className = "profile-summary";
            const kicker = document.createElement("span");
            kicker.className = "result-kicker";
            kicker.textContent = group.category.toUpperCase();
            wrap.appendChild(kicker);

            const listEl = document.createElement("ul");
            listEl.className = "uncertainty-list";
            if (group.products.length > 0) {
              group.products.forEach(p => {
                const li = document.createElement("li");
                const priceText = p.price_verified && p.price_inr !== null ? `Search-listed ₹${p.price_inr} (verify at retailer)` : "Price unverified";
                const link = document.createElement("a");
                link.href = p.product_url;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.textContent = p.product_name;
                li.append(link, ` — ${p.retailer} (${priceText}) · ${p.compatibility_notes}`);
                listEl.appendChild(li);
              });
            } else {
              group.fallback_search_links.forEach(fb => {
                const li = document.createElement("li");
                const link = document.createElement("a");
                link.href = fb.search_url;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.textContent = `Search ${group.category} on ${fb.retailer}`;
                li.appendChild(link);
                listEl.appendChild(li);
              });
            }
            wrap.appendChild(listEl);
            productsContainer.appendChild(wrap);
          });
        } catch (prodErr) {
          productsStatus.textContent = prodErr.message || "Product discovery is currently unavailable.";
        }
      }

      document.getElementById("profile-result").scrollIntoView({behavior: "smooth", block: "start"});
    } catch (error) {
      window.alert(error.message || "Unable to build your profile. Please try again.");
    } finally {
      submit.disabled = false;
      submit.innerHTML = 'Build my skin profile <span>→</span>';
    }
  });

  document.getElementById("edit-profile").addEventListener("click", () => {
    document.getElementById("profile-result").hidden = true;
    document.getElementById("skin-form").scrollIntoView({behavior: "smooth", block: "center"});
  });

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
  }
})();
