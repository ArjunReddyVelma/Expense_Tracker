import { useState, useRef, useEffect } from "react";

function OtpInput({ onVerifyOTP, isLoading, onEditPhone, phone }) {
  const [otp, setOtp] = useState(Array(6).fill(""));
  const [error, setError] = useState("");
  const inputRefs = useRef([]);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const handleChange = (index, value) => {
    const newOtp = [...otp];

    // Handle only numeric input
    if (!/^[0-9]*$/.test(value)) {
      return;
    }

    if (value.length > 1) {
      // Handle pasted OTP
      const pastedOtp = value.slice(0, 6).split("");
      for (let i = 0; i < pastedOtp.length; i++) {
        newOtp[i] = pastedOtp[i] || "";
      }
      setOtp(newOtp);
      // Focus on last filled input
      if (pastedOtp.length === 6) {
        inputRefs.current[5]?.focus();
      }
    } else {
      newOtp[index] = value;
      setOtp(newOtp);

      // Auto-focus next input
      if (value && index < 5) {
        inputRefs.current[index + 1]?.focus();
      }
    }

    setError("");
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const otpString = otp.join("");

    if (otpString.length !== 6) {
      setError("Please enter a 6-digit OTP");
      return;
    }

    onVerifyOTP(otpString);
  };

  return (
    <form onSubmit={handleSubmit} className="form-grid">
      <div className="form-group">
        <label className="form-label">Enter OTP</label>
        <p className="muted">
          We've sent a 6-digit OTP to {phone}
        </p>

        <div className="otp-container">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (inputRefs.current[index] = el)}
              type="text"
              maxLength="1"
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              disabled={isLoading}
              className="otp-input"
              inputMode="numeric"
              autoComplete="off"
            />
          ))}
        </div>

        <small className="form-hint">
          Or paste the 6-digit code directly
        </small>
      </div>

      {error && <div className="form-error">{error}</div>}

      <div className="form-group">
        <p className="muted">
          {timeLeft > 0 ? (
            <>
              OTP expires in <strong>{formatTime(timeLeft)}</strong>
            </>
          ) : (
            <>
              <strong>OTP expired!</strong> Please request a new one.
            </>
          )}
        </p>
      </div>

      <button
        type="submit"
        disabled={isLoading || timeLeft === 0}
        className="btn btn-primary"
      >
        {isLoading ? "Verifying..." : "Verify OTP"}
      </button>

      <button
        type="button"
        onClick={onEditPhone}
        disabled={isLoading}
        className="btn btn-secondary"
      >
        Edit Phone Number
      </button>
    </form>
  );
}

export default OtpInput;
