import { useState } from "react";
import { BottleIcon, DropletIcon, SunIcon } from "./SkincareIcons";

function getCategoryIcon(category) {
  const lower = category.toLowerCase();
  if (lower.includes("sunscreen")) return <SunIcon size={28} />;
  if (lower.includes("cleanser")) return <BottleIcon size={28} />;
  return <DropletIcon size={28} />;
}

export default function ProductCard({ product, budgetInr = null }) {
  const [expanded, setExpanded] = useState(false);
  const [imgError, setImgError] = useState(false);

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
        <div className="product-image-box">
          {product.image_url && !imgError ? (
            <img
              src={product.image_url}
              alt={`${product.brand} ${product.product_name}`}
              onError={() => setImgError(true)}
            />
          ) : (
            getCategoryIcon(product.category)
          )}
        </div>

        <div style={{ fontSize: "11px", color: "#7b857d", fontWeight: 600 }}>
          {product.brand} · {product.category}
        </div>
        <div style={{ fontWeight: 600, fontSize: "14px", color: "#303a34", marginTop: "2px" }}>
          {product.product_name}
        </div>

        <div className="product-price-lg">{priceText}</div>
        <div style={{ fontSize: "12px", color: "#7b857d" }}>
          {product.product_size || "Size not listed"} · {product.retailer}
        </div>

        <div style={{ marginTop: "8px", display: "flex", flexWrap: "wrap", gap: "4px" }}>
          <span className={isVerified ? "badge" : "badge badge-warn"} style={{ marginLeft: 0 }}>
            Ingredients: {status}
          </span>
          {isBudgetFriendly ? (
            <span className="badge" style={{ marginLeft: 0 }}>
              Budget-friendly
            </span>
          ) : null}
          {product.is_stale ? (
            <span className="badge badge-warn" style={{ marginLeft: 0 }}>
              May be outdated
            </span>
          ) : null}
        </div>

        {product.ingredient_highlights && product.ingredient_highlights.length > 0 ? (
          <p style={{ marginTop: "8px", marginBottom: 0, fontSize: "12px", color: "#303a34" }}>
            <strong>Key ingredients:</strong> {product.ingredient_highlights.join(", ")}
          </p>
        ) : null}
      </div>

      <div>
        <div className="card-actions">
          <button
            type="button"
            className="text-button"
            aria-expanded={expanded}
            onClick={() => setExpanded((prev) => !prev)}
          >
            {expanded ? "Hide why" : "Why recommended?"}
          </button>
          {product.source_url ? (
            <a href={product.source_url} target="_blank" rel="noopener noreferrer">
              View Product ↗
            </a>
          ) : null}
        </div>

        {expanded ? (
          <div className="details-drawer">
            <p>{product.why_it_matches}</p>
            <p>{product.compatibility_notes}</p>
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
