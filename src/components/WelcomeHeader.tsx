export function WelcomeHeader({ dateLabel, title }: { dateLabel: string; title: string }) {
  return (
    <section className="welcome">
      <div>
        <div className="welcome__date">
          <span className="welcome__date-dot" />
          {dateLabel}
        </div>
        <h1>{title}</h1>
        <p className="welcome__subtitle">Your habits and tasks, gathered in one place.</p>
      </div>
    </section>
  );
}
