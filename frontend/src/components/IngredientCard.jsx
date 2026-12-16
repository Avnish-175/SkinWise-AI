const INGREDIENT_VISUALS = {
  niacinamide: { symbol: "N", tone: "mint", label: "Barrier support" },
  glycerin: { symbol: "滴", tone: "aqua", label: "Hydration" },
  "hyaluronic acid": { symbol: "H₂O", tone: "blue", label: "Water binding" },
  ceramides: { symbol: "◈", tone: "peach", label: "Barrier lipids" },
};

function getVisual(item) {
  const name = String(item?.name || "").toLowerCase();
  const match = Object.entries(INGREDIENT_VISUALS).find(([key]) => name.includes(key));
  return match?.[1] || { symbol: "✧", tone: "lilac", label: "Skin support" };
}

export default function IngredientCard({ item, isCaution = false }) {
  const visual = getVisual(item);
  return (
    <article className={`ingredient-visual-card ingredient-visual-card--${visual.tone} ${isCaution ? "is-caution" : ""}`}>
      <div className="ingredient-visual-card__top">
        <span className="ingredient-art" aria-hidden="true">{visual.symbol}</span>
        <div className="ingredient-tags">
          <span className="ingredient-tag">{isCaution ? "Use with care" : visual.label}</span>
          {item.patch_test_recommended ? <span className="ingredient-tag ingredient-tag--warning">Patch test</span> : null}
        </div>
      </div>
      <h3>{item.name}</h3>
      <p className="ingredient-purpose">{item.purpose}</p>
      <details className="ingredient-details">
        <summary>Explore ingredient</summary>
        {item.recommendation_reason ? <p><strong>Why it was selected</strong>{item.recommendation_reason}</p> : null}
        {item.irritation_notes ? <p><strong>Irritation notes</strong>{item.irritation_notes}</p> : null}
        {item.extra_caution ? <p><strong>Important caution</strong>{item.extra_caution}</p> : null}
        {item.source_reference ? <p className="ingredient-reference"><strong>Reference</strong>{item.source_reference}</p> : null}
      </details>
    </article>
  );
}
