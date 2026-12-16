import { useState } from "react";

export default function ProductCard({ product }) {
  const [expanded, setExpanded] = useState(false);
  const isVerified = product.ingredient_verification_status === "verified";
  const priceText =
    product.price_inr !== null && product.price_inr !== undefined
      ? `₹${product.price_inr}`
      : "Price unknown";

  return (
    <div className="item-card">
      <div>
        {product.image_url ? (
          <img
            className="product-thumb"
            src={product.image_url}
            alt={`${product.brand} ${product.product_name}`}
          />
        ) : null}
        <div>
          <strong>{product.brand}</strong> — {product.product_name}
        </div>
        <div style={{ marginTop: "4px" }}>
          <span className={isVerified ? "badge" : "badge badge-warn"} style={{ marginLeft: 0 }}>
            Ingredients: {product.ingredient_verification_status}
          </span>
          {product.is_stale ? (
            <span className="badge badge-warn">May be outdated</span>
          ) : null}
        </div>
        <p style={{ marginTop: "8px", marginBottom: "4px" }}>
          <strong>{priceText}</strong> · {product.retailer}
          {product.product_size ? ` · ${product.product_size}` : ""}
        </p>
        <p style={{ marginBottom: 0, color: "var(--muted)", fontSize: "12px" }}>
          {product.why_it_matches}
        </p>
      </div>

      <div>
        <div className="card-actions">
          <button
            type="button"
            className="text-button"
            aria-expanded={expanded}
            onClick={() => setExpanded((prev) => !prev)}
          >
            {expanded ? "Hide details" : "View details"}
          </button>
          <a href={product.source_url} target="_blank" rel="noopener noreferrer">
            View Product ↗
          </a>
        </div>

        {expanded ? (
          <div className="details-drawer">
            <p>{product.compatibility_notes}</p>
            {product.ingredient_highlights && product.ingredient_highlights.length > 0 ? (
              <p>
                <strong>Key ingredients:</strong> {product.ingredient_highlights.join(", ")}
              </p>
            ) : null}
            <p>
              <strong>Price note:</strong> {product.price_note} (Verified:{" "}
              {product.last_verified_date})
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
