export default function LoadingState({ title, message }) {
  return (
    <div className="status-box" role="status" aria-live="polite">
      <strong>{title}</strong>
      <span>{message}</span>
    </div>
  );
}
