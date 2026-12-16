export default function ProductCard({ product }) {
  const isVerified = product.ingredient_verification_status === "verified";
  const priceText =
    product.price_inr !== null && product.price_inr !== undefined
      ? `₹${product.price_inr}`
      : "Price unknown";

  return (
    <div className="item-card">
      {product.image_url ? (
        <img
          className="product-thumb"
          src={product.image_url}
          alt={`${product.brand} ${product.product_name}`}
        />
      ) : null}
      <div>
        <a href={product.source_url} target="_blank" rel="noopener noreferrer">
          {product.brand} — {product.product_name}
        </a>
        <span className={isVerified ? "badge" : "badge badge-warn"}>
          Ingredients: {product.ingredient_verification_status}
        </span>
        {product.is_stale ? (
          <span className="badge badge-warn">May be outdated</span>
        ) : null}
      </div>
      <p>
        {priceText} ({product.price_note}) · {product.retailer}
        {product.product_size ? ` · ${product.product_size}` : ""}
      </p>
      {product.ingredient_highlights && product.ingredient_highlights.length > 0 ? (
        <p>
          <strong>Key ingredients:</strong> {product.ingredient_highlights.join(", ")}
        </p>
      ) : null}
      <p>{product.why_it_matches}</p>
      <p className="privacy-note">{product.compatibility_notes}</p>
    </div>
  );
}
