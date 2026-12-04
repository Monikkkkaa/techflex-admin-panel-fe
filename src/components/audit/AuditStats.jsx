import React from "react";
import {
  ShieldAlert,
  PlusCircle,
  FileEdit,
  Trash2,
  CheckCircle,
  Activity,
} from "lucide-react";

export function AuditStats({ logs = [] }) {
  const total = logs.length;
  const createdCount = logs.filter(
    (l) => (l.action || "").toUpperCase() === "CREATE"
  ).length;
  const updatedCount = logs.filter(
    (l) => (l.action || "").toUpperCase() === "UPDATE"
  ).length;
  const deletedCount = logs.filter(
    (l) => (l.action || "").toUpperCase() === "DELETE"
  ).length;
  const approvedCount = logs.filter(
    (l) => (l.action || "").toUpperCase() === "APPROVE"
  ).length;

  return (
    <div className="audit-stats-grid">
      {/* 1. Total Events */}
      <div className="audit-kpi-card total">
        <div className="kpi-icon-row">
          <span className="kpi-card-title">TOTAL AUDIT EVENTS</span>
          <div className="audit-icon-wrap total">
            <Activity size={18} />
          </div>
        </div>
        <div className="kpi-main-number">{total}</div>
        <div className="kpi-subtext">
          <span className="live-pulse-dot" />
          <span>Realtime Supabase audit_logs</span>
        </div>
      </div>

      {/* 2. Created Events */}
      <div className="audit-kpi-card created">
        <div className="kpi-icon-row">
          <span className="kpi-card-title">RECORDS CREATED</span>
          <div className="audit-icon-wrap created">
            <PlusCircle size={18} />
          </div>
        </div>
        <div className="kpi-main-number text-emerald-600">{createdCount}</div>
        <div className="kpi-subtext">
          <span>New master/operational entries</span>
        </div>
      </div>

      {/* 3. Updated Events */}
      <div className="audit-kpi-card updated">
        <div className="kpi-icon-row">
          <span className="kpi-card-title">RECORDS MODIFIED</span>
          <div className="audit-icon-wrap updated">
            <FileEdit size={18} />
          </div>
        </div>
        <div className="kpi-main-number text-blue-600">{updatedCount}</div>
        <div className="kpi-subtext">
          <span>Edits with JSONB state diffs</span>
        </div>
      </div>

      {/* 4. Deleted Events */}
      <div className="audit-kpi-card deleted">
        <div className="kpi-icon-row">
          <span className="kpi-card-title">RECORDS DELETED</span>
          <div className="audit-icon-wrap deleted">
            <Trash2 size={18} />
          </div>
        </div>
        <div className="kpi-main-number text-rose-600">{deletedCount}</div>
        <div className="kpi-subtext">
          <span>Deletions logged for accountability</span>
        </div>
      </div>

      {/* 5. Approved Events */}
      <div className="audit-kpi-card approved">
        <div className="kpi-icon-row">
          <span className="kpi-card-title">ADMIN APPROVALS</span>
          <div className="audit-icon-wrap approved">
            <CheckCircle size={18} />
          </div>
        </div>
        <div className="kpi-main-number text-purple-600">{approvedCount}</div>
        <div className="kpi-subtext">
          <span>Verified production batches</span>
        </div>
      </div>
    </div>
  );
}

export default AuditStats;

