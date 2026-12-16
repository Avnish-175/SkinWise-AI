import { useMemo, useState } from "react";
import Disclaimer from "../components/Disclaimer";
import IngredientCard from "../components/IngredientCard";
import ProductCard from "../components/ProductCard";

const GRADE_INFO = {
  0: {
    label: "Group 0 — Minimal Visible Spots",
    meaning:
      "The image model observed very few or minimal visible spots or blemishes.",
    action:
      "Focus on maintaining a gentle daily cleanser, lightweight hydration, and consistent broad-spectrum sunscreen.",
  },
  1: {
    label: "Group 1 — Mild Visible Spots",
    meaning:
      "The image model observed mild, scattered visible spots or uneven texture.",
    action:
      "A consistent gentle routine with targeted, non-irritating actives and daily sun protection can help keep skin balanced.",
  },
  2: {
    label: "Group 2 — Moderate Visible Spots",
    meaning:
      "The image model observed moderate visible spots or congestion.",
    action:
      "Prioritize barrier-friendly cleansing, avoid harsh scrubbing, and introduce recommended actives gradually.",
  },
  3: {
    label: "Group 3 — Pronounced Visible Spots",
    meaning:
      "The image model observed more pronounced visible spots.",
    action:
      "Keep your routine gentle and consistent, and consider consulting a qualified dermatologist for personalized clinical care.",
  },
};

const NAV_SECTIONS = [
  { id: "sec-overview", label: "Overview" },
  { id: "sec-analysis", label: "Skin & AI" },
  { id: "sec-meaning", label: "What It Means" },
  { id: "sec-routine", label: "Routine" },
  { id: "sec-ingredients", label: "Ingredients" },
  { id: "sec-products", label: "Products" },
];

function getStepIcon(stepName = "") {
  const lower = stepName.toLowerCase();
  if (lower.includes("clean")) return "🫧";
  if (lower.includes("sun") || lower.includes("spf")) return "☀️";
  if (lower.includes("moistur")) return "💧";
  if (lower.includes("serum") || lower.includes("treat") || lower.includes("active")) return "✨";
  return "🌿";
}

function CircularGradeRing({ percentage, label }) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percentage));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="grade-ring-wrap" aria-label={`${label}: ${clamped.toFixed(0)}%`}>
      <svg className="grade-ring" width="84" height="84" viewBox="0 0 84 84">
        <circle className="grade-ring-bg" cx="42" cy="42" r={radius} strokeWidth="7" />
        <circle
          className="grade-ring-fill"
          cx="42"
          cy="42"
          r={radius}
          strokeWidth="7"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="grade-ring-text">
        <strong>{clamped.toFixed(0)}%</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

