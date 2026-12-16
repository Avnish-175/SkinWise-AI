export default function OptionCard({
  title,
  subtitle,
  selected,
  onClick,
  index = 0,
}) {
  return (
    <button
      type="button"
      className="option-card"
      aria-pressed={selected}
      style={{ animationDelay: `${index * 45}ms` }}
      onClick={onClick}
    >
      <span>
        <span className="option-card-title">{title}</span>
        {subtitle ? <span className="option-card-sub">{subtitle}</span> : null}
      </span>
      <span className="option-check" aria-hidden="true">
        ✓
      </span>
    </button>
  );
}
