import React, { useState } from "react";
import {
  ArrowLeft,
  KeyRound,
  Mail,
  Send,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { AuthApi } from "../../api/authApi";

export function ForgotPasswordFlow({ onBack, apiBaseUrl }) {
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: Reset
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  const clearAlerts = () => {
    setMessage("");
    setError("");
  };

  const handleSendOtp = async (event) => {
    event.preventDefault();
    clearAlerts();

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError("Please enter your registered email address.");
      return;
    }

    try {
      setLoading(true);
      const data = await AuthApi.forgotPassword(cleanEmail);
      setMessage(
        data?.message ||
          (data?.demoOtp
            ? `Verification OTP sent! Code: ${data.demoOtp}`
            : "OTP sent successfully to your email.")
      );
      setStep(2);
      setResendCooldown(30);
    } catch (err) {
      setError(err.message || "Failed to send OTP. Please check email address.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (event) => {
    event.preventDefault();
    clearAlerts();

    const cleanOtp = otp.trim();
    if (!cleanOtp || cleanOtp.length < 6) {
      setError("Please enter the complete 6-digit OTP code.");
      return;
    }

    try {
      setLoading(true);
      await AuthApi.verifyOtp(email.trim().toLowerCase(), cleanOtp);
      setMessage("OTP verified successfully. Please enter your new password.");
      setStep(3);
    } catch (err) {
      setError(err.message || "Invalid or expired OTP code.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (event) => {
    event.preventDefault();
    clearAlerts();

    if (!newPassword || newPassword.length < 6) {
      setError("New password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match. Please verify both fields.");
      return;
    }

    try {
      setLoading(true);
      await AuthApi.resetPassword(email.trim().toLowerCase(), otp.trim(), newPassword);
      setMessage("Password updated successfully! Redirecting to sign in...");
      setTimeout(() => {
        onBack();
      }, 1500);
    } catch (err) {
      setError(err.message || "Could not update password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Password Strength Estimator
  const getPasswordStrength = (pass) => {
    if (!pass) return { label: "", color: "" };
    if (pass.length < 6) return { label: "Too Short", color: "#ef4444" };
    const hasNum = /\d/.test(pass);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pass);
    if (pass.length >= 8 && hasNum && hasSpecial) return { label: "Strong", color: "#10b981" };
    if (pass.length >= 6 && hasNum) return { label: "Medium", color: "#f59e0b" };
    return { label: "Weak", color: "#ef4444" };
  };

  const strength = getPasswordStrength(newPassword);

  return (
    <div className="forgot-password-wrapper">
      <button type="button" className="auth-back-btn" onClick={onBack}>
        <ArrowLeft size={16} />
        <span>Back to Sign In</span>
      </button>

      <div className="auth-heading">
        <div className="auth-heading-icon forgot">
          <KeyRound size={28} />
        </div>
        <div>
          <h2>Reset Password</h2>
          <p>Secure password recovery via email verification OTP</p>
        </div>
      </div>

      {/* 3-Step Stepper Progress Bar */}
      <div className="auth-stepper">
        <div className={`stepper-step ${step >= 1 ? "active" : ""} ${step > 1 ? "completed" : ""}`}>
          <div className="stepper-circle">{step > 1 ? "✓" : "1"}</div>
          <span className="stepper-label">Email</span>
        </div>
        <div className={`stepper-line ${step >= 2 ? "active" : ""}`} />
        <div className={`stepper-step ${step >= 2 ? "active" : ""} ${step > 2 ? "completed" : ""}`}>
          <div className="stepper-circle">{step > 2 ? "✓" : "2"}</div>
          <span className="stepper-label">Verify OTP</span>
        </div>
        <div className={`stepper-line ${step >= 3 ? "active" : ""}`} />
        <div className={`stepper-step ${step === 3 ? "active" : ""}`}>
          <div className="stepper-circle">3</div>
          <span className="stepper-label">New Password</span>
        </div>
      </div>

      {/* Step 1: Request OTP */}
      {step === 1 && (
        <form onSubmit={handleSendOtp} className="form-stack auth-form-stack">
          <label>
            <span className="auth-input-label">Registered ERP Email</span>
            <div className="input-icon">
              <Mail size={18} className="auth-field-icon" />
              <input
                type="email"
                placeholder="e.g. admin@techflex.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                required
                autoFocus
              />
            </div>
          </label>
          <div className="auth-hint-text">
            <span>We will send a 6-digit one-time passcode to this email address.</span>
          </div>

          <button
            type="submit"
            className="primary-btn auth-submit-btn"
            disabled={loading}
          >
            {loading ? "Sending Passcode..." : "Send Verification OTP"}
          </button>
        </form>
      )}

      {/* Step 2: Verify 6-digit OTP */}
      {step === 2 && (
        <form onSubmit={handleVerifyOtp} className="form-stack auth-form-stack">
          <div className="auth-otp-target-badge">
            <Mail size={14} />
            <span>Sent code to: <strong>{email}</strong></span>
          </div>

          <label>
            <span className="auth-input-label">6-Digit Verification Code</span>
            <div className="input-icon">
              <Send size={18} className="auth-field-icon" />
              <input
                type="text"
                placeholder="123456"
                maxLength="6"
                pattern="[0-9]{6}"
                className="auth-otp-input"
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value.replace(/\D/g, ""));
                  setError("");
                }}
                required
                autoFocus
              />
            </div>
          </label>

          <div className="auth-resend-row">
            <span className="auth-hint-text">Didn't receive the code?</span>
            <button
              type="button"
              className="auth-inline-link"
              onClick={handleSendOtp}
              disabled={loading}
            >
              Resend OTP
            </button>
          </div>

          <button
            type="submit"
            className="primary-btn auth-submit-btn"
            disabled={loading || otp.length !== 6}
          >
            {loading ? "Verifying..." : "Verify & Continue"}
          </button>
        </form>
      )}

      {/* Step 3: Set New Password */}
      {step === 3 && (
        <form onSubmit={handleResetPassword} className="form-stack auth-form-stack">
          <label>
            <span className="auth-input-label">New Password (min 6 characters)</span>
            <div className="input-icon password-input-container">
              <Lock size={18} className="auth-field-icon" />
              <input
                type={showNewPassword ? "text" : "password"}
                placeholder="Enter strong password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setError("");
                }}
                required
                autoFocus
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowNewPassword(!showNewPassword)}
                title={showNewPassword ? "Hide password" : "Show password"}
              >
                {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>

          {newPassword && (
            <div className="auth-strength-meter">
              <div className="strength-bar-bg">
                <div
                  className="strength-bar-fill"
                  style={{
                    backgroundColor: strength.color,
                    width:
                      strength.label === "Strong"
                        ? "100%"
                        : strength.label === "Medium"
                        ? "66%"
                        : "33%",
                  }}
                />
              </div>
              <span className="strength-label" style={{ color: strength.color }}>
                Strength: {strength.label}
              </span>
            </div>
          )}

          <label>
            <span className="auth-input-label">Confirm New Password</span>
            <div className="input-icon password-input-container">
              <Lock size={18} className="auth-field-icon" />
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setError("");
                }}
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                title={showConfirmPassword ? "Hide password" : "Show password"}
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>

          <button
            type="submit"
            className="primary-btn auth-submit-btn"
            disabled={loading}
          >
            {loading ? "Updating Credentials..." : "Update Password & Sign In"}
          </button>
        </form>
      )}

      {message && (
        <div className="success-box auth-alert-box">
          <CheckCircle2 size={16} />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="error-box auth-alert-box">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}

export default ForgotPasswordFlow;

