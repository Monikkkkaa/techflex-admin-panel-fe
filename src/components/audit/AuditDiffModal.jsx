import React, { useState } from "react";
import {
  X,
  Copy,
  Check,
  ShieldCheck,
  Clock,
  User,
  Layers,
  ArrowRight,
  FileCode,
} from "lucide-react";

export function AuditDiffModal({ log, onClose }) {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState("split"); // 'split' | 'old' | 'new'

  if (!log) return null;

  const oldData = log.oldData || log.old_data;
  const newData = log.newData || log.new_data;
  const entity = log.entityName || log.entity_name || "Unknown Entity";
  const entityId = log.entityId || log.entity_id || "—";
  const user = log.userEmail || log.user_email || "System";
  const timestamp = new Date(log.createdAt || log.created_at || Date.now()).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "medium",
  });
  const action = (log.action || "UPDATE").toUpperCase();

  const getActionBadgeClass = (act) => {
    switch (act) {
      case "CREATE":
        return "badge-create";
      case "UPDATE":
        return "badge-update";
      case "DELETE":
        return "badge-delete";
      case "APPROVE":
        return "badge-approve";
      default:
        return "badge-default";
    }
  };

  const handleCopy = () => {
    const payload = JSON.stringify(
      {
        id: log.id,
        action,
        entity,
        entityId,
        userEmail: user,
        timestamp,
        details: log.details,
        oldData,
        newData,
      },
      null,
      2
    );
    navigator.clipboard.writeText(payload);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal audit-diff-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="modal-header">
          <div className="audit-modal-title-row">
            <div className="audit-modal-icon">
              <FileCode size={22} />
            </div>
            <div>
              <div className="audit-action-header-line">
                <span className={`audit-action-badge ${getActionBadgeClass(action)}`}>
                  {action}
                </span>
                <span className="audit-entity-name">{entity}</span>
                {entityId && entityId !== "—" && (
                  <span className="audit-entity-id">#{String(entityId).slice(0, 10)}</span>
                )}
              </div>
              <p className="modal-subtitle">
                Cryptographic JSONB State Diff & Verification
              </p>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Audit Meta Bar */}
        <div className="audit-diff-meta-bar">
          <div className="meta-pill">
            <User size={13} />
            <span>Actor: <strong>{user}</strong></span>
          </div>
          <div className="meta-pill">
            <Clock size={13} />
            <span>Timestamp: <strong>{timestamp}</strong></span>
          </div>
          <div className="meta-pill">
            <Layers size={13} />
            <span>Audit Event ID: <code>{String(log.id).slice(0, 12)}</code></span>
          </div>
        </div>

        {/* Details / Summary */}
        {log.details && (
          <div className="audit-diff-summary-card">
            <strong>Activity Description:</strong>
            <p>{log.details}</p>
          </div>
        )}

        {/* Mobile Tab Selector */}
        <div className="audit-diff-tab-selector">
          <button
            type="button"
            className={`diff-tab-btn ${activeTab === "split" ? "active" : ""}`}
            onClick={() => setActiveTab("split")}
          >
            Split View (Side-by-Side)
          </button>
          <button
            type="button"
            className={`diff-tab-btn ${activeTab === "old" ? "active" : ""}`}
            onClick={() => setActiveTab("old")}
          >
            Previous State
          </button>
          <button
            type="button"
            className={`diff-tab-btn ${activeTab === "new" ? "active" : ""}`}
            onClick={() => setActiveTab("new")}
          >
            New State
          </button>
        </div>

        {/* State Comparison Grid */}
        <div className={`audit-diff-grid ${activeTab}`}>
          {/* Previous State */}
          {(activeTab === "split" || activeTab === "old") && (
            <div className="diff-column old-state">
              <div className="diff-col-header">
                <span className="diff-col-title old">Previous State (old_data)</span>
                <span className="diff-col-badge old">
                  {oldData ? "Modified / Deleted" : "Initial Record"}
                </span>
              </div>
              <pre className="diff-pre-box old">
                <code>
                  {oldData
                    ? JSON.stringify(oldData, null, 2)
                    : "// No previous state (Record was newly created)"}
                </code>
              </pre>
            </div>
          )}

          {/* New State */}
          {(activeTab === "split" || activeTab === "new") && (
            <div className="diff-column new-state">
              <div className="diff-col-header">
                <span className="diff-col-title new">New State (new_data)</span>
                <span className="diff-col-badge new">
                  {newData ? "Committed to DB" : "Purged / Deleted"}
                </span>
              </div>
              <pre className="diff-pre-box new">
                <code>
                  {newData
                    ? JSON.stringify(newData, null, 2)
                    : "// No new state (Record was deleted from database)"}
                </code>
              </pre>
            </div>
          )}
        </div>

        {/* Modal Actions */}
        <div className="modal-actions audit-diff-actions">
          <button
            type="button"
            className="secondary-btn"
            onClick={handleCopy}
            title="Copy entire audit log payload to clipboard"
          >
            {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
            <span>{copied ? "Copied JSON!" : "Copy Full JSON"}</span>
          </button>
          <button type="button" className="primary-btn" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export default AuditDiffModal;

