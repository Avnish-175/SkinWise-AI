(() => {
  const API_BASE = (window.SKINWISE_API_BASE || "").replace(/\/$/, "");

  const stages = [1, 2, 3, 4].map(n => document.getElementById(`stage-${n}`));
  const stageEyebrow = document.getElementById("stage-eyebrow");
  const stageTitle = document.getElementById("stage-title");
  const stepIndicator = document.getElementById("step-indicator");
  const progressFill = document.getElementById("progress-fill");

  const photoInput = document.getElementById("photo-input");
  const uploadZone = document.getElementById("upload-zone");
  const previewWrap = document.getElementById("preview-wrap");
  const previewImg = document.getElementById("photo-preview");
  const fileNameEl = document.getElementById("file-name");
  const checkBtn = document.getElementById("check-photo");
  const stage1Next = document.getElementById("stage1-next");
  const qualityResult = document.getElementById("quality-result");

  const skinForm = document.getElementById("skin-form");
  const routineSelect = document.getElementById("current-routine-select");
  const currentProductsWrap = document.getElementById("current-products-wrap");
  const analysisProgress = document.getElementById("analysis-progress");
  const stage3Actions = document.getElementById("stage3-actions");

  let selectedFile = null;
  let previewUrl = null;
  let photoValidated = false;
  let lastPayload = null;

  const STAGE_META = {
    1: { title: "Upload & validate photo", pct: "25%" },
    2: { title: "Skin questionnaire", pct: "50%" },
    3: { title: "Running local analysis", pct: "75%" },
    4: { title: "Your personalized plan", pct: "100%" },
  };

  function goToStage(num) {
    stages.forEach((el, idx) => { el.hidden = idx + 1 !== num; });
    stageEyebrow.textContent = `STEP ${num} OF 4`;
    stageTitle.textContent = STAGE_META[num].title;
    stepIndicator.innerHTML = `0${num} <span>/</span> 04`;
    progressFill.style.width = STAGE_META[num].pct;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showQuality(state, title, detail) {
    qualityResult.dataset.state = state;
    qualityResult.replaceChildren();
    const strong = document.createElement("strong");
    strong.textContent = title;
    const span = document.createElement("span");
    span.textContent = detail;
    qualityResult.append(strong, span);
    qualityResult.hidden = false;
  }

  function resetPhoto() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = null;
    selectedFile = null;
    photoValidated = false;
    photoInput.value = "";
    previewImg.removeAttribute("src");
    previewWrap.hidden = true;
    uploadZone.hidden = false;
    checkBtn.disabled = true;
    stage1Next.disabled = true;
    qualityResult.hidden = true;
  }

  photoInput.addEventListener("change", () => {
    const file = photoInput.files && photoInput.files[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      showQuality("error", "Unsupported format", "Please choose a JPEG, PNG, or WEBP image.");
      photoInput.value = "";
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showQuality("error", "Image too large", "Please choose an image smaller than 10 MB.");
      photoInput.value = "";
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    selectedFile = file;
    photoValidated = false;
    previewUrl = URL.createObjectURL(file);
    previewImg.src = previewUrl;
    fileNameEl.textContent = file.name;
    previewWrap.hidden = false;
    uploadZone.hidden = true;
    checkBtn.disabled = false;
    stage1Next.disabled = true;
    qualityResult.hidden = true;
  });

  document.getElementById("remove-photo").addEventListener("click", resetPhoto);

  checkBtn.addEventListener("click", async () => {
    if (!selectedFile) return;
    checkBtn.disabled = true;
    stage1Next.disabled = true;
    checkBtn.textContent = "Validating…";
    qualityResult.hidden = true;
    const fd = new FormData();
    fd.append("file", selectedFile);
    try {
      const res = await fetch(`${API_BASE}/api/v1/image/quality`, { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Image validation failed.");
      const ok = data.status === "acceptable";
      photoValidated = ok;
      stage1Next.disabled = !ok;
      showQuality(ok ? "success" : "error", ok ? "Photo validated" : "Photo needs adjustment", data.retake_suggestion || data.explanation);
    } catch (err) {
      photoValidated = false;
      stage1Next.disabled = true;
      showQuality("error", "Validation error", err.message || "Could not reach backend.");
    } finally {
      checkBtn.disabled = !selectedFile;
      checkBtn.textContent = "Validate photo";
    }
  });

  stage1Next.addEventListener("click", () => {
    if (photoValidated) goToStage(2);
  });

  document.getElementById("stage2-back").addEventListener("click", () => goToStage(1));

  routineSelect.addEventListener("change", () => {
    currentProductsWrap.hidden = routineSelect.value === "none";
  });

  function collectQuestionnaire() {
    const fd = new FormData(skinForm);
    const concerns = fd.getAll("primary_concerns");
    const budgetRaw = String(fd.get("budget_inr") || "").trim();
    const parseList = val => String(val || "").split(",").map(s => s.trim()).filter(Boolean);
    return {
      self_reported_skin_type: fd.get("self_reported_skin_type"),
      oiliness: fd.get("oiliness"),
      dryness_or_tightness: fd.get("dryness_or_tightness"),
      irritation_or_sensitivity: fd.get("irritation_or_sensitivity"),
      oily_areas: fd.get("oily_areas"),
      current_routine: fd.get("current_routine"),
      current_products: parseList(fd.get("current_products")),
      primary_concerns: concerns,
      product_sensitivities: parseList(fd.get("product_sensitivities")),
      budget_inr: budgetRaw ? Number(budgetRaw) : null,
      fragrance_free_preferred: fd.get("fragrance_free_preferred") === "true",
    };
  }

  async function runFullAnalysis(payload) {
    goToStage(3);
    stage3Actions.hidden = true;
    analysisProgress.dataset.state = "info";
    analysisProgress.replaceChildren();
    const h = document.createElement("strong");
    h.textContent = "Running local analysis…";
    const s = document.createElement("span");
    s.textContent = "Running PyTorch model, dynamic personalization, and Indian catalogue matching.";
    analysisProgress.append(h, s);

    try {
      const imgFd = new FormData();
      imgFd.append("file", selectedFile);
      const [analyzeRes, profileRes] = await Promise.all([
        fetch(`${API_BASE}/api/v1/image/analyze`, { method: "POST", body: imgFd }),
        fetch(`${API_BASE}/api/v1/questionnaire/skin-profile`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }),
      ]);

      const analyzeData = await analyzeRes.json();
      const profileData = await profileRes.json();
      if (!profileRes.ok) throw new Error(profileData.detail || "Questionnaire processing failed.");

      const acneGrade = analyzeRes.ok && analyzeData.analysis_available ? analyzeData.predicted_grade : null;

      const routineRes = await fetch(`${API_BASE}/api/v1/recommendations/routine`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skin_type: profileData.estimated_skin_type,
          is_sensitive: profileData.sensitivity.is_sensitive,
          sensitivity_level: profileData.sensitivity.level,
          primary_concerns: profileData.primary_concerns,
          current_routine: profileData.current_routine,
          current_products: profileData.current_products,
          product_sensitivities: profileData.sensitivity.reported_product_sensitivities,
          acne_grade: acneGrade,
        }),
      });
      const routineData = await routineRes.json();
      if (!routineRes.ok) throw new Error(routineData.detail || "Routine generation failed.");

      const productsRes = await fetch(`${API_BASE}/api/v1/recommendations/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skin_type: profileData.estimated_skin_type,
          is_sensitive: profileData.sensitivity.is_sensitive,
          sensitivity_level: profileData.sensitivity.level,
          primary_concerns: profileData.primary_concerns,
          product_sensitivities: profileData.sensitivity.reported_product_sensitivities,
          suggested_ingredients: routineData.suggested_ingredients.map(i => i.name),
          suitable_categories: routineData.suitable_categories,
          budget_inr: profileData.budget_inr,
          fragrance_free_preferred: profileData.fragrance_free_preferred,
          acne_grade: acneGrade,
        }),
      });
      const productsData = await productsRes.json();
      if (!productsRes.ok) throw new Error(productsData.detail || "Product matching failed.");

      renderResults(analyzeData, profileData, routineData, productsData);
      goToStage(4);
    } catch (err) {
      analysisProgress.dataset.state = "error";
      analysisProgress.replaceChildren();
      const errH = document.createElement("strong");
      errH.textContent = "Analysis could not complete";
      const errS = document.createElement("span");
      errS.textContent = err.message || "Please check that the backend is running and try again.";
      analysisProgress.append(errH, errS);
      stage3Actions.hidden = false;
    }
  }

  function fillList(id, items) {
    const ul = document.getElementById(id);
    ul.replaceChildren();
    if (!items.length) {
      const li = document.createElement("li");
      li.textContent = "None for this profile.";
      ul.appendChild(li);
      return;
    }
    items.forEach(text => {
      const li = document.createElement("li");
      li.textContent = text;
      ul.appendChild(li);
    });
  }

  function renderResults(analyze, profile, routine, products) {
    const gradeLabels = {
      0: "Group 0 (minimal visible spots)",
      1: "Group 1 (mild visible spots)",
      2: "Group 2 (moderate visible spots)",
      3: "Group 3 (more pronounced visible spots)",
    };
    if (analyze && analyze.analysis_available) {
      document.getElementById("res-cnn-title").textContent =
        gradeLabels[analyze.predicted_grade] || `Grade ${analyze.predicted_grade}`;
      const probs = Object.entries(analyze.class_probabilities || {})
        .map(([k, v]) => `${k}: ${(v * 100).toFixed(1)}%`)
        .join(" · ");
      document.getElementById("res-cnn-detail").textContent =
        `${analyze.analysis_explanation} (${probs}) Note: Model probabilities are not clinical certainty.`;
    } else {
      document.getElementById("res-cnn-title").textContent = "Model analysis unavailable";
      document.getElementById("res-cnn-detail").textContent =
        (analyze && analyze.analysis_explanation) || "No PyTorch checkpoint is configured.";
    }

    document.getElementById("res-profile-type").textContent =
      `${profile.estimated_skin_type} (Sensitivity: ${profile.sensitivity.level})`;
    const concernsTxt = profile.primary_concerns.length
      ? ` Concerns: ${profile.primary_concerns.join(", ")}.`
      : "";
    const budgetTxt = profile.budget_inr ? ` Budget: ≤₹${profile.budget_inr}.` : "";
    document.getElementById("res-profile-detail").textContent =
      `${profile.explanation}${concernsTxt}${budgetTxt}`;

    fillList("res-am-list", routine.morning_routine.map(s => `${s.step}: ${s.guidance} (${s.reason})`));
    fillList("res-pm-list", routine.evening_routine.map(s => `${s.step}: ${s.guidance} (${s.reason})`));
    fillList(
      "res-ing-list",
      routine.suggested_ingredients.map(
        i => `${i.name} — ${i.recommendation_reason} [Source: ${i.source_reference}]`
      )
    );
    fillList(
      "res-caution-list",
      routine.cautious_ingredients.map(
        i => `${i.name} — ${i.recommendation_reason}${i.extra_caution ? " " + i.extra_caution : ""}`
      )
    );

    const prodMeta = document.getElementById("res-products-meta");
    prodMeta.textContent = products.empty_reason
      ? products.empty_reason
      : `Matched from ${products.catalogue_count} curated Indian products${products.budget_inr ? ` within ₹${products.budget_inr}` : ""}.`;

    const prodContainer = document.getElementById("res-products-list");
    prodContainer.replaceChildren();
    products.categories.forEach(group => {
      const catTitle = document.createElement("p");
      catTitle.className = "sub-label";
      catTitle.textContent = group.category;
      prodContainer.appendChild(catTitle);

      if (!group.products.length) {
        const emptyP = document.createElement("p");
        emptyP.textContent = group.empty_message || "No matching products found.";
        prodContainer.appendChild(emptyP);
        return;
      }

      group.products.forEach(p => {
        const card = document.createElement("div");
        card.className = "product-card";
        const link = document.createElement("a");
        link.href = p.source_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = `${p.brand} — ${p.product_name}`;

        const badge = document.createElement("span");
        badge.className = p.ingredient_verification_status === "verified" ? "badge" : "badge badge-warn";
        badge.textContent = `Ingredients: ${p.ingredient_verification_status}`;

        const priceLine = document.createElement("p");
        const priceStr = p.price_inr !== null ? `₹${p.price_inr}` : "Price unknown";
        priceLine.textContent = `${priceStr} (${p.price_note}) · ${p.retailer}${p.product_size ? ` · ${p.product_size}` : ""}`;

        const whyLine = document.createElement("p");
        whyLine.textContent = `${p.why_it_matches} ${p.compatibility_notes}`;

        card.append(link, badge, priceLine, whyLine);
        prodContainer.appendChild(card);
      });
    });

    fillList("res-transparency-list", [
      "PyTorch MobileNetV3-Small: Experimental visual acne-grade cue (0–3) only; does not infer skin type or sensitivity.",
      "Questionnaire: Self-reported skin type, concerns, sensitivity, allergies, and INR budget.",
      "Database: Ingredient knowledge and Indian product records are stored locally with verification dates.",
    ]);
    document.getElementById("res-disclaimer").textContent = routine.disclaimer;
  }

  skinForm.addEventListener("submit", e => {
    e.preventDefault();
    lastPayload = collectQuestionnaire();
    runFullAnalysis(lastPayload);
  });

  document.getElementById("stage3-back").addEventListener("click", () => goToStage(2));
  document.getElementById("stage3-retry").addEventListener("click", () => {
    if (lastPayload) runFullAnalysis(lastPayload);
  });
  document.getElementById("stage4-back").addEventListener("click", () => goToStage(2));
  document.getElementById("stage4-restart").addEventListener("click", () => {
    resetPhoto();
    skinForm.reset();
    currentProductsWrap.hidden = false;
    goToStage(1);
  });

  goToStage(1);
})();
