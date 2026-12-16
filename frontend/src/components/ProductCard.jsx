import { useState } from "react";
import { BottleIcon, DropletIcon, SunIcon } from "./SkincareIcons";

function getCategoryIcon(category) {
  const lower = category.toLowerCase();
  if (lower.includes("sunscreen")) return <SunIcon size={18} />;
  if (lower.includes("cleanser")) return <BottleIcon size={18} />;
  return <DropletIcon size={18} />;
}

export default function ProductCard({ product, budgetInr = null }) {
  const [expanded, setExpanded] = useState(false);
  const status = product.ingredient_verification_status || "unverified";
  const isVerified = status === "verified";
  const isBudgetFriendly =
    product.price_inr !== null &&
    product.price_inr !== undefined &&
    budgetInr !== null &&
    budgetInr !== undefined &&
    product.price_inr <= budgetInr;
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
        ) : (
          <div className="product-placeholder">
            {getCategoryIcon(product.category)}
            <span>{product.brand}</span>
          </div>
        )}

        <div className="product-price-lg">{priceText}</div>
        <div style={{ fontWeight: 600, fontSize: "14px", color: "#303a34" }}>
          {product.product_name}
        </div>
        <div style={{ fontSize: "12px", color: "#7b857d", marginTop: "2px" }}>
          {product.product_size || "Size not listed"} · {product.retailer}
        </div>

        <div style={{ marginTop: "8px" }}>
          <span className={isVerified ? "badge" : "badge badge-warn"} style={{ marginLeft: 0 }}>
            Ingredients: {status}
          </span>
          {isBudgetFriendly ? <span className="badge">Budget-friendly</span> : null}
          {product.is_stale ? (
            <span className="badge badge-warn">May be outdated</span>
          ) : null}
        </div>

        <p style={{ marginTop: "8px", marginBottom: 0, color: "#7b857d", fontSize: "12px" }}>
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
