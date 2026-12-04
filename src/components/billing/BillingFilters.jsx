import React from "react";
import {
  Search,
  Filter,
  Building2,
  Calendar,
  X,
  RotateCcw,
} from "lucide-react";

export function BillingFilters({
  search = "",
  setSearch,
  statusFilter = "All",
  setStatusFilter,
  partyFilter = "All",
  setPartyFilter,
  startDate = "",
  setStartDate,
  endDate = "",
  setEndDate,
  parties = [],
  onReset,
}) {
  const hasActiveFilters =
    search.trim() !== "" ||
    statusFilter !== "All" ||
    partyFilter !== "All" ||
    startDate !== "" ||
    endDate !== "";

  const activeCount = [
    search.trim() !== "",
    statusFilter !== "All",
    partyFilter !== "All",
    startDate !== "",
    endDate !== "",
  ].filter(Boolean).length;

  return (
    <div className="filter-bar-stack">
      <div className="toolbar billing-toolbar">
        {/* Search Box */}
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            placeholder="Search invoice #, customer name, notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              type="button"
              className="clear-icon-btn"
              onClick={() => setSearch("")}
              title="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Payment Status Filter */}
        <div className="filter-box">
          <Filter size={16} />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by Payment Status"
          >
            <option value="All">All Payment Statuses</option>
            <option value="PAID">PAID (Settled)</option>
            <option value="UNPAID">UNPAID (Pending)</option>
            <option value="PARTIAL">PARTIAL (Advance)</option>
          </select>
        </div>

        {/* Customer / Client Filter */}
        <div className="filter-box">
          <Building2 size={16} />
          <select
            value={partyFilter}
            onChange={(e) => setPartyFilter(e.target.value)}
            aria-label="Filter by Customer / Party"
          >
            <option value="All">All Clients</option>
            {parties.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Date Range Row */}
      <div className="date-filter-row">
        <div className="date-inputs">
          <div className="date-input-group">
            <Calendar size={14} />
            <span>From:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              aria-label="Invoice From Date"
            />
          </div>
          <div className="date-input-group">
            <Calendar size={14} />
            <span>To:</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              aria-label="Invoice To Date"
            />
          </div>
        </div>

        {hasActiveFilters && (
          <div className="filter-actions-group">
            <span className="active-filters-pill">
              {activeCount} {activeCount === 1 ? "filter" : "filters"} applied
            </span>
            <button
              type="button"
              className="clear-filter-btn"
              onClick={onReset}
              title="Reset all filters"
            >
              <RotateCcw size={13} />
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

