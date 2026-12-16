import { useState } from "react";
import Disclaimer from "../components/Disclaimer";
import IngredientCard from "../components/IngredientCard";
import ProductCard from "../components/ProductCard";

const GRADE_LABELS = {
  0: "Group 0 (minimal visible spots)",
  1: "Group 1 (mild visible spots)",
  2: "Group 2 (moderate visible spots)",
  3: "Group 3 (more pronounced visible spots)",
};

function RoutineCard({ title, steps }) {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <div className="dash-card">
      <span className="result-kicker">{title}</span>
      {steps.map((step, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={idx} className="routine-step-item">
            <button
              type="button"
              className="routine-step-btn"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
            >
              <span>
                <span className="routine-step-title">{step.step}</span>
                <span className="routine-step-guide">{step.guidance}</span>
              </span>
              <span className="text-button" aria-hidden="true">
                {isOpen ? "−" : "+"}
              </span>
            </button>
            {isOpen ? <div className="routine-step-reason">{step.reason}</div> : null}
          </div>
        );
      })}
    </div>
  );
}

export default function ResultsDashboard({ results, onBackToQuestionnaire, onRestart }) {
  if (!results) return null;

  const { imageAnalysis, profile, routine, products } = results;
  const todayLabel = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <section className="panel anim-enter" aria-label="Step 4: Skin Analysis Results Dashboard">
      {/* 1. Compact Results Header */}
      <div className="dashboard-header">
        <div>
          <h2>Your Skin Analysis</h2>
          <p className="dashboard-sub">
            Your personalized skincare insights and recommendations.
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

      {/* 2. Top Grid: Skin Profile + AI Skin Analysis */}
      <div className="dashboard-grid">
        <div className="dash-card dash-card-soft">
          <span className="result-kicker">SKIN PROFILE (QUESTIONNAIRE)</span>
          <strong className="result-title">{profile.estimated_skin_type}</strong>
          <p style={{ fontSize: "13px", marginBottom: "8px" }}>{profile.explanation}</p>
          <div className="profile-pills">
            <span className="profile-pill">Sensitivity: {profile.sensitivity.level}</span>
            {profile.budget_inr ? (
              <span className="profile-pill">Budget: ≤₹{profile.budget_inr}</span>
            ) : (
              <span className="profile-pill">Budget: Any</span>
            )}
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
          <span className="result-kicker">AI SKIN ANALYSIS</span>
          {imageAnalysis && imageAnalysis.analysis_available ? (
            <>
              <strong className="result-title">
                {GRADE_LABELS[imageAnalysis.predicted_grade] ||
                  `Grade ${imageAnalysis.predicted_grade}`}
              </strong>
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

      {/* 3. Morning & Evening Routine Cards */}
      <div className="dashboard-grid">
        <RoutineCard title="MORNING ROUTINE" steps={routine.morning_routine} />
        <RoutineCard title="EVENING ROUTINE" steps={routine.evening_routine} />
      </div>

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

      {/* 5. Indian Product Recommendations (Category Carousels) */}
      <div className="section-block">
        <span className="result-kicker">INDIAN PRODUCT RECOMMENDATIONS (DATABASE)</span>
        <p style={{ fontSize: "13px", color: "var(--muted)", marginBottom: "10px" }}>
          {products.empty_reason
            ? products.empty_reason
            : `Matched from ${products.catalogue_count} curated Indian products${
                products.budget_inr ? ` within ₹${products.budget_inr}` : ""
              }.`}
        </p>

        {products.categories.map((group) => (
          <div key={group.category} style={{ marginBottom: "14px" }}>
            <p className="sub-label">{group.category}</p>
            {group.products.length > 0 ? (
              <div className="product-carousel">
                {group.products.map((prod) => (
                  <ProductCard key={prod.id} product={prod} />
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
