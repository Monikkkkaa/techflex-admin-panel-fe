import React, { useState } from "react";
import { AuthHeader } from "./auth/AuthHeader";
import { LoginForm, STATIC_CREDENTIALS } from "./auth/LoginForm";
import { ForgotPasswordFlow } from "./auth/ForgotPasswordFlow";
import { SecurityBadgeCard } from "./auth/SecurityBadgeCard";

export { STATIC_CREDENTIALS };

export function Auth({ onLogin, apiBaseUrl }) {
  const [authView, setAuthView] = useState("login"); // 'login' | 'forgot'

  return (
    <div className="auth-page">
      <div className="auth-shell-wrapper">
        {/* Left Column / Brand & Security Info (on md/lg screens) */}
        <div className="auth-brand-showcase">
          <AuthHeader />
          <SecurityBadgeCard />
        </div>

        {/* Right Column / Interactive Auth Form Card */}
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
            {authView === "login" && (
              <LoginForm
                onLogin={onLogin}
                onForgot={() => setAuthView("forgot")}
                apiBaseUrl={apiBaseUrl}
              />
            )}

            {authView === "forgot" && (
              <ForgotPasswordFlow
                onBack={() => setAuthView("login")}
                apiBaseUrl={apiBaseUrl}
              />
            )}
          </div>

          {/* Plant Floor Terminal Status Info */}
          <div className="auth-terminal-meta">
            <span>Techflex ERP v2.6.0 • Production Build</span>
            <span>•</span>
            <span>Supabase Cloud Sync Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Auth;
