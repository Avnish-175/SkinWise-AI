import { useState } from "react";

const VARIANT_META = {
  recommended: {
    icon: "✦",
    cardClass: "ing-card ing-card--recommended",
    badgeText: null,
    badgeClass: "badge",
  },
  caution: {
    icon: "◐",
    cardClass: "ing-card ing-card--caution",
    badgeText: "Use with caution",
    badgeClass: "badge badge-amber",
  },
  avoid: {
    icon: "✕",
    cardClass: "ing-card ing-card--avoid",
    badgeText: "Avoid",
    badgeClass: "badge badge-warn",
  },
};

export default function IngredientCard({ item, variant = "recommended", isCaution = false }) {
  const [expanded, setExpanded] = useState(false);
  const resolvedVariant = isCaution && variant === "recommended" ? "caution" : variant;
  const meta = VARIANT_META[resolvedVariant] || VARIANT_META.recommended;

  return (
    <div className={meta.cardClass}>
      <div className="ing-card-head">
        <div className="ing-title-wrap">
          <span className="ing-icon" aria-hidden="true">
            {meta.icon}
          </span>
          <strong>{item.name}</strong>
        </div>
        <div className="ing-badges">
          {item.patch_test_recommended ? <span className="badge">Patch test</span> : null}
          {meta.badgeText ? <span className={meta.badgeClass}>{meta.badgeText}</span> : null}
        </div>
      </div>

      <p className="ing-purpose">{item.purpose}</p>

      <button
        type="button"
        className="text-button"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
      >
        {expanded ? "Show less" : "Learn more"}
      </button>

      {expanded ? (
        <div className="details-drawer">
          {item.recommendation_reason ? <p>{item.recommendation_reason}</p> : null}
          {item.irritation_notes ? (
            <p>
              <strong>Usage &amp; irritation notes:</strong> {item.irritation_notes}
            </p>
          ) : null}
          {item.extra_caution ? (
            <p>
              <strong>Important caution:</strong> {item.extra_caution}
            </p>
          ) : null}
          {item.source_reference ? (
            <p className="privacy-note" style={{ marginBottom: 0 }}>
              Reference: {item.source_reference}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
