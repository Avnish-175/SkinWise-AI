export default function ErrorState({ title, message }) {
  if (!message) return null;
  return (
    <div className="status-box" data-state="error" role="alert">
      <strong>{title}</strong>
      <span>{message}</span>
    </div>
  );
}
