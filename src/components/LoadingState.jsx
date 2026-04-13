export default function LoadingState({ fullScreen = false, label = "Loading" }) {
  return (
    <div className={fullScreen ? "loading-state loading-state-fullscreen" : "loading-state"} role="status" aria-live="polite">
      <span className="loading-spinner" />
      <p>{label}</p>
    </div>
  );
}