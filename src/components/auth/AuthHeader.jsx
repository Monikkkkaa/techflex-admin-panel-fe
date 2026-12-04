import React from "react";
import { ShieldCheck, Cloud, Lock } from "lucide-react";

export function AuthHeader({ subtitle = "Production & Inventory Management ERP" }) {
  return (
    <div className="auth-header-container">
      <div className="auth-brand-logo-row">
        <div className="brand-mark">♻</div>
        <div>
          <h1 className="auth-brand-title">TECHFLEX PLASTO</h1>
          <p className="auth-brand-subtitle">Kalol GIDC, Gandhinagar • Gujarat</p>
        </div>
      </div>
      <p className="auth-system-tagline">{subtitle}</p>

      {/* Live Security & Cloud Trust Badges */}
      <div className="auth-trust-badges">
        <span className="auth-trust-badge live-db">
          <Cloud size={13} />
          <span>Supabase Cloud DB</span>
        </span>
        <span className="auth-trust-badge security">
          <ShieldCheck size={13} />
          <span>TLS 1.3 / SSL</span>
        </span>
        <span className="auth-trust-badge rbac">
          <Lock size={13} />
          <span>RBAC Guard</span>
        </span>
      </div>
    </div>
  );
}

export default AuthHeader;

