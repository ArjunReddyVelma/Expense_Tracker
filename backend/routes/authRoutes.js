const express = require("express");
const {
  signup,
  login,
  sendOTP,
  verifyOTP,
  googleLogin,
  updateProfile,
  getCurrentUser
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Traditional authentication
router.post("/signup", signup);
router.post("/login", login);

// Instagram-style phone OTP authentication
router.post("/send-otp", sendOTP);
router.post("/verify-otp", verifyOTP);

// Google OAuth authentication
router.post("/google-login", googleLogin);

// User profile
router.put("/profile", protect, updateProfile);
router.get("/me", protect, getCurrentUser);

module.exports = router;
