import React from "react";
import {
  ShieldCheck,
  User,
  LogOut,
  RefreshCw,
  Menu,
  X,
  Cloud,
  Layers,
} from "lucide-react";

export function Navbar({
  currentTab,
  user,
  onSwitchRole,
  onLogout,
  onToggleMobileMenu,
  isMobileMenuOpen = false,
  isBackendOnline = null,
}) {
  const isAdmin = user?.role === "admin";

  const titles = {
    dashboard: "Operations Overview",
    production: "Daily Production & Calculations",
    "material-in-out": "Material IN / OUT & Job-Work",
    "stock-balance": "Ready Stock & Stock Balances",
    "master-data": "Master Data Configuration",
    inquiries: "Customer Inquiries & Leads",
    billing: "Invoicing & GST 18% Billing",
    audit: "Security & Audit Trail",
  };

  const currentTitle = titles[currentTab] || "Operations Dashboard";

  return (
    <header className="topbar">
      <div className="topbar-left">
        {/* Mobile Hamburger Toggle Button */}
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onToggleMobileMenu}
          title={isMobileMenuOpen ? "Close Navigation Menu" : "Open Navigation Menu"}
          aria-label={isMobileMenuOpen ? "Close Navigation Menu" : "Open Navigation Menu"}
        >
          {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <div className="topbar-title-wrap">
          <div className="topbar-eyebrow-row">
            <span className="eyebrow">Techflex Plasto ERP</span>
            {isBackendOnline === true && (
              <span className="topbar-db-badge online">
                <span className="topbar-db-dot" />
                <span>DB Live Connected</span>
              </span>
            )}
            {isBackendOnline === false && (
              <span className="topbar-db-badge offline">
                <span className="topbar-db-dot" />
                <span>Backend Offline</span>
              </span>
            )}
            {isBackendOnline === null && (
              <span className="topbar-db-badge connecting">
                <Cloud size={11} />
                <span>Connecting DB...</span>
              </span>
            )}
          </div>
          <h1 className="topbar-heading">{currentTitle}</h1>
        </div>
      </div>

      <div className="topbar-right">
        {/* Role Toggle Pill */}
        <button
          type="button"
          className="role-switch-pill"
          onClick={onSwitchRole}
          title="Click to toggle between Admin and Standard User permissions"
        >
          <div className={`role-dot ${isAdmin ? "admin" : "standard"}`} />
          <span className="role-text-badge">
            {isAdmin ? "Admin Role" : "Floor Operator"}
          </span>
          <span className="role-action-hint">
            (Switch to {isAdmin ? "Operator" : "Admin"})
          </span>
        </button>

        {/* User Avatar & Logout */}
        <div className="topbar-user-cell">
          <div className="topbar-avatar" title={user?.email || "Signed In"}>
            {user?.name ? user.name.charAt(0).toUpperCase() : "A"}
          </div>
          <button
            type="button"
            className="logout-btn"
            onClick={onLogout}
            title="Sign Out of ERP System"
          >
            <LogOut size={16} />
            <span className="logout-text">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
