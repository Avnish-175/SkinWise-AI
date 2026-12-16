import { useState } from "react";
import Disclaimer from "../components/Disclaimer";
import IngredientCard from "../components/IngredientCard";
import ProductCard from "../components/ProductCard";
import {
  BottleIcon,
  DropletIcon,
  ShieldIcon,
  SunIcon,
  WalletIcon,
} from "../components/SkincareIcons";

const GRADE_SCALE = [
  { grade: 0, label: "Grade 0", desc: "Minimal visible spots" },
  { grade: 1, label: "Grade 1", desc: "Mild visible spots" },
  { grade: 2, label: "Grade 2", desc: "Moderate visible spots" },
  { grade: 3, label: "Grade 3", desc: "More visible spots" },
];

function capitalize(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function getStepIcon(stepName) {
  const lower = stepName.toLowerCase();
  if (lower.includes("sunscreen")) return <SunIcon size={16} />;
  if (lower.includes("cleanser")) return <BottleIcon size={16} />;
  return <DropletIcon size={16} />;
}

function CircularGauge({ percent }) {
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="circular-gauge" aria-label={`Top model probability ${clamped.toFixed(1)}%`}>
      <svg width="76" height="76" viewBox="0 0 76 76">
        <circle cx="38" cy="38" r={radius} fill="none" stroke="#dcd8e6" strokeWidth="7" />
        <circle
          cx="38"
          cy="38"
          r={radius}
          fill="none"
          stroke="#789b83"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="circular-gauge-label">{clamped.toFixed(0)}%</span>
    </div>
  );
}

