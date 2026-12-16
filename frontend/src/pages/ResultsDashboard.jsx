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

// These are the standard categories supported by the current recommendation flow.
// Include categories returned by the backend as well, so future catalogue additions appear automatically.
const STANDARD_PRODUCT_CATEGORIES = [
  "Gentle cleansers",
  "Moisturizers",
  "Sunscreens (SPF 30+)",
  "Serums",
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

  const toggleDone = (key) => setCompleted((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className={`dash-card ${cardClass} section-block routine-panel`}>
      <span className="result-kicker">INTERACTIVE SKINCARE ROUTINE</span>
      <div className="tab-row" role="tablist" aria-label="Routine time of day">
        <button type="button" role="tab" aria-selected={activeTab === "morning"} className="tab-btn" onClick={() => setActiveTab("morning")}>
          Morning Routine ({routine.morning_routine.length})
        </button>
        <button type="button" role="tab" aria-selected={activeTab === "evening"} className="tab-btn" onClick={() => setActiveTab("evening")}>
          Evening Routine ({routine.evening_routine.length})
        </button>
      </div>
      <div className="timeline-list" role="tabpanel">
        {steps.map((step, idx) => {
          const stepKey = `${activeTab}-${idx}`;
          const isOpen = openKey === stepKey;
          const isDone = Boolean(completed[stepKey]);
          return (
            <div key={stepKey} className={`routine-step-item ${isDone ? "step-done" : ""}`}>
              <div className="routine-step-btn" style={{ cursor: "default" }}>
                <span className="step-left">
                  <input type="checkbox" className="step-check" checked={isDone} aria-label={`Mark ${step.step} completed`} onChange={() => toggleDone(stepKey)} />
                  <span className="step-icon-box">{getStepIcon(step.step)}</span>
                  <span>
                    <span className="routine-step-title">{step.step}</span>
                    <span className="routine-step-guide">{step.guidance}</span>
                  </span>
                </span>
                <button type="button" className="text-button" aria-expanded={isOpen} onClick={() => setOpenKey(isOpen ? null : stepKey)}>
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
  const todayLabel = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const matchedCount = products.categories.reduce((sum, group) => sum + group.products.length, 0);

  const categoryNames = [
    "All",
    ...new Set([
      ...STANDARD_PRODUCT_CATEGORIES,
      ...products.categories.map((group) => group.category),
    ]),
  ];
  const groupByCategory = new Map(products.categories.map((group) => [group.category, group]));
  const visibleCategories = selectedCategory === "All" ? categoryNames.slice(1) : [selectedCategory];

  const predictedInfo = imageAnalysis && imageAnalysis.analysis_available
    ? GRADE_SCALE.find((g) => g.grade === imageAnalysis.predicted_grade)
    : null;

  return (
    <section className="panel anim-enter results-dashboard" aria-label="Step 4: Skin Analysis Results Dashboard">
      <div className="dashboard-header">
        <div className="dashboard-heading">
          <h2>Your Skin, Understood.</h2>
          <p className="dashboard-sub">Personalized insights to help you care for your skin.</p>
          <div className="dashboard-meta">
            <span className="skin-badge">{skinLabel}</span>
            <span>Analyzed on {todayLabel}</span>
          </div>
        </div>
        <button className="button button-secondary" type="button" onClick={onRestart}>New Analysis</button>
      </div>

      <div className="dashboard-grid">
        <div className="dash-card dash-card-sage">
          <span className="result-kicker">SKIN PROFILE (QUESTIONNAIRE)</span>
          <div className="profile-visual-grid">
            <div className="profile-stat"><span className="stat-icon"><DropletIcon /></span><span><span className="stat-label">Skin Type</span><span className="stat-value">{skinLabel}</span></span></div>
            <div className="profile-stat"><span className="stat-icon"><ShieldIcon /></span><span><span className="stat-label">Sensitivity</span><span className="stat-value">{capitalize(profile.sensitivity.level)}</span></span></div>
            <div className="profile-stat"><span className="stat-icon"><WalletIcon /></span><span><span className="stat-label">Budget</span><span className="stat-value">{profile.budget_inr ? `Up to ₹${profile.budget_inr}` : "No fixed budget"}</span></span></div>
            <div className="profile-stat"><span className="stat-icon"><SunIcon /></span><span><span className="stat-label">Concerns</span><span className="stat-value">{profile.primary_concerns.length > 0 ? profile.primary_concerns.map((c) => c.replace("_", " ")).join(", ") : "General care"}</span></span></div>
          </div>
          {profile.uncertainty_notes.length > 0 ? <ul className="clean-list profile-notes">{profile.uncertainty_notes.map((note, idx) => <li key={idx}>{note}</li>)}</ul> : null}
        </div>

        <div className="dash-card dash-card-lavender">
          <span className="result-kicker">AI SKIN ANALYSIS</span>
          {imageAnalysis && imageAnalysis.analysis_available ? (
            <>
              <strong className="result-title">{predictedInfo ? predictedInfo.desc : `Grade ${imageAnalysis.predicted_grade}`}</strong>
              <p className="analysis-caption">Experimental model estimate: Grade {imageAnalysis.predicted_grade} of 3</p>
              <div className="grade-scale" aria-label="4-level visual grade scale">
                {GRADE_SCALE.map((g) => <div key={g.grade} className={`grade-step ${g.grade === imageAnalysis.predicted_grade ? "active" : ""}`}><div>{g.label}</div></div>)}
              </div>
              {imageAnalysis.class_probabilities ? (
                <div className="prob-list">
                  {Object.entries(imageAnalysis.class_probabilities).map(([key, val]) => {
                    const pct = (val * 100).toFixed(1);
                    return <div key={key} className="prob-row"><span>{key.replace("grade_", "Grade ")}</span><div className="prob-track" aria-hidden="true"><div className="prob-fill" style={{ width: `${pct}%` }} /></div><span>{pct}%</span></div>;
                  })}
                </div>
              ) : null}
              <button type="button" className="text-button" aria-expanded={showAiExplainer} onClick={() => setShowAiExplainer((prev) => !prev)}>{showAiExplainer ? "Hide explanation" : "What does this mean?"}</button>
              {showAiExplainer ? <div className="details-drawer">The AI model compares your uploaded image with patterns it learned during training and estimates which visual grade is most likely. It cannot infer skin type, sensitivity, hydration, or diagnose a medical condition.</div> : null}
              <p className="privacy-note">Experimental research estimate only. Not a medical diagnosis. Model probabilities are uncalibrated and may be unreliable outside the training data.</p>
            </>
          ) : (
            <>
              <strong className="result-title">Model analysis unavailable</strong>
              <p className="analysis-caption">{(imageAnalysis && imageAnalysis.analysis_explanation) || "PyTorch model checkpoint is not configured. Routine and product matching used your questionnaire responses."}</p>
            </>
          )}
        </div>
      </div>

      <InteractiveRoutinePanel routine={routine} />

      <div className="section-block">
        <span className="result-kicker">SUGGESTED INGREDIENTS</span>
        <div className="ingredient-grid">
          {routine.suggested_ingredients.map((item) => <IngredientCard key={item.key} item={item} />)}
        </div>
        {routine.cautious_ingredients.length > 0 ? (
          <div className="caution-section">
            <span className="result-kicker">APPROACH CAUTIOUSLY / EXCLUDED</span>
            <div className="ingredient-grid">{routine.cautious_ingredients.map((item) => <IngredientCard key={item.key} item={item} isCaution />)}</div>
          </div>
        ) : null}
      </div>

      <div className="section-block product-discovery">
        <span className="result-kicker">INDIAN PRODUCT RECOMMENDATIONS</span>
        <p className="product-summary">
          {products.empty_reason ? products.empty_reason : `Showing ${matchedCount} matched product${matchedCount === 1 ? "" : "s"} from our ${products.catalogue_count}-product Indian catalogue${products.budget_inr ? ` (within ₹${products.budget_inr})` : ""}.`}
        </p>

        <div className="filter-row" role="group" aria-label="Filter products by category">
          {categoryNames.map((cat) => (
            <button key={cat} type="button" className="filter-btn" aria-pressed={selectedCategory === cat} onClick={() => setSelectedCategory(cat)}>
              {cat}
            </button>
          ))}
        </div>

        {visibleCategories.map((category) => {
          const group = groupByCategory.get(category);
          return (
            <div key={category} className="product-category-section">
              <span className="category-header">{category}</span>
              {group && group.products.length > 0 ? (
                <div className="product-carousel">
                  {group.products.map((prod) => <ProductCard key={prod.id} product={prod} budgetInr={products.budget_inr} />)}
                </div>
              ) : (
                <div className="category-empty-state">
                  <span className="empty-state-icon">✦</span>
                  <strong>No matched products in this category yet</strong>
                  <p>There are no products to show for this category with your current preferences. Try another category or adjust your budget and sensitivity answers.</p>
                </div>
              )}
            </div>
          );
        })}
        <Disclaimer text={products.disclaimer} />
      </div>

      <div className="dash-card dash-card-sage safety-panel">
        <span className="result-kicker">TRANSPARENCY &amp; SAFETY</span>
        <Disclaimer text={routine.disclaimer} />
      </div>

      <div className="nav-row results-actions">
        <button className="button button-secondary" type="button" onClick={onBackToQuestionnaire}>← Edit Answers</button>
        <button className="button button-primary" type="button" onClick={onRestart}>Start New Analysis</button>
      </div>
    </section>
  );
}