function RoutineTimeline({ steps }) {
  const [openIndex, setOpenIndex] = useState(null);

  if (!steps || steps.length === 0) {
    return <p className="privacy-note">No routine steps available.</p>;
  }

  return (
    <ol className="routine-timeline">
      {steps.map((step, idx) => {
        const isOpen = openIndex === idx;
        return (
          <li key={idx} className="timeline-item">
            <div className="timeline-marker" aria-hidden="true">
              <span className="timeline-num">{idx + 1}</span>
            </div>
            <div className="timeline-content">
              <div className="timeline-head">
                <span className="timeline-icon" aria-hidden="true">
                  {getStepIcon(step.step)}
                </span>
                <div>
                  <h4 className="timeline-title">{step.step}</h4>
                  <p className="timeline-guide">{step.guidance}</p>
                </div>
              </div>
              {step.reason ? (
                <>
                  <button
                    type="button"
                    className="text-button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                  >
                    {isOpen ? "Hide reason" : "Why this step?"}
                  </button>
                  {isOpen ? <div className="routine-step-reason">{step.reason}</div> : null}
                </>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default function ResultsDashboard({ results, onBackToQuestionnaire, onRestart }) {
  const [activeNav, setActiveNav] = useState("sec-overview");
  const [routineTab, setRoutineTab] = useState("morning");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [openMeaning, setOpenMeaning] = useState(0);

  if (!results) return null;

  const { imageAnalysis, profile, routine, products } = results;
  const todayLabel = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const nonEmptyCategories = useMemo(() => {
    if (!products || !products.categories) return [];
    return products.categories.filter((g) => g.products && g.products.length > 0);
  }, [products]);

  const visibleProducts = useMemo(() => {
    if (selectedCategory === "all") {
      return nonEmptyCategories.flatMap((g) =>
        g.products.map((p) => ({ ...p, _categoryLabel: g.category }))
      );
    }
    const found = nonEmptyCategories.find((g) => g.category === selectedCategory);
    return found ? found.products.map((p) => ({ ...p, _categoryLabel: found.category })) : [];
  }, [nonEmptyCategories, selectedCategory]);

  const { cautionItems, avoidItems } = useMemo(() => {
    const cautious = routine?.cautious_ingredients || [];
    const avoid = [];
    const caution = [];
    cautious.forEach((item) => {
      const text = `${item.extra_caution || ""} ${item.recommendation_reason || ""}`.toLowerCase();
      if (text.includes("allerg") || text.includes("avoid") || text.includes("exclud")) {
        avoid.push(item);
      } else {
        caution.push(item);
      }
    });
    return { cautionItems: caution, avoidItems: avoid };
  }, [routine]);

  const predictedGrade = imageAnalysis?.predicted_grade;
  const gradeMeta =
    predictedGrade !== undefined && predictedGrade !== null
      ? GRADE_INFO[predictedGrade] || {
          label: `Grade ${predictedGrade}`,
          meaning: "Experimental visual estimate based on your uploaded photo.",
          action: "Use this alongside your questionnaire profile for a balanced routine.",
        }
      : null;

  const predictedProbPct =
    imageAnalysis?.class_probabilities && predictedGrade !== undefined
      ? (imageAnalysis.class_probabilities[`grade_${predictedGrade}`] || 0) * 100
      : null;

  const scrollToSection = (id) => {
    setActiveNav(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const meaningCards = [
    {
      title: "What your analysis observed",
      body: `${profile.explanation} ${
        imageAnalysis?.analysis_available && gradeMeta
          ? `Additionally, the experimental image model estimated ${gradeMeta.label}.`
          : ""
      }`,
    },
    {
      title: "Why this matters for your routine",
      body: `Your ${profile.estimated_skin_type} skin type with ${profile.sensitivity.level} sensitivity determines how well your skin tolerates active ingredients. Matching products to your tolerance helps prevent dryness or irritation.`,
    },
    {
      title: "What to focus on & helpful habits",
      body:
        gradeMeta?.action ||
        "Stick to a consistent, gentle routine: cleanse without stripping, moisturize to support your skin barrier, and apply sunscreen every morning.",
    },
  ];

  return (
    <section className="panel anim-enter dashboard-panel" aria-label="Skin Analysis Results Dashboard">
      {/* Sticky Section Navigation */}
      <nav className="dash-sticky-nav" aria-label="Dashboard sections">
        {NAV_SECTIONS.map((sec) => (
          <button
            key={sec.id}
            type="button"
            className={`dash-nav-pill${activeNav === sec.id ? " is-active" : ""}`}
            onClick={() => scrollToSection(sec.id)}
          >
            {sec.label}
          </button>
        ))}
      </nav>

      {/* 1. Results Overview */}
      <div id="sec-overview" className="dash-section">
        <div className="dashboard-header">
          <div>
            <span className="result-kicker">PERSONALIZED SKIN REPORT</span>
            <h2>Your Skin, Understood.</h2>
            <p className="dashboard-sub">
              A clear, personalized summary combining your questionnaire profile
              {imageAnalysis?.analysis_available ? " and experimental image analysis" : ""}.
            </p>
            <div className="dashboard-meta">
              <span className="badge" style={{ marginLeft: 0, textTransform: "capitalize" }}>
                {profile.estimated_skin_type} Skin
              </span>
              <span>Analyzed on {todayLabel}</span>
            </div>
          </div>
          <button className="button button-secondary" type="button" onClick={onRestart}>
            New Analysis
          </button>
        </div>

        <div className="overview-grid">
          <div className="overview-stat-card overview-stat--sage">
            <span className="overview-label">Skin Type</span>
            <strong className="overview-value" style={{ textTransform: "capitalize" }}>
              {profile.estimated_skin_type}
            </strong>
            <span className="overview-note">From questionnaire</span>
          </div>

          <div className="overview-stat-card overview-stat--lavender">
            <span className="overview-label">Sensitivity</span>
            <strong className="overview-value" style={{ textTransform: "capitalize" }}>
              {profile.sensitivity.level}
            </strong>
            <span className="overview-note">Guides active strength</span>
          </div>

          <div className="overview-stat-card overview-stat--peach">
            <span className="overview-label">Key Concerns</span>
            <strong className="overview-value">
              {profile.primary_concerns.length > 0
                ? `${profile.primary_concerns.length} Selected`
                : "General Care"}
            </strong>
            <span className="overview-note">
              {profile.primary_concerns.length > 0
                ? profile.primary_concerns.slice(0, 2).join(", ")
                : "Barrier & hydration"}
            </span>
          </div>

          <div className="overview-stat-card">
            <span className="overview-label">AI Image Estimate</span>
            <strong className="overview-value">
              {imageAnalysis?.analysis_available && predictedGrade !== undefined
                ? `Group ${predictedGrade}`
                : "Unavailable"}
            </strong>
            <span className="overview-note">
              {imageAnalysis?.analysis_available
                ? "Experimental estimate"
                : "Questionnaire used"}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Skin Profile & AI Image Analysis */}
      <div id="sec-analysis" className="dash-section">
        <div className="dashboard-grid">
          <div className="dash-card dash-card-soft">
            <span className="result-kicker">SKIN PROFILE (QUESTIONNAIRE)</span>
            <strong className="result-title" style={{ textTransform: "capitalize" }}>
              {profile.estimated_skin_type} Skin
            </strong>
            <p className="dash-copy">{profile.explanation}</p>
            <div className="profile-pills">
              <span className="profile-pill">Sensitivity: {profile.sensitivity.level}</span>
              <span className="profile-pill">
                Budget: {profile.budget_inr ? `≤₹${profile.budget_inr}` : "Any"}
              </span>
              {profile.primary_concerns.length > 0 ? (
                <span className="profile-pill">
                  Concerns: {profile.primary_concerns.join(", ")}
                </span>
              ) : null}
            </div>
            {profile.uncertainty_notes.length > 0 ? (
              <ul className="clean-list" style={{ marginTop: "10px" }}>
                {profile.uncertainty_notes.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="dash-card">
            <span className="result-kicker">AI IMAGE ANALYSIS (EXPERIMENTAL)</span>
            {imageAnalysis && imageAnalysis.analysis_available ? (
              <>
                <div className="ai-analysis-top">
                  {predictedProbPct !== null ? (
                    <CircularGradeRing
                      percentage={predictedProbPct}
                      label={`Group ${predictedGrade}`}
                    />
                  ) : null}
                  <div>
                    <strong className="result-title">{gradeMeta?.label}</strong>
                    <p className="dash-copy" style={{ marginBottom: 0 }}>
                      {gradeMeta?.meaning}
                    </p>
                  </div>
                </div>

                {imageAnalysis.class_probabilities ? (
                  <div className="prob-list">
                    {Object.entries(imageAnalysis.class_probabilities).map(([key, val]) => {
                      const pct = (val * 100).toFixed(1);
                      const label = key.replace("grade_", "Group ");
                      return (
                        <div key={key} className="prob-row">
                          <span>{label}</span>
                          <div className="prob-track" aria-hidden="true">
                            <div className="prob-fill" style={{ width: `${pct}%` }} />
                          </div>
                          <span>{pct}%</span>
                        </div>
                      );
                    })}
                  </div>
                ) : null}

                <p className="privacy-note" style={{ marginBottom: 0 }}>
                  Experimental research estimate only — not a medical diagnosis. Model
                  probabilities are uncalibrated and may vary with lighting or camera quality.
                </p>
              </>
            ) : (
              <>
                <strong className="result-title">Image model unavailable</strong>
                <p className="dash-copy">
                  {(imageAnalysis && imageAnalysis.analysis_explanation) ||
                    "PyTorch model checkpoint is not configured. Routine and product matching used your questionnaire responses."}
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 3. What Your Skin Analysis Means */}
      <div id="sec-meaning" className="dash-section">
        <div className="dash-card">
          <span className="result-kicker">WHAT YOUR SKIN ANALYSIS MEANS</span>
          <h3 className="section-heading">Simple, friendly takeaways</h3>
          <div className="meaning-list">
            {meaningCards.map((item, idx) => {
              const isOpen = openMeaning === idx;
              return (
                <div key={item.title} className="meaning-item">
                  <button
                    type="button"
                    className="meaning-btn"
                    aria-expanded={isOpen}
                    onClick={() => setOpenMeaning(isOpen ? null : idx)}
                  >
                    <span>{item.title}</span>
                    <span className="text-button" aria-hidden="true">
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen ? <p className="meaning-body">{item.body}</p> : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Skincare Routine (Tabbed Timeline) */}
      <div id="sec-routine" className="dash-section">
        <div className="dash-card">
          <div className="section-head-row">
            <div>
              <span className="result-kicker">YOUR PERSONALIZED ROUTINE</span>
              <h3 className="section-heading">Step-by-step daily care</h3>
            </div>
            <div className="tab-group" role="tablist" aria-label="Routine time of day">
              <button
                type="button"
                role="tab"
                aria-selected={routineTab === "morning"}
                className={`tab-btn${routineTab === "morning" ? " is-active" : ""}`}
                onClick={() => setRoutineTab("morning")}
              >
                ☀️ Morning
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={routineTab === "evening"}
                className={`tab-btn${routineTab === "evening" ? " is-active" : ""}`}
                onClick={() => setRoutineTab("evening")}
              >
                🌙 Evening
              </button>
            </div>
          </div>

          <RoutineTimeline
            steps={
              routineTab === "morning" ? routine.morning_routine : routine.evening_routine
            }
          />
        </div>
      </div>

      {/* 5. Ingredients (Recommended / Caution / Avoid) */}
      <div id="sec-ingredients" className="dash-section">
        <div className="section-head-block">
          <span className="result-kicker">INGREDIENT GUIDE</span>
          <h3 className="section-heading">Ingredients for your skin profile</h3>
        </div>

        <div className="ing-group">
          <p className="ing-group-label ing-group-label--green">Recommended</p>
          <div className="ingredient-grid">
            {routine.suggested_ingredients.map((item) => (
              <IngredientCard key={item.key} item={item} variant="recommended" />
            ))}
          </div>
        </div>

        {cautionItems.length > 0 ? (
          <div className="ing-group">
            <p className="ing-group-label ing-group-label--amber">Use With Caution</p>
            <div className="ingredient-grid">
              {cautionItems.map((item) => (
                <IngredientCard key={item.key} item={item} variant="caution" />
              ))}
            </div>
          </div>
        ) : null}

        {avoidItems.length > 0 ? (
          <div className="ing-group">
            <p className="ing-group-label ing-group-label--red">Avoid</p>
            <div className="ingredient-grid">
              {avoidItems.map((item) => (
                <IngredientCard key={item.key} item={item} variant="avoid" />
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* 6. Indian Product Recommendations (Filter Tabs + Responsive Grid) */}
      <div id="sec-products" className="dash-section">
        <div className="section-head-block">
          <span className="result-kicker">INDIAN PRODUCT RECOMMENDATIONS</span>
          <h3 className="section-heading">Curated matches for your skin &amp; budget</h3>
          <p className="dash-copy">
            {products.empty_reason
              ? products.empty_reason
              : `Matched from ${products.catalogue_count} curated Indian products${
                  products.budget_inr ? ` within ₹${products.budget_inr}` : ""
                }.`}
          </p>
        </div>

        {nonEmptyCategories.length > 0 ? (
          <>
            <div className="filter-tabs" role="tablist" aria-label="Product categories">
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === "all"}
                className={`filter-tab${selectedCategory === "all" ? " is-active" : ""}`}
                onClick={() => setSelectedCategory("all")}
              >
                All Products ({nonEmptyCategories.reduce((acc, g) => acc + g.products.length, 0)})
              </button>
              {nonEmptyCategories.map((group) => (
                <button
                  key={group.category}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === group.category}
                  className={`filter-tab${selectedCategory === group.category ? " is-active" : ""}`}
                  onClick={() => setSelectedCategory(group.category)}
                >
                  {group.category} ({group.products.length})
                </button>
              ))}
            </div>

            <div className="product-grid">
              {visibleProducts.map((prod) => (
                <ProductCard
                  key={prod.id}
                  product={prod}
                  categoryLabel={prod._categoryLabel}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="dash-card dash-card-soft">
            <p className="dash-copy" style={{ marginBottom: 0 }}>
              {products.empty_reason ||
                "No matching products were found for your current budget and allergy filters. Try adjusting your budget in the questionnaire."}
            </p>
          </div>
        )}

        <Disclaimer text={products.disclaimer} />
      </div>

      {/* 7. Safety & Disclaimer */}
      <div className="dash-card dash-card-soft">
        <span className="result-kicker">TRANSPARENCY &amp; SAFETY</span>
        <Disclaimer text={routine.disclaimer} />
      </div>

      <div className="nav-row">
        <button
          className="button button-secondary"
          type="button"
          onClick={onBackToQuestionnaire}
        >
          ← Edit Answers
        </button>
        <button className="button button-primary" type="button" onClick={onRestart}>
          Start New Analysis
        </button>
      </div>
    </section>
  );
}
