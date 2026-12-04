import React from "react";
import { ShieldCheck, KeyRound, Database, RefreshCw, CheckCircle2 } from "lucide-react";

export function SecurityBadgeCard() {
  const securityFeatures = [
    {
      icon: <KeyRound size={16} className="text-amber-500" />,
      title: "10-Round Salted Bcrypt",
      desc: "All passwords are cryptographically hashed and verified on every login request.",
    },
    {
      icon: <ShieldCheck size={16} className="text-emerald-500" />,
      title: "Role-Based Access Control",
      desc: "Admin gets complete operational & billing privileges; Operators enter floor data safely.",
    },
    {
      icon: <Database size={16} className="text-blue-500" />,
      title: "Supabase Cloud Database",
      desc: "Realtime PostgreSQL backend with schema constraints and automated foreign keys.",
    },
    {
      icon: <RefreshCw size={16} className="text-indigo-500" />,
      title: "Realtime API & Cloud Sync",
      desc: "Strict live sync with backend API ensuring zero data drift, real database constraints, and audit logging.",
    },
  ];

  return (
    <div className="auth-security-panel">
      <div className="auth-security-header">
        <div className="security-icon-circle">
          <ShieldCheck size={20} />
        </div>
        <div>
          <h3>Enterprise ERP Security</h3>
          <p>Production data is protected by industry standard encryption</p>
        </div>
      </div>

      <div className="auth-security-list">
        {securityFeatures.map((item, index) => (
          <div key={index} className="auth-security-item">
            <div className="auth-sec-icon-box">{item.icon}</div>
            <div className="auth-sec-text">
              <strong>{item.title}</strong>
              <p>{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="auth-security-footer">
        <CheckCircle2 size={14} className="text-emerald-500" />
        <span>Kalol GIDC Extrusion & Granulation Facility Terminal</span>
      </div>
    </div>
  );
}

export default SecurityBadgeCard;

