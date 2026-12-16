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

function InteractiveRoutinePanel({ routine }) {
  const [activeTab, setActiveTab] = useState("morning");
  const [completed, setCompleted] = useState({});
  const [openKey, setOpenKey] = useState(null);

  const steps = activeTab === "morning" ? routine.morning_routine : routine.evening_routine;
  const cardClass = activeTab === "morning" ? "dash-card-morning" : "dash-card-evening";

  const toggleDone = (key) => {
    setCompleted((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className={`dash-card ${cardClass} section-block`}>
      <span className="result-kicker">INTERACTIVE SKINCARE ROUTINE</span>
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
                    <span className="routine-step-title">{step.step}</span>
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
  const [showAiExplainer, setShowAiExplainer] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");

  if (!results) return null;

  const { imageAnalysis, profile, routine, products } = results;
  const skinLabel = `${capitalize(profile.estimated_skin_type)} Skin`;
  const todayLabel = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const matchedCount = products.categories.reduce(
    (sum, group) => sum + group.products.length,
    0
  );

  const categoryNames = ["All", ...products.categories.map((g) => g.category)];
  const visibleGroups =
    selectedCategory === "All"
      ? products.categories
      : products.categories.filter((g) => g.category === selectedCategory);

  const predictedInfo =
    imageAnalysis && imageAnalysis.analysis_available
      ? GRADE_SCALE.find((g) => g.grade === imageAnalysis.predicted_grade)
      : null;

  return (
    <section className="panel anim-enter" aria-label="Step 4: Skin Analysis Results Dashboard">
      {/* 1. Results Header */}
      <div className="dashboard-header">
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

        <div className="dash-card dash-card-lavender">
          <span className="result-kicker">AI SKIN ANALYSIS</span>
          {imageAnalysis && imageAnalysis.analysis_available ? (
            <>
              <strong className="result-title">
                {predictedInfo ? predictedInfo.desc : `Grade ${imageAnalysis.predicted_grade}`}
              </strong>
              <p style={{ fontSize: "12px", color: "#7b857d", marginBottom: "8px" }}>
                Experimental model estimate: Grade {imageAnalysis.predicted_grade} of 3
              </p>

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

              <button
                type="button"
                className="text-button"
                aria-expanded={showAiExplainer}
                onClick={() => setShowAiExplainer((prev) => !prev)}
              >
                {showAiExplainer ? "Hide explanation" : "What does this mean?"}
              </button>

              {showAiExplainer ? (
                <div className="details-drawer">
                  The AI model compares your uploaded image with patterns it learned during
                  training and estimates which visual grade is most likely. It cannot infer
                  skin type, sensitivity, hydration, or diagnose a medical condition.
                </div>
              ) : null}

              <p className="privacy-note">
                Experimental research estimate only. Not a medical diagnosis. Model
                probabilities are uncalibrated and may be unreliable outside the training data.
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

      {/* 3. Interactive AM/PM Skincare Routine */}
      <InteractiveRoutinePanel routine={routine} />

      {/* 4. Suggested Ingredients */}
      <div className="section-block">
        <span className="result-kicker">SUGGESTED INGREDIENTS</span>
        <div className="ingredient-grid">
          {routine.suggested_ingredients.map((item) => (
            <IngredientCard key={item.key} item={item} />
          ))}
        </div>

        {routine.cautious_ingredients.length > 0 ? (
          <div style={{ marginTop: "14px" }}>
            <span className="result-kicker">APPROACH CAUTIOUSLY / EXCLUDED</span>
            <div className="ingredient-grid">
              {routine.cautious_ingredients.map((item) => (
                <IngredientCard key={item.key} item={item} isCaution />
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* 5. Indian Product Recommendations with Category Filters */}
      <div className="section-block">
        <span className="result-kicker">INDIAN PRODUCT RECOMMENDATIONS</span>
        <p style={{ fontSize: "13px", color: "#7b857d", marginBottom: "8px" }}>
          {products.empty_reason
            ? products.empty_reason
            : `Showing ${matchedCount} matched product${matchedCount === 1 ? "" : "s"} from our ${
                products.catalogue_count
              }-product Indian catalogue${
                products.budget_inr ? ` (within ₹${products.budget_inr})` : ""
              }.`}
        </p>

        {products.categories.length > 1 ? (
          <div className="filter-row" role="group" aria-label="Filter products by category">
            {categoryNames.map((cat) => (
              <button
                key={cat}
                type="button"
                className="filter-btn"
                aria-pressed={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        ) : null}

        {visibleGroups.map((group) => (
          <div key={group.category} style={{ marginBottom: "14px" }}>
            <span className="category-header">{group.category}</span>
            {group.products.length > 0 ? (
              <div className="product-carousel">
                {group.products.map((prod) => (
                  <ProductCard
                    key={prod.id}
                    product={prod}
                    budgetInr={products.budget_inr}
                  />
                ))}
              </div>
            ) : (
              <p className="privacy-note">
                {group.empty_message || "No matching products found in this category."}
              </p>
            )}
          </div>
        ))}
        <Disclaimer text={products.disclaimer} />
      </div>

      {/* 6. Safety & Disclaimer */}
      <div className="dash-card dash-card-sage">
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
