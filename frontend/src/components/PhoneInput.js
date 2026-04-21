import { useState } from "react";

function PhoneInput({ onSendOTP, isLoading }) {
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  const handlePhoneChange = (e) => {
    const value = e.target.value;
    // Allow only digits and +
    const cleaned = value.replace(/[^\d+\s\-()]/g, "");
    setPhone(cleaned);
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!phone.trim()) {
      setError("Please enter a phone number");
      return;
    }

    if (!/^\+?[\d\s\-()]{10,}$/.test(phone.replace(/\s/g, ""))) {
      setError("Please enter a valid phone number (10+ digits)");
      return;
    }

    onSendOTP(phone);
  };

  return (
    <form onSubmit={handleSubmit} className="form-grid">
      <div className="form-group">
        <label htmlFor="phone" className="form-label">
          Phone Number
        </label>
        <input
          id="phone"
          type="tel"
          placeholder="+1 (555) 000-0000"
          value={phone}
          onChange={handlePhoneChange}
          disabled={isLoading}
          className="form-input"
          required
        />
        <small className="form-hint">
          Include country code (e.g., +1, +91, +44)
        </small>
      </div>

      {error && <div className="form-error">{error}</div>}

      <button type="submit" disabled={isLoading} className="btn btn-primary">
        {isLoading ? "Sending OTP..." : "Send OTP"}
      </button>
    </form>
  );
}

export default PhoneInput;
