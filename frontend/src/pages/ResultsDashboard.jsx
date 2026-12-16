import Disclaimer from "../components/Disclaimer";
import IngredientCard from "../components/IngredientCard";
import ProductCard from "../components/ProductCard";

const GRADE_INFO = [
  { label: "Minimal visible spots", short: "Minimal" },
  { label: "Mild visible spots", short: "Mild" },
  { label: "Moderate visible spots", short: "Moderate" },
  { label: "More visible spots", short: "More visible" },
];

const GRADE_KEYS = ["grade_0", "grade_1", "grade_2", "grade_3"];

const ROUTINE_ICONS = {
  cleanser: "◉",
  moisturizer: "◌",
  sunscreen: "☀",
  default: "✦",
};

function titleCase(value = "") {
  return String(value)
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getRoutineIcon(step = "") {
  const value = step.toLowerCase();
  if (value.includes("clean")) return ROUTINE_ICONS.cleanser;
  if (value.includes("moist")) return ROUTINE_ICONS.moisturizer;
  if (value.includes("sun") || value.includes("spf")) return ROUTINE_ICONS.sunscreen;
  return ROUTINE_ICONS.default;
}

function RoutineCard({ title, tone, steps = [], note }) {
  return (
    <section className={`routine-card routine-card--${tone}`}>
      <div className="routine-card__heading">
        <span className="routine-card__symbol" aria-hidden="true">{tone === "morning" ? "☀" : "☾"}</span>
        <div>
          <p className="visual-eyebrow">{tone === "morning" ? "START YOUR DAY" : "WIND DOWN"}</p>
          <h3>{title}</h3>
        </div>
      </div>
      {steps.length ? (
        <ol className="routine-timeline">
          {steps.map((step, index) => (
            <li className="routine-timeline__item" key={`${step.step || "step"}-${index}`}>
              <span className="routine-timeline__icon" aria-hidden="true">{getRoutineIcon(step.step)}</span>
              <div className="routine-timeline__content">
                <div className="routine-timeline__title">
                  <span className="routine-number">{index + 1}</span>
                  <strong>{step.step || `Step ${index + 1}`}</strong>
                </div>
                <p>{step.guidance}</p>
                {step.reason ? (
                  <details className="inline-details">
                    <summary>Why this step?</summary>
                    <p>{step.reason}</p>
                  </details>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      ) : <p className="dashboard-muted">No routine steps are available.</p>}
      {note ? <p className="routine-card__note">{note}</p> : null}
    </section>
  );
}

function SkinProfileCard({ profile }) {
  const concerns = Array.isArray(profile?.primary_concerns) ? profile.primary_concerns : [];
  const sensitivity = profile?.sensitivity?.level || "Not provided";
  const budget = profile?.budget_inr;
  return (
    <section className="visual-card profile-card">
      <div className="visual-card__topline">
        <span className="visual-eyebrow">YOUR STARTING POINT</span>
        <span className="visual-icon visual-icon--sage" aria-hidden="true">✿</span>
      </div>
      <h2 className="profile-card__skin">{titleCase(profile?.estimated_skin_type || "Skin profile unavailable")} <span>skin</span></h2>
      {profile?.explanation ? <p className="dashboard-muted">{profile.explanation}</p> : null}
      <div className="profile-facts">
        <div className="profile-fact">
          <span className="profile-fact__icon" aria-hidden="true">◌</span>
          <span><small>Sensitivity</small><strong>{titleCase(sensitivity)}</strong></span>
        </div>
        <div className="profile-fact">
          <span className="profile-fact__icon" aria-hidden="true">₹</span>
          <span><small>Product budget</small><strong>{budget ? `Up to ₹${budget}` : "No fixed limit"}</strong></span>
        </div>
      </div>
      {concerns.length ? (
        <div className="concern-chips">
          <span className="concern-chips__label">Your focus</span>
          {concerns.map((concern) => <span className="concern-chip" key={concern}>{titleCase(concern)}</span>)}
        </div>
      ) : null}
      {profile?.uncertainty_notes?.length ? (
        <details className="inline-details profile-extra">
          <summary>Profile notes</summary>
          <ul>{profile.uncertainty_notes.map((note, index) => <li key={index}>{note}</li>)}</ul>
        </details>
      ) : null}
    </section>
  );
}

function AnalysisCard({ imageAnalysis }) {
  const available = Boolean(imageAnalysis?.analysis_available);
  const grade = Number(imageAnalysis?.predicted_grade);
  const validGrade = Number.isInteger(grade) && grade >= 0 && grade <= 3;
  const probabilities = imageAnalysis?.class_probabilities || {};
  const hasProbabilities = Object.keys(probabilities).length > 0;

  return (
    <section className="visual-card analysis-card">
      <div className="visual-card__topline">
        <span className="visual-eyebrow">EXPERIMENTAL IMAGE INSIGHT</span>
        <span className="visual-icon visual-icon--lavender" aria-hidden="true">✧</span>
      </div>
      {available ? (
        <>
          <div className="analysis-result">
            <div className="analysis-grade-orb" aria-hidden="true">
              <span>GRADE</span>
              <strong>{validGrade ? grade : "—"}</strong>
              <small>of 3</small>
            </div>
            <div className="analysis-result__copy">
              <span className="analysis-result__tag">Most likely visual group</span>
              <h2>{validGrade ? GRADE_INFO[grade].label : "Estimate available"}</h2>
              <p>{imageAnalysis.analysis_explanation || "The model returned an experimental visual estimate."}</p>
            </div>
          </div>
          <div className="grade-scale" aria-label="Four experimental visual groups">
            {GRADE_INFO.map((item, index) => (
              <div className={`grade-scale__step ${validGrade && grade === index ? "is-active" : ""}`} key={item.short}>
                <span className="grade-scale__dot">{index}</span>
                <small>{item.short}</small>
              </div>
            ))}
          </div>
          {hasProbabilities ? (
            <div className="probability-list">
              <div className="probability-list__heading">
                <strong>How the model distributed its outputs</strong>
                <span>Model probabilities</span>
              </div>
              {GRADE_KEYS.map((key, index) => {
                const raw = probabilities[key] ?? probabilities[index] ?? 0;
                const percent = Math.max(0, Math.min(100, Number(raw) * 100));
                return (
                  <div className="probability-row" key={key}>
                    <span>{`Grade ${index}`}</span>
                    <div className="probability-track" aria-label={`Grade ${index}: ${percent.toFixed(1)} percent`}>
                      <span style={{ width: `${percent}%` }} />
                    </div>
                    <strong>{percent.toFixed(1)}%</strong>
                  </div>
                );
              })}
            </div>
          ) : null}
          <details className="analysis-explainer">
            <summary>What does this estimate mean?</summary>
            <p>The model compares patterns in your uploaded image with patterns learned during training. It is an experimental visual estimate, not a diagnosis or a measure of overall skin health.</p>
          </details>
        </>
      ) : (
        <div className="analysis-unavailable">
          <span className="analysis-unavailable__icon" aria-hidden="true">◎</span>
          <div>
            <h2>Image analysis unavailable</h2>
            <p>{imageAnalysis?.analysis_explanation || "Routine and product recommendations can still use your questionnaire responses."}</p>
          </div>
        </div>
      )}
      <p className="analysis-disclaimer">Research prototype only. Probabilities are uncalibrated model outputs and may be unreliable outside the training data. This is not a medical diagnosis.</p>
    </section>
  );
}

function ProductSection({ products }) {
  const categories = Array.isArray(products?.categories) ? products.categories : [];
  const matchedCount = categories.reduce((total, group) => total + (group.products?.length || 0), 0);
  return (
    <section className="dashboard-section product-section">
      <div className="section-heading">
        <div>
          <span className="visual-eyebrow">CURATED FOR YOUR ROUTINE</span>
          <h2>Products to explore</h2>
          <p>Indian skincare picks matched against your profile and preferences.</p>
        </div>
        <span className="section-count">{matchedCount} {matchedCount === 1 ? "pick" : "picks"}</span>
      </div>
      {products?.empty_reason ? <p className="dashboard-empty">{products.empty_reason}</p> : null}
      {categories.map((group, index) => (
        <section className="product-category" key={group.category || index}>
          <div className="product-category__heading">
            <span className="category-symbol" aria-hidden="true">{["◉", "◌", "☀", "✧", "💧", "◇"][index % 6]}</span>
            <h3>{group.category}</h3>
            <span>{group.products?.length || 0}</span>
          </div>
          {group.products?.length ? (
            <div className="product-rail">
              {group.products.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          ) : (
            <p className="dashboard-muted">{group.empty_message || "No matching products found in this category."}</p>
          )}
        </section>
      ))}
      {products?.disclaimer ? <Disclaimer text={products.disclaimer} /> : null}
      {products?.catalogue_count != null ? (
        <p className="catalogue-note">From a curated catalogue of {products.catalogue_count} Indian products. The number above reflects products matched for this analysis.</p>
      ) : null}
    </section>
  );
}

export default function ResultsDashboard({ results, onBackToQuestionnaire, onRestart }) {
  if (!results) return null;
  const { imageAnalysis, profile, routine, products } = results;
  const suggested = routine?.suggested_ingredients || [];
  const cautious = routine?.cautious_ingredients || [];

  return (
    <section className="results-dashboard" aria-label="Personalized skin analysis results">
      <header className="results-hero">
        <div>
          <span className="visual-eyebrow">YOUR PERSONAL SKINCARE GUIDE</span>
          <h1>Your skin, <em>understood.</em></h1>
          <p>Personalized insights to help you care for your skin, one step at a time.</p>
        </div>
        <button className="dashboard-new-analysis" type="button" onClick={onRestart}>＋ New analysis</button>
      </header>

      <div className="results-top-grid">
        <SkinProfileCard profile={profile} />
        <AnalysisCard imageAnalysis={imageAnalysis} />
      </div>

      <section className="dashboard-section routine-section">
        <div className="section-heading">
          <div>
            <span className="visual-eyebrow">A SIMPLE DAILY RHYTHM</span>
            <h2>Your daily routine</h2>
            <p>Small, consistent steps for morning and evening.</p>
          </div>
          <span className="section-flower" aria-hidden="true">✿</span>
        </div>
        <div className="routine-grid">
          <RoutineCard title="Morning routine" tone="morning" steps={routine?.morning_routine || []} />
          <RoutineCard title="Evening routine" tone="evening" steps={routine?.evening_routine || []} />
        </div>
      </section>

      <section className="dashboard-section ingredients-section">
        <div className="section-heading">
          <div>
            <span className="visual-eyebrow">GET TO KNOW YOUR FORMULA</span>
            <h2>Ingredients picked for you</h2>
            <p>Explore what each ingredient does and why it appears in your routine.</p>
          </div>
          <span className="section-count">{suggested.length} suggested</span>
        </div>
        {suggested.length ? (
          <div className="ingredient-grid">
            {suggested.map((item) => <IngredientCard key={item.key || item.name} item={item} />)}
          </div>
        ) : <p className="dashboard-empty">No suggested ingredients are available for this profile.</p>}
        {cautious.length ? (
          <details className="cautious-ingredients">
            <summary>Ingredients to approach cautiously ({cautious.length})</summary>
            <div className="ingredient-grid">
              {cautious.map((item) => <IngredientCard key={item.key || item.name} item={item} isCaution />)}
            </div>
          </details>
        ) : null}
      </section>

      <ProductSection products={products} />

      <section className="transparency-card">
        <span className="transparency-icon" aria-hidden="true">♡</span>
        <div>
          <span className="visual-eyebrow">A NOTE ON YOUR RESULTS</span>
          <h2>Care, with clarity.</h2>
          <p>{routine?.disclaimer || "General cosmetic skincare guidance only—not medical diagnosis or treatment. Patch test new products and consult a dermatologist for persistent, painful, severe, or worsening concerns."}</p>
        </div>
      </section>

      <div className="results-actions">
        <button className="dashboard-back-button" type="button" onClick={onBackToQuestionnaire}>← Edit answers</button>
        <button className="dashboard-primary-button" type="button" onClick={onRestart}>Start a new analysis</button>
      </div>
    </section>
  );
}
