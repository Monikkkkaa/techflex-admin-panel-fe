import { apiClient } from "./client.js";

export const AuthApi = {
  // Login with email & password, returns JWT token & user object
  async login(email, password) {
    const res = await apiClient("/api/v1/auth/login", {
      method: "POST",
      body: { email, password },
    });
    return res.data || res;
  },

  // Get current authenticated user context
  async getMe() {
    const res = await apiClient("/api/v1/auth/me");
    return res.data || res;
  },

  // Request password reset OTP
  async forgotPassword(email) {
    const res = await apiClient("/api/v1/auth/forgot-password", {
      method: "POST",
      body: { email },
    });
    return res.data || res;
  },

  // Verify OTP
  async verifyOtp(email, otp) {
    const res = await apiClient("/api/v1/auth/verify-otp", {
      method: "POST",
      body: { email, otp },
    });
    return res.data || res;
  },

  // Reset password
  async resetPassword(email, otp, newPassword) {
    const res = await apiClient("/api/v1/auth/reset-password", {
      method: "POST",
      body: { email, otp, newPassword },
    });
    return res.data || res;
  },

  // Change password for logged-in user
  async changePassword(currentPassword, newPassword) {
    const res = await apiClient("/api/v1/auth/change-password", {
      method: "POST",
      body: { currentPassword, newPassword },
    });
    return res.data || res;
  },
};

export default AuthApi;

