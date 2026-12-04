import React from "react";
import {
  Factory,
  ArrowDownLeft,
  Boxes,
  Receipt,
  Mail,
  Database,
  ShieldAlert,
} from "lucide-react";

export function QuickNavShortcuts({ onNavigate, isAdmin = true }) {
  const shortcuts = [
    {
      id: "production",
      icon: <Factory size={20} className="text-blue-500" />,
      title: "Daily Production",
      desc: "Record extrusion, calculate wastage & lump weights",
    },
    {
      id: "material-in-out",
      icon: <ArrowDownLeft size={20} className="text-emerald-500" />,
      title: "Material IN / OUT",
      desc: "Log raw material receipts & client finished goods dispatches",
    },
    {
      id: "stock-balance",
      icon: <Boxes size={20} className="text-purple-500" />,
      title: "Ready Stock Balances",
      desc: "Live warehouse inventory aggregated by material and colour",
    },
    {
      id: "billing",
      icon: <Receipt size={20} className="text-indigo-500" />,
      title: "Invoicing & GST 18%",
      desc: "Create tax invoices, compute CGST/SGST, and track payments",
    },
    {
      id: "inquiries",
      icon: <Mail size={20} className="text-amber-500" />,
      title: "Contact Leads",
      desc: "Manage direct CRM buyer inquiries & job-work quote requests",
    },
    {
      id: "master-data",
      icon: <Database size={20} className="text-cyan-500" />,
      title: "Master Data",
      desc: "Configure parties, materials, bag sizes, and plant shifts",
    },
    ...(isAdmin
      ? [
          {
            id: "audit",
            icon: <ShieldAlert size={20} className="text-rose-500" />,
            title: "Security & Audit Trail",
            desc: "Inspect immutable system events and JSONB state diffs",
          },
        ]
      : []),
  ];

  return (
    <div className="quick-shortcuts-section">
      <div className="shortcuts-header">
        <h4>Fast Floor Navigation</h4>
        <p>1-Click shortcuts to core ERP operational modules</p>
      </div>

      <div className="shortcuts-grid">
        {shortcuts.map((sc) => (
          <button
            key={sc.id}
            type="button"
            className="shortcut-card-btn"
            onClick={() => onNavigate(sc.id)}
          >
            <div className="shortcut-icon-box">{sc.icon}</div>
            <div className="shortcut-text">
              <strong>{sc.title}</strong>
              <p>{sc.desc}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export default QuickNavShortcuts;

