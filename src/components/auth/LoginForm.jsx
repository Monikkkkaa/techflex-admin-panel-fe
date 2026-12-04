import React, { useState } from "react";
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
} from "lucide-react";
import { AuthApi } from "../../api/authApi";

export const STATIC_CREDENTIALS = {
  admin: {
    email: "admin@techflex.com",
    password: "admin123",
    role: "admin",
    name: "Techflex Admin",
    description: "Full access: Master data, edit, delete, production, and billing",
  },
  user: {
    email: "user@techflex.com",
    password: "user123",
    role: "standard",
    name: "Production Operator",
    description: "Operational access: Production entry, Material IN/OUT, Stock view",
  },
};

export function LoginForm({ onLogin, onForgot, apiBaseUrl }) {
  const [form, setForm] = useState({
    email: STATIC_CREDENTIALS.admin.email,
    password: STATIC_CREDENTIALS.admin.password,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeRole, setActiveRole] = useState("admin"); // 'admin' | 'user'

  const applyStaticCredentials = (type) => {
    setActiveRole(type);
    const cred = STATIC_CREDENTIALS[type];
    setForm({
      email: cred.email,
      password: cred.password,
    });
    setError("");
  };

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
      // 1. Authenticate strictly with backend API via AuthApi (signed JWT token & bcrypt check against Supabase DB)
      const data = await AuthApi.login(inputEmail, inputPass);
      if (data && data.token) {
        onLogin({
          token: data.token,
          admin: data.admin || {
            id: data.user?.id || (inputEmail.includes("admin") ? "usr-admin-1" : "usr-standard-1"),
            name: data.user?.name || (inputEmail.includes("admin") ? "Techflex Admin" : "Production Operator"),
            email: inputEmail,
            role: data.user?.role || (inputEmail.includes("admin") ? "admin" : "standard"),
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
          "🔴 Cannot connect to Backend Server (http://localhost:5000). Please start the backend service using 'npm run dev:backend'."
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
          <h2>Sign In to Terminal</h2>
          <p>Kalol GIDC Extrusion & Inventory System</p>
        </div>
      </div>

      {/* Static Credentials Quick-Fill Pills */}
      <div className="static-credentials-card">
        <div className="cred-card-header">
          <span>Quick Demo Roles (Click to Auto-fill):</span>
        </div>
        <div className="cred-options-grid">
          <button
            type="button"
            className={`cred-pill-btn ${activeRole === "admin" ? "active" : ""}`}
            onClick={() => applyStaticCredentials("admin")}
          >
            <div className="cred-role-tag admin">ADMIN</div>
            <div className="cred-info">
              <strong>admin@techflex.com</strong>
              <span>Pass: <code>admin123</code></span>
            </div>
          </button>

          <button
            type="button"
            className={`cred-pill-btn ${activeRole === "user" ? "active" : ""}`}
            onClick={() => applyStaticCredentials("user")}
          >
            <div className="cred-role-tag user">OPERATOR</div>
            <div className="cred-info">
              <strong>user@techflex.com</strong>
              <span>Pass: <code>user123</code></span>
            </div>
          </button>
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
              placeholder="e.g. admin@techflex.com"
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
          <div className="auth-label-row">
            <span className="auth-input-label">Password</span>
            <button
              type="button"
              className="auth-inline-link"
              onClick={onForgot}
            >
              Forgot password?
            </button>
          </div>
          <div className="input-icon password-input-container">
            <Lock size={18} className="auth-field-icon" />
            <input
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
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

