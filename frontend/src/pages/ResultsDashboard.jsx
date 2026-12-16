import Disclaimer from "../components/Disclaimer";
import IngredientCard from "../components/IngredientCard";
import ProductCard from "../components/ProductCard";

const GRADE_LABELS = {
  0: "Group 0 (minimal visible spots)",
  1: "Group 1 (mild visible spots)",
  2: "Group 2 (moderate visible spots)",
  3: "Group 3 (more pronounced visible spots)",
};

export default function ResultsDashboard({ results, onBackToQuestionnaire, onRestart }) {
  if (!results) return null;

  const { imageAnalysis, profile, routine, products } = results;

  return (
    <section className="panel" aria-label="Step 4: Personalized results dashboard">
      {/* A. Skin Profile */}
      <div className="result-card">
        <span className="result-kicker">A. QUESTIONNAIRE SKIN PROFILE</span>
        <strong className="result-title">
          {profile.estimated_skin_type} (Sensitivity: {profile.sensitivity.level})
        </strong>
        <p>{profile.explanation}</p>
        {profile.primary_concerns.length > 0 ? (
          <p>
            <strong>Primary concerns:</strong> {profile.primary_concerns.join(", ")}
          </p>
        ) : null}
        {profile.uncertainty_notes.length > 0 ? (
          <ul className="clean-list">
            {profile.uncertainty_notes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        ) : null}
      </div>

      {/* B. Image Analysis */}
      <div className="result-card">
        <span className="result-kicker">B. PYTORCH IMAGE ANALYSIS (EXPERIMENTAL)</span>
        {imageAnalysis && imageAnalysis.analysis_available ? (
          <>
            <strong className="result-title">
              {GRADE_LABELS[imageAnalysis.predicted_grade] ||
                `Grade ${imageAnalysis.predicted_grade}`}
            </strong>
            <p>{imageAnalysis.analysis_explanation}</p>
            {imageAnalysis.class_probabilities ? (
              <p>
                <strong>Model outputs:</strong>{" "}
                {Object.entries(imageAnalysis.class_probabilities)
                  .map(([k, v]) => `${k}: ${(v * 100).toFixed(1)}%`)
                  .join(" · ")}
              </p>
            ) : null}
            <p className="privacy-note">
              Experimental AI-assisted visual estimate only—not a medical diagnosis or
              clinical certainty.
            </p>
          </>
        ) : (
          <>
            <strong className="result-title">Model analysis unavailable</strong>
            <p>
              {(imageAnalysis && imageAnalysis.analysis_explanation) ||
                "PyTorch model checkpoint is not configured. Routine and product matching still used your questionnaire responses."}
            </p>
          </>
        )}
      </div>

      {/* C. Personalized Routine */}
      <div className="result-card">
        <span className="result-kicker">C. PERSONALIZED SKINCARE ROUTINE</span>
        <p className="sub-label">Morning Routine</p>
        <ul className="clean-list">
          {routine.morning_routine.map((step, idx) => (
            <li key={idx}>
              <strong>{step.step}:</strong> {step.guidance} ({step.reason})
            </li>
          ))}
        </ul>

        <p className="sub-label">Evening Routine</p>
        <ul className="clean-list">
          {routine.evening_routine.map((step, idx) => (
            <li key={idx}>
              <strong>{step.step}:</strong> {step.guidance} ({step.reason})
            </li>
          ))}
        </ul>

        <p className="sub-label">Suggested Ingredients</p>
        {routine.suggested_ingredients.map((item) => (
          <IngredientCard key={item.key} item={item} />
        ))}

        {routine.cautious_ingredients.length > 0 ? (
          <>
            <p className="sub-label">Approach Cautiously / Excluded</p>
            {routine.cautious_ingredients.map((item) => (
              <IngredientCard key={item.key} item={item} isCaution />
            ))}
          </>
        ) : null}
      </div>

      {/* D. Product Recommendations */}
      <div className="result-card">
        <span className="result-kicker">D. INDIAN PRODUCT RECOMMENDATIONS (DATABASE)</span>
        <p>
          {products.empty_reason
            ? products.empty_reason
            : `Matched from ${products.catalogue_count} curated Indian products${
                products.budget_inr ? ` within ₹${products.budget_inr}` : ""
              }.`}
        </p>

        {products.categories.map((group) => (
          <div key={group.category}>
            <p className="sub-label">{group.category}</p>
            {group.products.length > 0 ? (
              group.products.map((prod) => <ProductCard key={prod.id} product={prod} />)
            ) : (
              <p className="privacy-note">
                {group.empty_message || "No matching products found in this category."}
              </p>
            )}
          </div>
        ))}
        <Disclaimer text={products.disclaimer} />
      </div>

      <Disclaimer text={routine.disclaimer} />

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
