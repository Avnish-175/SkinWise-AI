import { useState } from "react";

function SkincarePlaceholder({ category }) {
  return (
    <div className="product-img-placeholder" aria-hidden="true">
      <svg
        width="44"
        height="44"
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect
          x="16"
          y="14"
          width="16"
          height="24"
          rx="5"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path
          d="M20 14V10.5C20 9.67 20.67 9 21.5 9H26.5C27.33 9 28 9.67 28 10.5V14"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path
          d="M24 21.5C24 21.5 20.5 25.2 20.5 27.6C20.5 29.53 22.07 31.1 24 31.1C25.93 31.1 27.5 29.53 27.5 27.6C27.5 25.2 24 21.5 24 21.5Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
      <span>{category || "Skincare"}</span>
    </div>
  );
}

export default function ProductCard({ product, categoryLabel }) {
  const [expanded, setExpanded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const isVerified = product.ingredient_verification_status === "verified";
  const priceText =
    product.price_inr !== null && product.price_inr !== undefined
      ? `₹${product.price_inr}`
      : "Price unavailable";

  const showImage = Boolean(product.image_url) && !imgError;

  return (
    <article className="product-card">
      <div className="product-img-wrap">
        {categoryLabel ? <span className="product-cat-pill">{categoryLabel}</span> : null}
        {showImage ? (
          <img
            className="product-img"
            src={product.image_url}
            alt={`${product.brand} ${product.product_name}`}
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <SkincarePlaceholder category={categoryLabel} />
        )}
      </div>

      <div className="product-body">
        <div className="product-brand-row">
          <span className="product-brand">{product.brand}</span>
          <span className="product-price">{priceText}</span>
        </div>

        <h4 className="product-name">{product.product_name}</h4>

        <p className="product-meta">
          {product.retailer}
          {product.product_size ? ` · ${product.product_size}` : ""}
        </p>

        {product.ingredient_highlights && product.ingredient_highlights.length > 0 ? (
          <div className="product-ings" aria-label="Key ingredients">
            {product.ingredient_highlights.slice(0, 3).map((ing) => (
              <span key={ing} className="product-ing-tag">
                {ing}
              </span>
            ))}
          </div>
        ) : null}

        {product.why_it_matches ? (
          <p className="product-match-copy">{product.why_it_matches}</p>
        ) : null}

        <div className="product-badges">
          <span className={isVerified ? "badge" : "badge badge-warn"} style={{ marginLeft: 0 }}>
            Ingredients: {product.ingredient_verification_status}
          </span>
          {product.is_stale ? <span className="badge badge-warn">May be outdated</span> : null}
        </div>
      </div>

      <div className="product-footer">
        <div className="card-actions">
          <button
            type="button"
            className="text-button"
            aria-expanded={expanded}
            onClick={() => setExpanded((prev) => !prev)}
          >
            {expanded ? "Hide details" : "Why recommended?"}
          </button>
          {product.source_url ? (
            <a
              className="product-link"
              href={product.source_url}
              target="_blank"
              rel="noopener noreferrer"
            >
              View Product ↗
            </a>
          ) : null}
        </div>

        {expanded ? (
          <div className="details-drawer">
            {product.compatibility_notes ? <p>{product.compatibility_notes}</p> : null}
            {product.ingredient_highlights && product.ingredient_highlights.length > 0 ? (
              <p>
                <strong>Key ingredients:</strong> {product.ingredient_highlights.join(", ")}
              </p>
            ) : null}
            <p style={{ marginBottom: 0 }}>
              <strong>Price note:</strong> {product.price_note}
              {product.last_verified_date ? ` (Verified: ${product.last_verified_date})` : ""}
            </p>
          </div>
        ) : null}
      </div>
    </article>
  );
}
