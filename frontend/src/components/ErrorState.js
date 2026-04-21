import { Link } from "react-router-dom";

function ErrorState({ message, linkText, linkTo }) {
  return (
    <section className="state-card" role="alert">
      <p className="error-text">{message}</p>
      {linkTo && linkText ? (
        <Link className="section-link" to={linkTo}>
          {linkText}
        </Link>
      ) : null}
    </section>
  );
}

export default ErrorState;
