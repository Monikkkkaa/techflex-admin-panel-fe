import React, { useState } from "react";
import {
  LayoutDashboard,
  Factory,
  ArrowDownLeft,
  Boxes,
  Database,
  Mail,
  Receipt,
  ShieldAlert,
  ShieldCheck,
  User,
  LogOut,
  RefreshCw,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

export function Sidebar({
  currentTab,
  setTab,
  user,
  onSwitchRole,
  onLogout,
  isOpen = false,
  onClose,
  isCollapsed = false,
  onToggleCollapse,
  navCounts = {},
}) {
  const isAdmin = user?.role === "admin";

  const [collapsedGroups, setCollapsedGroups] = useState({
    operations: false,
    inventory: false,
    admin: false,
  });

  const toggleGroup = (groupKey) => {
    setCollapsedGroups((prev) => ({
      ...prev,
      [groupKey]: !prev[groupKey],
    }));
  };

  const navGroups = [
    {
      key: "operations",
      title: "Core Operations",
      items: [
        {
          id: "dashboard",
          label: "Dashboard",
          icon: <LayoutDashboard size={19} />,
          badge: null,
        },
        {
          id: "production",
          label: "Daily Production",
          icon: <Factory size={19} />,
          badge:
            navCounts.pendingProduction > 0
              ? `${navCounts.pendingProduction} Pending`
              : navCounts.production > 0
              ? String(navCounts.production)
              : "Core",
          badgeType: navCounts.pendingProduction > 0 ? "warn" : "default",
        },
        {
          id: "material-in-out",
          label: "Material IN / OUT",
          icon: <ArrowDownLeft size={19} />,
          badge: navCounts.materials > 0 ? String(navCounts.materials) : null,
          badgeType: "default",
        },
      ],
    },
    {
      key: "inventory",
      title: "Inventory & Finance",
      items: [
        {
          id: "stock-balance",
          label: "Ready Stock & Balance",
          icon: <Boxes size={19} />,
          badge:
            navCounts.lowStock > 0
              ? `${navCounts.lowStock} Low`
              : navCounts.stock > 0
              ? String(navCounts.stock)
              : null,
          badgeType: navCounts.lowStock > 0 ? "warn" : "default",
        },
        {
          id: "billing",
          label: "Invoices & GST",
          icon: <Receipt size={19} />,
          badge:
            navCounts.unpaidInvoices > 0
              ? `${navCounts.unpaidInvoices} Due`
              : null,
          badgeType: navCounts.unpaidInvoices > 0 ? "warn" : "default",
        },
        {
          id: "inquiries",
          label: "Contact Inquiries",
          icon: <Mail size={19} />,
          badge:
            navCounts.inquiries > 0 ? `${navCounts.inquiries} New` : null,
          badgeType: navCounts.inquiries > 0 ? "accent" : "default",
        },
      ],
    },
    {
      key: "admin",
      title: "System & Governance",
      items: [
        {
          id: "master-data",
          label: "Master Data",
          icon: <Database size={19} />,
          badge: isAdmin ? "Admin" : null,
          badgeType: "accent",
        },
        {
          id: "audit",
          label: "Audit Trail",
          icon: <ShieldAlert size={19} />,
          badge: isAdmin ? "Security" : null,
          badgeType: "default",
        },
      ],
    },
  ];

  const handleSelectTab = (tabId) => {
    setTab(tabId);
    if (onClose) onClose();
  };

  return (
    <>
      {/* Mobile / Tablet Backdrop Overlay */}
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-label="Close navigation overlay"
        />
      )}

      <aside
        className={`sidebar ${isOpen ? "open" : ""} ${
          isCollapsed ? "collapsed" : ""
        }`}
      >
        {/* Sidebar Brand Header */}
        <div className="sidebar-logo">
          <div className="sidebar-brand-group">
            <div className="brand-mark small" title="Techflex Plasto ERP">
              ♻
            </div>
            <div className="sidebar-brand-text">
              <h2>TECHFLEX</h2>
              <p>Production &amp; Inventory</p>
            </div>
          </div>

          {/* Desktop Collapse/Expand Rail Button */}
          {onToggleCollapse && (
            <button
              type="button"
              className="sidebar-collapse-btn"
              onClick={onToggleCollapse}
              title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isCollapsed ? (
                <PanelLeftOpen size={17} />
              ) : (
                <PanelLeftClose size={17} />
              )}
            </button>
          )}

          {/* Close button on mobile/tablet drawer */}
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            title="Close sidebar"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Active Role Switcher Card */}
        <div
          className="role-badge-card"
          title={
            isCollapsed
              ? `${
                  isAdmin ? "Admin (Full Control)" : "Standard User"
                } — Click button to switch`
              : undefined
          }
        >
          <div className="role-info">
            <div className="role-icon-wrap">
              {isAdmin ? (
                <ShieldCheck size={18} className="role-icon-admin" />
              ) : (
                <User size={18} className="role-icon-user" />
              )}
            </div>
            <div className="role-text-col">
              <span className="role-label">Active Role</span>
              <strong className="role-name">
                {isAdmin ? "Admin (Full Control)" : "Standard User"}
              </strong>
            </div>
          </div>
          <button
            type="button"
            className="switch-role-btn"
            onClick={onSwitchRole}
            title={`Switch to ${isAdmin ? "Standard User" : "Admin"}`}
          >
            <RefreshCw size={13} />
            <span className="switch-role-label">
              Switch to {isAdmin ? "Standard User" : "Admin"}
            </span>
          </button>
        </div>

        {/* Grouped Interactive Navigation */}
        <nav className="sidebar-nav" aria-label="Main Sidebar Navigation">
          {navGroups.map((group) => {
            const isGroupCollapsed = !isCollapsed && collapsedGroups[group.key];
            return (
              <div key={group.key} className="nav-group">
                {!isCollapsed && (
                  <button
                    type="button"
                    className="nav-group-header"
                    onClick={() => toggleGroup(group.key)}
                    aria-expanded={!isGroupCollapsed}
                  >
                    <span>{group.title}</span>
                    {isGroupCollapsed ? (
                      <ChevronRight size={13} />
                    ) : (
                      <ChevronDown size={13} />
                    )}
                  </button>
                )}

                {!isGroupCollapsed && (
                  <div className="nav-group-items">
                    {group.items.map((item) => {
                      const isActive = currentTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={`nav-item ${isActive ? "active" : ""}`}
                          onClick={() => handleSelectTab(item.id)}
                          title={isCollapsed ? item.label : undefined}
                          data-tooltip={item.label}
                        >
                          <span className="nav-icon">{item.icon}</span>
                          <span className="nav-text">{item.label}</span>
                          {item.badge && (
                            <span
                              className={`nav-pill ${
                                item.badgeType === "warn"
                                  ? "pill-warn"
                                  : item.badgeType === "accent"
                                  ? "pill-accent"
                                  : ""
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                          {isCollapsed && item.badgeType === "warn" && (
                            <span className="nav-collapsed-dot" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Footer Profile & Logout */}
        <div className="sidebar-footer">
          <div
            className="user-profile-row"
            title={`${user?.name || "Techflex Admin"} (${
              user?.email || "admin@techflex.com"
            })`}
          >
            <div className="user-avatar-mini">
              {user?.name ? user.name.charAt(0).toUpperCase() : "A"}
              <span className="user-online-dot" />
            </div>
            <div className="user-details-mini">
              <strong>{user?.name || "Techflex Admin"}</strong>
              <span>{user?.email || "admin@techflex.com"}</span>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={onLogout}
            title="Sign Out"
          >
            <LogOut size={16} />
            <span className="logout-label">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
