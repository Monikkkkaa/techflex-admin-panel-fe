import React from "react";
import {
  ShieldAlert,
  Eye,
  Clock,
  User,
  Layers,
  ArrowRight,
  FileCode,
} from "lucide-react";

export function AuditTable({ logs = [], onSelectLog }) {
  const getActionBadgeClass = (act) => {
    switch ((act || "").toUpperCase()) {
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

  if (!logs || logs.length === 0) {
    return (
      <div className="empty-state audit-empty-state">
        <ShieldAlert size={48} className="empty-icon" />
        <h3>No Audit Events Found</h3>
        <p>
          No system operations match your current filter criteria. Try adjusting the
          action, entity, user, or date filters above.
        </p>
      </div>
    );
  }

  return (
    <div className="audit-table-wrapper">
      {/* ================= DESKTOP TABLE VIEW (>= 768px) ================= */}
      <div className="table-wrap desktop-only-table">
        <table className="audit-data-table">
          <thead>
            <tr>
              <th style={{ width: "160px" }}>Timestamp</th>
              <th style={{ width: "110px" }}>Action</th>
              <th style={{ width: "160px" }}>Entity</th>
              <th style={{ width: "180px" }}>Actor / User</th>
              <th>Activity Description</th>
              <th style={{ width: "130px", textAlign: "right" }}>State Diff</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => {
              const action = (log.action || "UPDATE").toUpperCase();
              const entity = log.entityName || log.entity_name || "Record";
              const entityId = log.entityId || log.entity_id;
              const user = log.userEmail || log.user_email || "System";
              const dateStr = new Date(
                log.createdAt || log.created_at || Date.now()
              ).toLocaleString("en-IN", {
                dateStyle: "short",
                timeStyle: "short",
              });
              const hasDiff = Boolean(
                log.oldData || log.old_data || log.newData || log.new_data
              );

              return (
                <tr key={log.id} className="audit-table-row">
                  <td className="audit-time-cell">
                    <div className="time-cell-content">
                      <Clock size={13} className="time-icon" />
                      <span>{dateStr}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`audit-action-badge ${getActionBadgeClass(action)}`}>
                      {action}
                    </span>
                  </td>
                  <td>
                    <div className="audit-entity-cell">
                      <strong className="entity-title">{entity}</strong>
                      {entityId && (
                        <span className="entity-id-tag">
                          #{String(entityId).slice(0, 8)}...
                        </span>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="audit-user-cell">
                      <User size={13} className="user-icon" />
                      <span className="user-email-text">{user}</span>
                    </div>
                  </td>
                  <td className="audit-details-cell">
                    <span className="details-text">{log.details || "—"}</span>
                  </td>
                  <td style={{ textAlign: "right" }}>
                    {hasDiff ? (
                      <button
                        type="button"
                        className="secondary-btn view-diff-btn"
                        onClick={() => onSelectLog(log)}
                        title="Inspect JSONB state diff"
                      >
                        <Eye size={13} />
                        <span>View Diff</span>
                      </button>
                    ) : (
                      <span className="no-diff-label">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ================= MOBILE CARDS VIEW (< 768px) ================= */}
      <div className="mobile-only-cards audit-mobile-cards">
        {logs.map((log) => {
          const action = (log.action || "UPDATE").toUpperCase();
          const entity = log.entityName || log.entity_name || "Record";
          const entityId = log.entityId || log.entity_id;
          const user = log.userEmail || log.user_email || "System";
          const dateStr = new Date(
            log.createdAt || log.created_at || Date.now()
          ).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
          });
          const hasDiff = Boolean(
            log.oldData || log.old_data || log.newData || log.new_data
          );

          return (
            <div key={log.id} className="audit-card-item">
              <div className="audit-card-top-row">
                <span className={`audit-action-badge ${getActionBadgeClass(action)}`}>
                  {action}
                </span>
                <span className="audit-card-time">{dateStr}</span>
              </div>

              <div className="audit-card-entity-row">
                <div className="entity-wrap">
                  <strong className="entity-name">{entity}</strong>
                  {entityId && (
                    <span className="entity-id-pill">
                      #{String(entityId).slice(0, 10)}
                    </span>
                  )}
                </div>
              </div>

              <div className="audit-card-user-row">
                <User size={13} />
                <span>{user}</span>
              </div>

              {log.details && (
                <div className="audit-card-details">
                  <p>{log.details}</p>
                </div>
              )}

              {hasDiff && (
                <button
                  type="button"
                  className="secondary-btn mobile-diff-btn"
                  onClick={() => onSelectLog(log)}
                >
                  <Eye size={15} />
                  <span>Inspect JSONB State Diff</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default AuditTable;

