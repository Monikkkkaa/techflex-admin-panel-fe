import React from "react";
import { AuthHeader } from "./auth/AuthHeader";
import { LoginForm } from "./auth/LoginForm";
import { SecurityBadgeCard } from "./auth/SecurityBadgeCard";

export function Auth({ onLogin }) {
  return (
    <div className="auth-page">
      <div className="auth-shell-wrapper">
        {/* Left Column / Brand & Animated Industrial Showcase (on lg screens) */}
        <div className="auth-brand-showcase">
          <AuthHeader />
          <SecurityBadgeCard />
        </div>

        {/* Right Column / Clean Admin Sign-In Card */}
        <div className="auth-card-container">
          {/* Mobile-only brand banner */}
          <div className="auth-mobile-header">
            <div className="brand-mark small">♻</div>
            <div>
              <h2 className="mobile-brand-title">TECHFLEX PLASTO</h2>
              <p className="mobile-brand-subtitle">Kalol GIDC ERP Terminal</p>
            </div>
          </div>

          <div className="auth-card">
            <LoginForm onLogin={onLogin} />
          </div>

          {/* Plant Floor Terminal Status Info */}
          <div className="auth-terminal-meta">
            <span>Techflex ERP • Operations Portal</span>
            <span>•</span>
            <span>Kalol GIDC Facility</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Auth;
