import React from "react";
import {
  Search,
  Filter,
  RotateCcw,
  Download,
  Calendar,
  Layers,
  User,
  ShieldAlert,
} from "lucide-react";

export function AuditFilters({
  search,
  setSearch,
  actionFilter,
  setActionFilter,
  entityFilter,
  setEntityFilter,
  userFilter,
  setUserFilter,
  timeFilter,
  setTimeFilter,
  onResetFilters,
  onExportCsv,
  onExportJson,
  uniqueEntities = [],
  uniqueUsers = [],
}) {
  const hasActiveFilters =
    search.trim() !== "" ||
    actionFilter !== "All" ||
    entityFilter !== "All" ||
    userFilter !== "All" ||
    timeFilter !== "All";

  return (
    <div className="audit-filters-bar">
      <div className="audit-filter-inputs">
        {/* Search Input */}
        <div className="search-input-wrap">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search action, entity, user email, or details..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Action Filter */}
        <div className="filter-select-wrap">
          <Filter size={14} className="select-icon" />
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
          >
            <option value="All">All Actions</option>
            <option value="CREATE">CREATE (New)</option>
            <option value="UPDATE">UPDATE (Edit)</option>
            <option value="DELETE">DELETE (Remove)</option>
            <option value="APPROVE">APPROVE (Verified)</option>
          </select>
        </div>

        {/* Entity Filter */}
        <div className="filter-select-wrap">
          <Layers size={14} className="select-icon" />
          <select
            value={entityFilter}
            onChange={(e) => setEntityFilter(e.target.value)}
          >
            <option value="All">All Entities</option>
            {uniqueEntities.map((ent) => (
              <option key={ent} value={ent}>
                {ent}
              </option>
            ))}
          </select>
        </div>

        {/* User Filter */}
        <div className="filter-select-wrap">
          <User size={14} className="select-icon" />
          <select
            value={userFilter}
            onChange={(e) => setUserFilter(e.target.value)}
          >
            <option value="All">All Users</option>
            {uniqueUsers.map((usr) => (
              <option key={usr} value={usr}>
                {usr}
              </option>
            ))}
          </select>
        </div>

        {/* Time Period Filter */}
        <div className="filter-select-wrap">
          <Calendar size={14} className="select-icon" />
          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
          >
            <option value="All">All Time</option>
            <option value="today">Today</option>
            <option value="week">Last 7 Days</option>
            <option value="month">Last 30 Days</option>
          </select>
        </div>

        {/* Reset Filters */}
        {hasActiveFilters && (
          <button
            type="button"
            className="secondary-btn reset-filter-btn"
            onClick={onResetFilters}
            title="Reset all filters"
          >
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Export Options */}
      <div className="audit-export-actions">
        <button
          type="button"
          className="secondary-btn export-btn"
          onClick={onExportCsv}
          title="Export filtered logs to CSV"
        >
          <Download size={14} />
          <span>Export CSV</span>
        </button>
        <button
          type="button"
          className="secondary-btn export-btn"
          onClick={onExportJson}
          title="Export filtered logs as JSON"
        >
          <Download size={14} />
          <span>Export JSON</span>
        </button>
      </div>
    </div>
  );
}

export default AuditFilters;

