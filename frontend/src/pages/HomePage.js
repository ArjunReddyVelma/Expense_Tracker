import { Link } from "react-router-dom";

function HomePage() {
  return (
    <section className="page">
      <div className="hero">
        <div className="hero__content">
          <span className="hero__eyebrow">Simple MERN Expense Tracker</span>
          <h1 className="hero__title">Split shared costs without the spreadsheet mess.</h1>
          <p className="hero__text">
            Create groups, log who paid, and surface clean settlement suggestions
            for roommates, trips, dinners, and team outings.
          </p>
          <div className="button-row">
            <Link className="button" to="/signup">
              Create Account
            </Link>
            <Link className="button-secondary" to="/login">
              Login
            </Link>
          </div>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-card__label">Group-based tracking</div>
          <div className="stat-card__value">Shared</div>
          <p className="muted">Organize expenses by trip, flat, project, or event.</p>
        </div>
        <div className="stat-card">
          <div className="stat-card__label">Multiple payers</div>
          <div className="stat-card__value">Flexible</div>
          <p className="muted">Handle real-world cases where more than one person pays.</p>
        </div>
        <div className="stat-card">
          <div className="stat-card__label">Settlement summary</div>
          <div className="stat-card__value">Clear</div>
          <p className="muted">Show who owes whom with simple, readable transactions.</p>
        </div>
      </div>
    </section>
  );
}

export default HomePage;
