export function WelcomeHeader({ dateLabel, title }: { dateLabel: string; title: string }) {
  return (
    <section className="welcome-row">
      <div>
        <div className="date-line">
          <span className="date-dot" />
          {dateLabel}
        </div>
        <h1>
          {title} <span>👋</span>
        </h1>
        <p className="subtitle">A good day to move closer to your goals.</p>
      </div>
    </section>
  );
}

/** Daily totals are derived in App; this component only presents them. */
