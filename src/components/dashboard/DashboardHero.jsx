import React from "react";
import {
  Factory,
  ArrowDownLeft,
  Plus,
  Cloud,
  ShieldCheck,
  Receipt,
  Mail,
  Calendar,
} from "lucide-react";

export function DashboardHero({
  user,
  onOpenNewProduction,
  onOpenNewMaterial,
  onNavigate,
}) {
  const currentDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const userName = user?.name || (user?.role === "admin" ? "Techflex Admin" : "Floor Operator");
  const isAdmin = user?.role === "admin";

  return (
    <div className="dashboard-hero-banner">
      <div className="hero-content-col">
        <div className="hero-status-row">
          <span className="hero-plant-tag">Kalol GIDC Facility</span>
          <span className="hero-live-db-pill">
            <Cloud size={13} />
            <span>Supabase Cloud DB Active</span>
          </span>
          <span className="hero-date-badge">
            <Calendar size={13} />
            <span>{currentDate}</span>
          </span>
        </div>

        <h2 className="hero-title">
          Welcome back, <span className="hero-user-name">{userName}</span>
        </h2>
        <p className="hero-description">
          Real-time industrial dashboard for PP/HDPE granule extrusion, daily shifts,
          inventory balances, job-work tolling, and GST billing.
        </p>
      </div>

      <div className="hero-actions-col">
        <button
          type="button"
          className="primary-btn hero-btn"
          onClick={onOpenNewProduction}
        >
          <Plus size={16} />
          <span>New Daily Production</span>
        </button>

        <button
          type="button"
          className="secondary-btn hero-btn"
          onClick={onOpenNewMaterial}
        >
          <ArrowDownLeft size={16} />
          <span>Record Material IN/OUT</span>
        </button>

        <button
          type="button"
          className="secondary-btn hero-btn outline-btn"
          onClick={() => onNavigate("billing")}
        >
          <Receipt size={16} />
          <span>Invoicing & GST</span>
        </button>
      </div>
    </div>
  );
}

export default DashboardHero;

