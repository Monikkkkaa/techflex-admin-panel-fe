import React, { useState } from "react";
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import { AuthApi } from "../../api/authApi";

export function LoginForm({ onLogin }) {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const inputEmail = form.email.trim().toLowerCase();
    const inputPass = form.password.trim();

    if (!inputEmail || !inputPass) {
      setError("Email address and password are required.");
      return;
    }

    setLoading(true);

    try {
      const data = await AuthApi.login(inputEmail, inputPass);
      if (data && data.token) {
        onLogin({
          token: data.token,
          admin: data.admin || {
            id: data.user?.id || "usr-admin-1",
            name: data.user?.name || "Techflex Admin",
            email: inputEmail,
            role: data.user?.role || "admin",
          },
        });
        return;
      }
      throw new Error(data?.message || "Invalid credentials provided.");
    } catch (apiErr) {
      console.error("[Auth] Login error:", apiErr.message);
      const isNetworkErr =
        apiErr.message.includes("Failed to fetch") ||
        apiErr.message.includes("NetworkError") ||
        apiErr.message.includes("refused") ||
        apiErr.message.includes("Load failed");

      if (isNetworkErr) {
        setError(
          "Cannot connect to Backend Server (http://localhost:5000). Please start the backend service using 'npm run dev:backend'."
        );
      } else {
        setError(apiErr.message || "Invalid email or password. Please verify your credentials.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-form-wrapper">
      <div className="auth-heading">
        <div className="auth-heading-icon">
          <ShieldCheck size={28} />
        </div>
        <div>
          <h2>Admin Sign In</h2>
          <p>Kalol GIDC Extrusion &amp; Inventory Terminal</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="form-stack auth-form-stack">
        <label>
          <span className="auth-input-label">Email Address</span>
          <div className="input-icon">
            <Mail size={18} className="auth-field-icon" />
            <input
              type="email"
              autoComplete="email"
              placeholder="Enter admin email"
              value={form.email}
              onChange={(e) => {
                setForm({ ...form, email: e.target.value });
                setError("");
              }}
              required
            />
          </div>
        </label>

        <label>
          <span className="auth-input-label">Password</span>
          <div className="input-icon password-input-container">
            <Lock size={18} className="auth-field-icon" />
            <input
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter password"
              value={form.password}
              onChange={(e) => {
                setForm({ ...form, password: e.target.value });
                setError("");
              }}
              required
            />
            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowPassword(!showPassword)}
              title={showPassword ? "Hide password" : "Show password"}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </label>

        {error && (
          <div className="error-box auth-error-box">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <div className="auth-remember-row">
          <label className="auth-checkbox-label">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>Remember session on this computer</span>
          </label>
        </div>

        <button
          type="submit"
          className="primary-btn auth-submit-btn"
          disabled={loading}
        >
          {loading ? (
            <span className="auth-btn-loading">
              <span className="auth-spinner" />
              <span>Authenticating...</span>
            </span>
          ) : (
            <span className="auth-btn-content">
              <span>Sign In to Dashboard</span>
              <ArrowRight size={18} />
            </span>
          )}
        </button>
      </form>
    </div>
  );
}

export default LoginForm;

