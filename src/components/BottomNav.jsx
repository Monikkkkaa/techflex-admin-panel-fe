import React from "react";
import {
  LayoutDashboard,
  Factory,
  ArrowDownLeft,
  Boxes,
  Menu,
} from "lucide-react";

export function BottomNav({ currentTab, setTab, onOpenMenu }) {
  const items = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
    { id: "production", label: "Production", icon: <Factory size={20} /> },
    { id: "material-in-out", label: "Materials", icon: <ArrowDownLeft size={20} /> },
    { id: "stock-balance", label: "Stock", icon: <Boxes size={20} /> },
  ];

  return (
    <nav className="bottom-nav-bar" aria-label="Mobile Bottom Navigation">
      {items.map((item) => {
        const isActive = currentTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className={`bottom-nav-item ${isActive ? "active" : ""}`}
            onClick={() => setTab(item.id)}
          >
            <span className="bottom-nav-icon">{item.icon}</span>
            <span className="bottom-nav-label">{item.label}</span>
          </button>
        );
      })}

      {/* Menu Drawer Opener */}
      <button
        type="button"
        className="bottom-nav-item menu-trigger"
        onClick={onOpenMenu}
        aria-label="Open Full Navigation Menu"
      >
        <span className="bottom-nav-icon">
          <Menu size={20} />
        </span>
        <span className="bottom-nav-label">More</span>
      </button>
    </nav>
  );
}

export default BottomNav;

