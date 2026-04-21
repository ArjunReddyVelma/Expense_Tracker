const twilio = require("twilio");

// In-memory OTP storage (in production, use Redis)
const otpStore = new Map();

// Rate limiting for OTP attempts
const attemptStore = new Map();

class OTPService {
  constructor() {
    this.twilioClient = null;
    this.useTwilio = false;

    if (
      process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_VERIFY_SERVICE
    ) {
      this.twilioClient = twilio(
        process.env.TWILIO_ACCOUNT_SID,
        process.env.TWILIO_AUTH_TOKEN
      );
      this.useTwilio = true;
    }
  }

  /**
   * Generate a random 6-digit OTP
   */
  generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  /**
   * Send OTP to phone number
   * Uses Twilio if configured, otherwise stores in memory
   */
  async sendOTP(phone) {
    // Check rate limiting (max 5 attempts per 15 minutes)
    const attempts = attemptStore.get(phone) || [];
    const fifteenMinutesAgo = Date.now() - 15 * 60 * 1000;
    const recentAttempts = attempts.filter((time) => time > fifteenMinutesAgo);

    if (recentAttempts.length >= 5) {
      throw new Error(
        "Too many OTP requests. Please try again after 15 minutes."
      );
    }

    const otp = this.generateOTP();
    const expiryTime = Date.now() + 5 * 60 * 1000; // 5 minutes expiry

    // Store OTP
    otpStore.set(phone, {
      otp,
      expiryTime,
      attempts: 0
    });

    // Track attempt
    recentAttempts.push(Date.now());
    attemptStore.set(phone, recentAttempts);

    try {
      if (this.useTwilio) {
        // Send via Twilio Verify API
        await this.twilioClient.verify.v2
          .services(process.env.TWILIO_VERIFY_SERVICE)
          .verifications.create({
            to: phone,
            channel: "sms"
          });

        return {
          success: true,
          message: "OTP sent to your phone number",
          method: "twilio"
        };
      } else {
        // Fallback: store OTP in memory (development only)
        console.log(`[DEV] OTP for ${phone}: ${otp}`);

        return {
          success: true,
          message: "OTP sent to your phone number (dev mode)",
          method: "dev",
          devOtp: otp // Only for development/testing
        };
      }
    } catch (error) {
      console.error("Error sending OTP:", error);
      throw new Error("Failed to send OTP. Please try again.");
    }
  }

  /**
   * Verify OTP
   */
  async verifyOTP(phone, otp) {
    const storedData = otpStore.get(phone);

    if (!storedData) {
      throw new Error("OTP not found. Please request a new OTP.");
    }

    // Check expiry
    if (Date.now() > storedData.expiryTime) {
      otpStore.delete(phone);
      throw new Error("OTP has expired. Please request a new OTP.");
    }

    // Check attempts
    if (storedData.attempts >= 5) {
      otpStore.delete(phone);
      throw new Error("Maximum OTP attempts exceeded. Please request a new OTP.");
    }

    // Verify OTP
    if (storedData.otp !== otp) {
      storedData.attempts += 1;
      throw new Error("Invalid OTP. Please try again.");
    }

    // OTP verified, clear storage
    otpStore.delete(phone);
    attemptStore.delete(phone);

    return {
      success: true,
      message: "OTP verified successfully"
    };
  }

  /**
   * Verify OTP using Twilio Verify API
   */
  async verifyOTPWithTwilio(phone, otp) {
    try {
      const result = await this.twilioClient.verify.v2
        .services(process.env.TWILIO_VERIFY_SERVICE)
        .verificationChecks.create({
          to: phone,
          code: otp
        });

      if (result.status === "approved") {
        return {
          success: true,
          message: "OTP verified successfully"
        };
      } else {
        throw new Error("OTP verification failed");
      }
    } catch (error) {
      console.error("Error verifying OTP with Twilio:", error);
      throw new Error("Failed to verify OTP. Please try again.");
    }
  }

  /**
   * Check if OTP record exists (for rate limiting)
   */
  hasOTPRecord(phone) {
    return otpStore.has(phone);
  }

  /**
   * Clear OTP (for testing/cleanup)
   */
  clearOTP(phone) {
    otpStore.delete(phone);
    attemptStore.delete(phone);
  }
}

module.exports = new OTPService();
