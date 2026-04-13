export default function EmptyState({ title, description }) {
  return (
    <div className="empty-state glass-panel">
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}