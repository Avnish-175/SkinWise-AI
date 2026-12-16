import { useState } from "react";

export default function IngredientCard({ item, isCaution = false }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="item-card">
      <div>
        <strong>{item.name}</strong>
        {item.patch_test_recommended ? (
          <span className="badge">Patch test</span>
        ) : null}
        {isCaution ? <span className="badge badge-warn">Caution</span> : null}
      </div>
      <p style={{ marginTop: "6px", marginBottom: "6px" }}>{item.purpose}</p>

      <button
        type="button"
        className="text-button"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
      >
        {expanded ? "Hide details" : "Show details"}
      </button>

      {expanded ? (
        <div className="details-drawer">
          <p>{item.recommendation_reason}</p>
          <p>
            <strong>Irritation notes:</strong> {item.irritation_notes}
          </p>
          {item.extra_caution ? (
            <p>
              <strong>Important caution:</strong> {item.extra_caution}
            </p>
          ) : null}
          <p className="privacy-note">Reference: {item.source_reference}</p>
        </div>
      ) : null}
    </div>
  );
}
