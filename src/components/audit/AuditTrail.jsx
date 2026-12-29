import React, { useState, useMemo } from "react";
import {
  ShieldAlert,
  RefreshCw,
  Database,
  Cloud,
  FileSpreadsheet,
  CheckCircle2,
} from "lucide-react";
import { AuditStats } from "./AuditStats";
import { AuditFilters } from "./AuditFilters";
import { AuditTable } from "./AuditTable";
import { AuditDiffModal } from "./AuditDiffModal";

export function AuditTrail({
  logs = [],
  onRefresh,
  isRefreshing = false,
  isAdmin = true,
}) {
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("All");
  const [entityFilter, setEntityFilter] = useState("All");
  const [userFilter, setUserFilter] = useState("All");
  const [timeFilter, setTimeFilter] = useState("All");
  const [selectedLog, setSelectedLog] = useState(null);

  // Extract unique entities and users for dropdowns
  const uniqueEntities = useMemo(() => {
    const set = new Set();
    logs.forEach((l) => {
      const ent = l.entityName || l.entity_name;
      if (ent) set.add(ent);
    });
    return Array.from(set).sort();
  }, [logs]);

  const uniqueUsers = useMemo(() => {
    const set = new Set();
    logs.forEach((l) => {
      const usr = l.userEmail || l.user_email;
      if (usr) set.add(usr);
    });
    return Array.from(set).sort();
  }, [logs]);

  // Filter logs based on search, action, entity, user, and time
  const filteredLogs = useMemo(() => {
    const searchLower = search.trim().toLowerCase();
    const now = Date.now();

    return logs.filter((log) => {
      // 1. Search Query
      if (searchLower) {
        const entity = (log.entityName || log.entity_name || "").toLowerCase();
        const entityId = String(log.entityId || log.entity_id || "").toLowerCase();
        const user = (log.userEmail || log.user_email || "").toLowerCase();
        const details = (log.details || "").toLowerCase();
        const action = (log.action || "").toLowerCase();

        const matches =
          entity.includes(searchLower) ||
          entityId.includes(searchLower) ||
          user.includes(searchLower) ||
          details.includes(searchLower) ||
          action.includes(searchLower);

        if (!matches) return false;
      }

      // 2. Action Filter
      if (actionFilter !== "All") {
        if ((log.action || "").toUpperCase() !== actionFilter.toUpperCase()) {
          return false;
        }
      }

      // 3. Entity Filter
      if (entityFilter !== "All") {
        const ent = log.entityName || log.entity_name;
        if (ent !== entityFilter) return false;
      }

      // 4. User Filter
      if (userFilter !== "All") {
        const usr = log.userEmail || log.user_email;
        if (usr !== userFilter) return false;
      }

      // 5. Time Period Filter
      if (timeFilter !== "All") {
        const logTime = new Date(log.createdAt || log.created_at).getTime();
        const diffMs = now - logTime;

        if (timeFilter === "today" && diffMs > 24 * 60 * 60 * 1000) {
          return false;
        }
        if (timeFilter === "week" && diffMs > 7 * 24 * 60 * 60 * 1000) {
          return false;
        }
        if (timeFilter === "month" && diffMs > 30 * 24 * 60 * 60 * 1000) {
          return false;
        }
      }

      return true;
    });
  }, [logs, search, actionFilter, entityFilter, userFilter, timeFilter]);

  const handleResetFilters = () => {
    setSearch("");
    setActionFilter("All");
    setEntityFilter("All");
    setUserFilter("All");
    setTimeFilter("All");
  };

  // Export to CSV
  const handleExportCsv = () => {
    if (filteredLogs.length === 0) {
      alert("No logs to export.");
      return;
    }

    const headers = [
      "ID",
      "Timestamp",
      "Action",
      "Entity",
      "Entity ID",
      "Actor",
      "Details",
    ];
    const rows = filteredLogs.map((l) => [
      `"${l.id}"`,
      `"${new Date(l.createdAt || l.created_at).toISOString()}"`,
      `"${l.action || ""}"`,
      `"${l.entityName || l.entity_name || ""}"`,
      `"${l.entityId || l.entity_id || ""}"`,
      `"${l.userEmail || l.user_email || ""}"`,
      `"${(l.details || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `techflex_audit_trail_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export to JSON
  const handleExportJson = () => {
    if (filteredLogs.length === 0) {
      alert("No logs to export.");
      return;
    }

    const jsonStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(filteredLogs, null, 2));
    const link = document.createElement("a");
    link.setAttribute("href", jsonStr);
    link.setAttribute(
      "download",
      `techflex_audit_trail_${new Date().toISOString().slice(0, 10)}.json`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="audit-trail-container">
      {/* Module Top Header */}
      <div className="module-header">
        <div>
          <div className="title-row">
            <h2>Security & Audit Trail</h2>
            <span className="live-db-pill">
              <Cloud size={13} />
              <span>Supabase audit_logs Live</span>
            </span>
          </div>
          <p className="module-subtitle">
            Cryptographic immutable log of all operational mutations, admin approvals,
            and JSONB state diffs.
          </p>
        </div>

        <div className="header-actions">
          {onRefresh && (
            <button
              type="button"
              className="secondary-btn sync-btn"
              onClick={onRefresh}
              disabled={isRefreshing}
              title="Sync latest audit events from Supabase"
            >
              <RefreshCw
                size={14}
                className={isRefreshing ? "rotating-spinner" : ""}
              />
              <span>{isRefreshing ? "Syncing..." : "Sync DB"}</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <AuditStats logs={logs} />

      {/* Filter Bar */}
      <AuditFilters
        search={search}
        setSearch={setSearch}
        actionFilter={actionFilter}
        setActionFilter={setActionFilter}
        entityFilter={entityFilter}
        setEntityFilter={setEntityFilter}
        userFilter={userFilter}
        setUserFilter={setUserFilter}
        timeFilter={timeFilter}
        setTimeFilter={setTimeFilter}
        onResetFilters={handleResetFilters}
        onExportCsv={handleExportCsv}
        onExportJson={handleExportJson}
        uniqueEntities={uniqueEntities}
        uniqueUsers={uniqueUsers}
      />

      {/* Table / Cards View */}
      <div className="audit-table-card">
        <div className="card-header-row">
          <span className="card-title-text">
            Audit Event Stream ({filteredLogs.length} of {logs.length} logged)
          </span>
        </div>

        <AuditTable logs={filteredLogs} onSelectLog={setSelectedLog} />
      </div>

      {/* JSONB State Diff Modal */}
      {selectedLog && (
        <AuditDiffModal
          log={selectedLog}
          onClose={() => setSelectedLog(null)}
        />
      )}
    </div>
  );
}

export default AuditTrail;

