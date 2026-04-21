import api from "./api";

export const signupUser = async (userData) => {
  const response = await api.post("/api/auth/signup", userData);
  return response.data;
};

export const loginUser = async (userData) => {
  const response = await api.post("/api/auth/login", userData);
  return response.data;
};

// Instagram-style phone OTP
export const sendOTP = async (phone) => {
  const response = await api.post("/api/auth/send-otp", { phone });
  return response.data;
};

export const verifyOTP = async (phone, otp) => {
  const response = await api.post("/api/auth/verify-otp", { phone, otp });
  return response.data;
};

// Google OAuth
export const googleLogin = async (token) => {
  const response = await api.post("/api/auth/google-login", { token });
  return response.data;
};

// User profile
export const updateProfile = async (userData) => {
  const response = await api.put("/api/auth/profile", userData);
  return response.data;
};

export const fetchCurrentUser = async () => {
  const response = await api.get("/api/auth/me");
  return response.data;
};
