import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signupUser } from "../services/authService";

function SignupPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const data = await signupUser(formData);
      localStorage.setItem("token", data.token);
      navigate("/dashboard");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Signup failed. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-layout">
      <div className="auth-card">
        <div className="auth-card__header">
          <span className="hero__eyebrow">New Account</span>
          <h1>Create your account</h1>
          <p className="muted">
            Start a group, add expenses, and keep balances transparent.
          </p>
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field-group">
            <label htmlFor="signup-name">Full Name</label>
            <input
              id="signup-name"
              name="name"
              placeholder="Amit Kumar"
              type="text"
              value={formData.name}
              onChange={handleChange}
            />
          </div>

          <div className="field-group">
            <label htmlFor="signup-email">Email</label>
            <input
              id="signup-email"
              name="email"
              placeholder="amit@example.com"
              type="email"
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div className="field-group">
            <label htmlFor="signup-password">Password</label>
            <input
              id="signup-password"
              name="password"
              placeholder="Choose a secure password"
              type="password"
              value={formData.password}
              onChange={handleChange}
            />
          </div>

          {error ? <p className="error-text">{error}</p> : null}

          <button className="button" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <p className="auth-card__footer">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </section>
  );
}

export default SignupPage;
