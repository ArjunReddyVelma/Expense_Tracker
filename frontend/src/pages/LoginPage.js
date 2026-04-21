import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser, sendOTP, verifyOTP, googleLogin } from "../services/authService";
import GoogleLoginButton from "../components/GoogleLoginButton";
import PhoneInput from "../components/PhoneInput";
import OtpInput from "../components/OtpInput";

function LoginPage() {
  const navigate = useNavigate();
  const [loginMethod, setLoginMethod] = useState("email"); // email, phone
  const [stage, setStage] = useState("initial"); // initial, otp
  const [phone, setPhone] = useState("");
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleEmailChange = (event) => {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }));
  };

  const handleEmailSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const data = await loginUser(formData);
      localStorage.setItem("token", data.token);
      navigate("/dashboard");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendOTP = async (phoneNumber) => {
    setError("");
    setIsSubmitting(true);

    try {
      await sendOTP(phoneNumber);
      setPhone(phoneNumber);
      setStage("otp");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOTP = async (otp) => {
    setError("");
    setIsSubmitting(true);

    try {
      const response = await verifyOTP(phone, otp);
      localStorage.setItem("token", response.token);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to verify OTP");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credential) => {
    setError("");
    setIsSubmitting(true);

    try {
      const response = await googleLogin(credential);
      localStorage.setItem("token", response.token);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Google Sign-In failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditPhone = () => {
    setStage("initial");
    setError("");
  };

  const handleSwitchMethod = (method) => {
    setLoginMethod(method);
    setStage("initial");
    setError("");
    setFormData({ email: "", password: "" });
    setPhone("");
  };

  return (
    <section className="auth-layout">
      <div className="auth-card">
        <div className="auth-card__header">
          <span className="hero__eyebrow">Welcome Back</span>
          <h1>Login</h1>
          <p className="muted">
            Access your groups, expenses, and settlement summaries.
          </p>
        </div>

        {/* Login method tabs */}
        <div className="login-tabs">
          <button
            type="button"
            className={`login-tab ${loginMethod === "email" ? "active" : ""}`}
            onClick={() => handleSwitchMethod("email")}
          >
            Email / Password
          </button>
          <button
            type="button"
            className={`login-tab ${loginMethod === "phone" ? "active" : ""}`}
            onClick={() => handleSwitchMethod("phone")}
          >
            Phone OTP
          </button>
        </div>

        {error && <div className="error-banner">{error}</div>}

        {/* Email/Password Login */}
        {loginMethod === "email" && (
          <form className="form-grid" onSubmit={handleEmailSubmit}>
            <div className="field-group">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                name="email"
                placeholder="you@example.com"
                type="email"
                value={formData.email}
                onChange={handleEmailChange}
                disabled={isSubmitting}
              />
            </div>

            <div className="field-group">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                name="password"
                placeholder="Enter your password"
                type="password"
                value={formData.password}
                onChange={handleEmailChange}
                disabled={isSubmitting}
              />
            </div>

            <button className="button" disabled={isSubmitting} type="submit">
              {isSubmitting ? "Logging in..." : "Login"}
            </button>
          </form>
        )}

        {/* Phone OTP Login */}
        {loginMethod === "phone" && stage === "initial" && (
          <PhoneInput onSendOTP={handleSendOTP} isLoading={isSubmitting} />
        )}

        {loginMethod === "phone" && stage === "otp" && (
          <OtpInput
            onVerifyOTP={handleVerifyOTP}
            isLoading={isSubmitting}
            onEditPhone={handleEditPhone}
            phone={phone}
          />
        )}

        {/* Google Login */}
        {loginMethod === "email" && (
          <>
            <div className="divider">or</div>
            <GoogleLoginButton
              onSuccess={handleGoogleSuccess}
              onError={(err) => setError(err)}
              isLoading={isSubmitting}
            />
          </>
        )}

        <p className="auth-card__footer">
          Do not have an account? <Link to="/signup">Sign up</Link>
        </p>
      </div>
    </section>
  );
}

export default LoginPage;
