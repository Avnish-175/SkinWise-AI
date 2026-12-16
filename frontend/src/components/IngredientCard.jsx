export default function IngredientCard({ item, isCaution = false }) {
  return (
    <div className="item-card">
      <strong>{item.name}</strong>
      {item.patch_test_recommended ? (
        <span className="badge">Patch test recommended</span>
      ) : null}
      {isCaution ? <span className="badge badge-warn">Caution</span> : null}
      <p>{item.purpose}</p>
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
  );
}
