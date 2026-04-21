const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const User = require("../models/User");
const otpService = require("../services/otpService");

const generateToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const isValidPhone = (phone) => /^\+?[\d\s\-()]{10,}$/.test(phone.replace(/\s/g, ""));

const formatUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  isPhoneVerified: user.isPhoneVerified,
  isEmailVerified: user.isEmailVerified
});

/**
 * Traditional email/password signup
 */
const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email, and password are required." });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters long." });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({ message: "Please provide a valid email." });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({ message: "User already exists." });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      isEmailVerified: true
    });

    return res.status(201).json({
      message: "Signup successful.",
      token: generateToken(user._id),
      user: formatUserResponse(user)
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error.", error: error.message });
  }
};

/**
 * Traditional email/password login
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required." });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({ message: "Please provide a valid email." });
    }

    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    return res.status(200).json({
      message: "Login successful.",
      token: generateToken(user._id),
      user: formatUserResponse(user)
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error.", error: error.message });
  }
};

/**
 * INSTAGRAM-STYLE: Send OTP to phone number
 */
const sendOTP = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({ message: "Phone number is required." });
    }

    if (!isValidPhone(phone)) {
      return res.status(400).json({ message: "Please provide a valid phone number." });
    }

    const result = await otpService.sendOTP(phone);

    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

/**
 * INSTAGRAM-STYLE: Verify OTP and login/signup user
 */
const verifyOTP = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({ message: "Phone number and OTP are required." });
    }

    // Verify OTP
    await otpService.verifyOTP(phone, otp);

    // Check if user exists
    let user = await User.findOne({ phone });

    if (!user) {
      // Create new user
      user = await User.create({
        phone,
        isPhoneVerified: true
      });
    } else {
      // Update existing user
      user.isPhoneVerified = true;
      await user.save();
    }

    return res.status(200).json({
      message: "Phone verified successfully.",
      token: generateToken(user._id),
      user: formatUserResponse(user)
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

/**
 * INSTAGRAM-STYLE: Google OAuth login
 */
const googleLogin = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ message: "Google token is required." });
    }

    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(500).json({ message: "Google authentication is not configured." });
    }

    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

    // Verify the token
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();
    const { email, name, sub: googleId } = payload;

    // Check if user exists
    let user = await User.findOne({
      $or: [{ googleId }, { email }]
    });

    if (!user) {
      // Create new user
      user = await User.create({
        name: name || "User",
        email,
        googleId,
        isEmailVerified: true
      });
    } else {
      // Update user with Google info
      if (!user.googleId) {
        user.googleId = googleId;
      }
      user.isEmailVerified = true;
      if (!user.name) {
        user.name = name;
      }
      await user.save();
    }

    return res.status(200).json({
      message: "Google login successful.",
      token: generateToken(user._id),
      user: formatUserResponse(user)
    });
  } catch (error) {
    console.error("Google login error:", error);
    return res.status(400).json({ message: "Google authentication failed. Please try again." });
  }
};

/**
 * Update user profile (phone, name, etc.)
 */
const updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;
    const userId = req.userId;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (name) {
      user.name = name.trim();
    }

    if (phone && phone !== user.phone) {
      if (!isValidPhone(phone)) {
        return res.status(400).json({ message: "Please provide a valid phone number." });
      }

      const existingPhone = await User.findOne({ phone });
      if (existingPhone && existingPhone._id.toString() !== userId) {
        return res.status(409).json({ message: "Phone number already in use." });
      }

      user.phone = phone;
      user.isPhoneVerified = false; // Require re-verification
    }

    await user.save();

    return res.status(200).json({
      message: "Profile updated successfully.",
      user: formatUserResponse(user)
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error.", error: error.message });
  }
};

/**
 * Get current authenticated user
 */
const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.status(200).json({
      user: formatUserResponse(user)
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error.", error: error.message });
  }
};

module.exports = {
  signup,
  login,
  sendOTP,
  verifyOTP,
  googleLogin,
  updateProfile,
  getCurrentUser
};
