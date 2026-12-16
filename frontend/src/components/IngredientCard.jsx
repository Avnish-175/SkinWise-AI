import { useState } from "react";
import { DropletIcon, MoleculeIcon, ShieldIcon } from "./SkincareIcons";

function getIngredientIcon(key) {
  if (key === "glycerin" || key === "hyaluronic_acid") return <DropletIcon size={18} />;
  if (key === "ceramides") return <ShieldIcon size={18} />;
  return <MoleculeIcon size={18} />;
}

export default function IngredientCard({ item, tier = "recommended" }) {
  const [expanded, setExpanded] = useState(false);

  const tierClass =
    tier === "avoid"
      ? "ingredient-card-avoid"
      : tier === "caution"
      ? "ingredient-card-caution"
      : "ingredient-card-recommended";

  return (
    <div className={`ingredient-card-pastel ${tierClass}`}>
      <div className="ingredient-head">
        <span className="stat-icon">{getIngredientIcon(item.key)}</span>
        <div>
          <strong>{item.name}</strong>
          {item.patch_test_recommended ? <span className="badge">Patch test</span> : null}
          {tier === "caution" ? <span className="badge badge-warn">Caution</span> : null}
          {tier === "avoid" ? <span className="badge badge-warn">Avoid</span> : null}
        </div>
      </div>

      <p style={{ fontSize: "13px", margin: "4px 0 8px", color: "#303a34" }}>{item.purpose}</p>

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
          <p>{item.recommendation_reason}</p>
          <p>
            <strong>Usage &amp; irritation notes:</strong> {item.irritation_notes}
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