function InteractiveRoutinePanel({ routine }) {
  const [activeTab, setActiveTab] = useState("morning");
  const [completed, setCompleted] = useState({});
  const [openKey, setOpenKey] = useState(null);

  const steps = activeTab === "morning" ? routine.morning_routine : routine.evening_routine;
  const cardClass = activeTab === "morning" ? "dash-card-morning" : "dash-card-evening";
  const defaultFreq = activeTab === "morning" ? "Daily AM" : "Daily PM";

  const toggleDone = (key) => {
    setCompleted((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div id="sec-routine" className={`dash-card ${cardClass} section-block`}>
      <span className="result-kicker">RECOMMENDED SKINCARE ROUTINE</span>
      <div className="tab-row" role="tablist" aria-label="Routine time of day">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "morning"}
          className="tab-btn"
          onClick={() => setActiveTab("morning")}
        >
          Morning Routine ({routine.morning_routine.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "evening"}
          className="tab-btn"
          onClick={() => setActiveTab("evening")}
        >
          Evening Routine ({routine.evening_routine.length})
        </button>
      </div>

      <div className="timeline-list" role="tabpanel">
        {steps.map((step, idx) => {
          const stepKey = `${activeTab}-${idx}`;
          const isOpen = openKey === stepKey;
          const isDone = Boolean(completed[stepKey]);
          const freqLabel = step.step.toLowerCase().includes("targeted")
            ? "2–3 evenings/week"
            : defaultFreq;
          return (
            <div
              key={stepKey}
              className={`routine-step-item ${isDone ? "step-done" : ""}`}
            >
              <div className="routine-step-btn" style={{ cursor: "default" }}>
                <span className="step-left">
                  <input
                    type="checkbox"
                    className="step-check"
                    checked={isDone}
                    aria-label={`Mark ${step.step} completed`}
                    onChange={() => toggleDone(stepKey)}
                  />
                  <span className="step-icon-box">{getStepIcon(step.step)}</span>
                  <span>
                    <span className="routine-step-title">
                      {step.step}
                      <span className="step-freq-pill">{freqLabel}</span>
                    </span>
                    <span className="routine-step-guide">{step.guidance}</span>
                  </span>
                </span>
                <button
                  type="button"
                  className="text-button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenKey(isOpen ? null : stepKey)}
                >
                  {isOpen ? "Hide why" : "Why?"}
                </button>
              </div>
              {isOpen ? <div className="routine-step-reason">{step.reason}</div> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function ResultsDashboard({ results, onBackToQuestionnaire, onRestart }) {
  const [showMeaningMore, setShowMeaningMore] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All Products");

  if (!results) return null;

  const { imageAnalysis, profile, routine, products } = results;
  const skinLabel = `${capitalize(profile.estimated_skin_type)} Skin`;
  const todayLabel = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const nonEmptyGroups = products.categories.filter((g) => g.products.length > 0);
  const allMatchedProducts = nonEmptyGroups.flatMap((g) => g.products);
  const matchedCount = allMatchedProducts.length;

  const categoryTabs = ["All Products", ...nonEmptyGroups.map((g) => g.category)];
  const displayedProducts =
    selectedCategory === "All Products"
      ? allMatchedProducts
      : (nonEmptyGroups.find((g) => g.category === selectedCategory)?.products || []);

  const avoidIngredients = routine.cautious_ingredients.filter((item) =>
    item.recommendation_reason.toLowerCase().includes("excluded")
  );
  const cautionIngredients = routine.cautious_ingredients.filter(
    (item) => !item.recommendation_reason.toLowerCase().includes("excluded")
  );

  const predictedInfo =
    imageAnalysis && imageAnalysis.analysis_available
      ? GRADE_SCALE.find((g) => g.grade === imageAnalysis.predicted_grade)
      : null;

  const topProbPct =
    imageAnalysis &&
    imageAnalysis.analysis_available &&
    imageAnalysis.class_probabilities
      ? Number(
          (imageAnalysis.class_probabilities[`grade_${imageAnalysis.predicted_grade}`] || 0) * 100
        )
      : 0;

  return (
    <section className="panel anim-enter" aria-label="Step 4: Skin Analysis Results Dashboard">
      {/* Sticky Section Navigation */}
      <nav className="sticky-nav" aria-label="Results sections">
        <a href="#sec-overview">Overview</a>
        <a href="#sec-ai">AI Analysis</a>
        <a href="#sec-meaning">What It Means</a>
        <a href="#sec-routine">Routine</a>
        <a href="#sec-ingredients">Ingredients</a>
        <a href="#sec-products">Products</a>
        <a href="#sec-safety">Safety</a>
      </nav>

      {/* 1. Results Header */}
      <div id="sec-overview" className="dashboard-header">
        <div>
          <h2>Your Skin, Understood.</h2>
          <p className="dashboard-sub">
            Personalized insights to help you care for your skin.
          </p>
          <div className="dashboard-meta">
            <span className="skin-badge">{skinLabel}</span>
            <span>Analyzed on {todayLabel}</span>
          </div>
        </div>
        <button className="button button-secondary" type="button" onClick={onRestart}>
          New Analysis
        </button>
      </div>

      {/* 2. Top Grid: Visual Skin Profile + AI Skin Analysis */}
      <div className="dashboard-grid">
        <div className="dash-card dash-card-sage">
          <span className="result-kicker">SKIN PROFILE (QUESTIONNAIRE)</span>
          <div className="profile-visual-grid">
            <div className="profile-stat">
              <span className="stat-icon"><DropletIcon /></span>
              <span>
                <span className="stat-label">Skin Type</span>
                <span className="stat-value">{skinLabel}</span>
              </span>
            </div>
            <div className="profile-stat">
              <span className="stat-icon"><ShieldIcon /></span>
              <span>
                <span className="stat-label">Sensitivity</span>
                <span className="stat-value">{capitalize(profile.sensitivity.level)}</span>
              </span>
            </div>
            <div className="profile-stat">
              <span className="stat-icon"><WalletIcon /></span>
              <span>
                <span className="stat-label">Budget</span>
                <span className="stat-value">
                  {profile.budget_inr ? `Up to ₹${profile.budget_inr}` : "No fixed budget"}
                </span>
              </span>
            </div>
            <div className="profile-stat">
              <span className="stat-icon"><SunIcon /></span>
              <span>
                <span className="stat-label">Concerns</span>
                <span className="stat-value">
                  {profile.primary_concerns.length > 0
                    ? profile.primary_concerns.map((c) => c.replace("_", " ")).join(", ")
                    : "General care"}
                </span>
              </span>
            </div>
          </div>
          {profile.uncertainty_notes.length > 0 ? (
            <ul className="clean-list" style={{ marginTop: "10px" }}>
              {profile.uncertainty_notes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          ) : null}
        </div>

        <div id="sec-ai" className="dash-card dash-card-lavender">
          <span className="result-kicker">AI SKIN ANALYSIS (EXPERIMENTAL)</span>
          {imageAnalysis && imageAnalysis.analysis_available ? (
            <>
              <div className="ai-top-row">
                <CircularGauge percent={topProbPct} />
                <div>
                  <strong className="result-title" style={{ marginBottom: "2px" }}>
                    {predictedInfo ? predictedInfo.desc : `Grade ${imageAnalysis.predicted_grade}`}
                  </strong>
                  <span style={{ fontSize: "12px", color: "#7b857d" }}>
                    Experimental model estimate: Grade {imageAnalysis.predicted_grade} of 3
                  </span>
                </div>
              </div>

              <div className="grade-scale" aria-label="4-level visual grade scale">
                {GRADE_SCALE.map((g) => (
                  <div
                    key={g.grade}
                    className={`grade-step ${
                      g.grade === imageAnalysis.predicted_grade ? "active" : ""
                    }`}
                  >
                    <div>{g.label}</div>
                  </div>
                ))}
              </div>

              {imageAnalysis.class_probabilities ? (
                <div className="prob-list">
                  {Object.entries(imageAnalysis.class_probabilities).map(([key, val]) => {
                    const pct = (val * 100).toFixed(1);
                    const label = key.replace("grade_", "Grade ");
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

              <p className="privacy-note">
                Experimental research estimate only. Model probabilities are uncalibrated and
                cannot diagnose a medical condition.
              </p>
            </>
          ) : (
            <>
              <strong className="result-title">Model analysis unavailable</strong>
              <p style={{ fontSize: "13px" }}>
                {(imageAnalysis && imageAnalysis.analysis_explanation) ||
                  "PyTorch model checkpoint is not configured. Routine and product matching used your questionnaire responses."}
              </p>
            </>
          )}
        </div>
      </div>

      {/* 3. What Your Skin Analysis Means */}
      <div id="sec-meaning" className="dash-card section-block">
        <span className="result-kicker">WHAT YOUR SKIN ANALYSIS MEANS</span>
        <p style={{ fontSize: "13px", color: "#303a34", marginBottom: "8px" }}>
          {imageAnalysis && imageAnalysis.analysis_available
            ? `Your photo aligned most closely with ${
                predictedInfo ? predictedInfo.desc.toLowerCase() : `Grade ${imageAnalysis.predicted_grade}`
              }. Meanwhile, your ${skinLabel.toLowerCase()} and ${profile.sensitivity.level} sensitivity come from your questionnaire answers.`
            : `Your personalized plan below is built from your questionnaire responses (${skinLabel}, ${profile.sensitivity.level} sensitivity).`}
        </p>
        <button
          type="button"
          className="text-button"
          aria-expanded={showMeaningMore}
          onClick={() => setShowMeaningMore((prev) => !prev)}
        >
          {showMeaningMore ? "Show less" : "Learn more about how to use this"}
        </button>
        {showMeaningMore ? (
          <div className="details-drawer">
            <p>
              <strong>Focus on consistency:</strong> Gentle cleansing, daily moisturizing, and
              morning sunscreen form the foundation of healthy skin care.
            </p>
            <p>
              <strong>What the model cannot tell:</strong> The image model cannot measure
              hydration, skin type, or sensitivity, and it is not a medical diagnosis.
            </p>
          </div>
        ) : null}
      </div>

      {/* 4. Interactive AM/PM Skincare Routine */}
      <InteractiveRoutinePanel routine={routine} />

      {/* 5. Ingredients (Recommended, Use With Caution, Avoid) */}
      <div id="sec-ingredients" className="section-block">
        <span className="result-kicker">RECOMMENDED INGREDIENTS</span>
        <div className="ingredient-grid">
          {routine.suggested_ingredients.map((item) => (
            <IngredientCard key={item.key} item={item} tier="recommended" />
          ))}
        </div>

        {cautionIngredients.length > 0 ? (
          <div style={{ marginTop: "14px" }}>
            <span className="result-kicker">USE WITH CAUTION</span>
            <div className="ingredient-grid">
              {cautionIngredients.map((item) => (
                <IngredientCard key={item.key} item={item} tier="caution" />
              ))}
            </div>
          </div>
        ) : null}

        {avoidIngredients.length > 0 ? (
          <div style={{ marginTop: "14px" }}>
            <span className="result-kicker">AVOID (REPORTED SENSITIVITIES)</span>
            <div className="ingredient-grid">
              {avoidIngredients.map((item) => (
                <IngredientCard key={item.key} item={item} tier="avoid" />
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* 6. Indian Product Recommendations (Responsive Grid + Category Tabs) */}
      <div id="sec-products" className="section-block">
        <span className="result-kicker">INDIAN PRODUCT RECOMMENDATIONS</span>
        <p style={{ fontSize: "13px", color: "#7b857d", marginBottom: "8px" }}>
          {matchedCount === 0
            ? products.empty_reason ||
              "No catalogue products matched your current budget and sensitivity filters."
            : `Showing ${matchedCount} matched product${matchedCount === 1 ? "" : "s"} from our ${
                products.catalogue_count
              }-product Indian catalogue${
                products.budget_inr ? ` (within ₹${products.budget_inr})` : ""
              }.`}
        </p>

        {nonEmptyGroups.length > 1 ? (
          <div className="filter-row" role="tablist" aria-label="Product category filter">
            {categoryTabs.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                className="tab-btn"
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        ) : null}

        {displayedProducts.length > 0 ? (
          <div className="product-grid-responsive">
            {displayedProducts.map((prod) => (
              <ProductCard
                key={prod.id}
                product={prod}
                budgetInr={products.budget_inr}
              />
            ))}
          </div>
        ) : null}

        <Disclaimer text={products.disclaimer} />
      </div>

      {/* 7. Safety & Disclaimer */}
      <div id="sec-safety" className="dash-card dash-card-sage">
        <span className="result-kicker">IMPORTANT PRECAUTIONS &amp; DISCLAIMERS</span>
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
