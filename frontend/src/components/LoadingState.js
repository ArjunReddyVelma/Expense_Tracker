function LoadingState({ message = "Loading..." }) {
  return (
    <section className="state-card" aria-live="polite">
      <div className="loading-spinner" aria-hidden="true" />
      <p className="muted">{message}</p>
    </section>
  );
}

export default LoadingState;
