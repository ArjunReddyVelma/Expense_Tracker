import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PhoneInput from "../components/PhoneInput";
import OtpInput from "../components/OtpInput";
import GoogleLoginButton from "../components/GoogleLoginButton";
import { sendOTP, verifyOTP, googleLogin } from "../services/authService";

function PhoneLogin() {
  const navigate = useNavigate();
  const [stage, setStage] = useState("phone"); // phone, otp
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSendOTP = async (phoneNumber) => {
    setError("");
    setIsLoading(true);

    try {
      await sendOTP(phoneNumber);
      setPhone(phoneNumber);
      setStage("otp");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (otp) => {
    setError("");
    setIsLoading(true);

    try {
      const response = await verifyOTP(phone, otp);
      localStorage.setItem("token", response.token);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to verify OTP");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (credential) => {
    setError("");
    setIsLoading(true);

    try {
      const response = await googleLogin(credential);
      localStorage.setItem("token", response.token);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Google Sign-In failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditPhone = () => {
    setStage("phone");
    setError("");
  };

  return (
    <section className="auth-layout">
      <div className="auth-card">
        <div className="auth-card__header">
          <span className="hero__eyebrow">Expense Tracker</span>
          <h1>{stage === "phone" ? "Login with Phone" : "Verify OTP"}</h1>
          <p className="muted">
            {stage === "phone"
              ? "Enter your phone number to get started"
              : "Enter the 6-digit OTP we sent you"}
          </p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {stage === "phone" ? (
          <PhoneInput onSendOTP={handleSendOTP} isLoading={isLoading} />
        ) : (
          <OtpInput
            onVerifyOTP={handleVerifyOTP}
            isLoading={isLoading}
            onEditPhone={handleEditPhone}
            phone={phone}
          />
        )}

        {stage === "phone" && (
          <>
            <div className="divider">or</div>

            <GoogleLoginButton
              onSuccess={handleGoogleSuccess}
              onError={(err) => setError(err)}
              isLoading={isLoading}
            />

            <p className="auth-link">
              Don't have an account?{" "}
              <button
                type="button"
                onClick={() => navigate("/signup")}
                className="link"
              >
                Sign up
              </button>
            </p>
          </>
        )}
      </div>
    </section>
  );
}

export default PhoneLogin;
