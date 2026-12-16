const STATUS_LABELS = {
  verified: "Ingredients verified",
  partial: "Partial ingredient list",
  unverified: "Ingredients unverified",
};

function formatMatchReason(reason = "") {
  return String(reason)
    .replace(/^Matched because /i, "Recommended because ")
    .replace(/\\bit is targets\\b/gi, "it addresses")
    .replace(/\\btargets ([^;,.]+)/gi, "addresses $1")
    .replace(/;\\s*contains suggested /gi, "; includes ")
    .replace(/\\bcontains suggested /gi, "includes ");
}

export default function ProductCard({ product }) {
  const status = String(product.ingredient_verification_status || "unverified").toLowerCase();
  const isVerified = status === "verified";
  const priceKnown = product.price_inr !== null && product.price_inr !== undefined;
  const sourceIsValid = typeof product.source_url === "string" && /^https?:\/\//i.test(product.source_url);
  const imageIsValid = typeof product.image_url === "string" && /^https?:\/\//i.test(product.image_url);

  return (
    <article className="product-visual-card">
      <div className="product-visual-card__image">
        {imageIsValid ? (
          <img src={product.image_url} alt={`${product.brand || ""} ${product.product_name || "Skincare product"}`} loading="lazy" />
        ) : (
          <div className="product-placeholder" aria-hidden="true">
            <span>✧</span><small>SKINWISE PICK</small>
          </div>
        )}
        <span className={`product-status ${isVerified ? "product-status--verified" : "product-status--caution"}`}>
          {STATUS_LABELS[status] || "Ingredient status unavailable"}
        </span>
      </div>
      <div className="product-visual-card__body">
        <span className="product-brand">{product.brand || "Skincare"}</span>
        <h4>{product.product_name || "Product details unavailable"}</h4>
        <div className="product-price-row">
          <strong>{priceKnown ? `₹${product.price_inr}` : "Price unavailable"}</strong>
          <span>{product.product_size || ""}</span>
        </div>
        {product.retailer ? <p className="product-retailer">{product.retailer}</p> : null}
        {product.ingredient_highlights?.length ? (
          <div className="product-ingredient-chips">
            {product.ingredient_highlights.slice(0, 3).map((name) => <span key={name}>{name}</span>)}
          </div>
        ) : null}
        <details className="product-details">
          <summary>Why this matches</summary>
          {product.why_it_matches ? <p>{formatMatchReason(product.why_it_matches)}</p> : null}
          {product.compatibility_notes ? <p className="product-caution">{product.compatibility_notes}</p> : null}
          {product.price_note ? <p className="product-price-note">{product.price_note}</p> : null}
          {product.is_stale ? <p className="product-caution">This stored price may be outdated. Check the retailer before purchasing.</p> : null}
        </details>
        {sourceIsValid ? (
          <a className="product-view-link" href={product.source_url} target="_blank" rel="noopener noreferrer">
            View product <span aria-hidden="true">↗</span>
          </a>
        ) : <span className="product-link-unavailable">Product link unavailable</span>}
      </div>
    </article>
  );
}
