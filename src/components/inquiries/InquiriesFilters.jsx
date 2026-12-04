import React from "react";
import {
  Search,
  Filter,
  Boxes,
  X,
  RotateCcw,
} from "lucide-react";

export function InquiriesFilters({
  search = "",
  setSearch,
  status = "All",
  setStatus,
  interestFilter = "All",
  setInterestFilter,
  interests = [],
  onReset,
}) {
  const hasActiveFilters =
    search.trim() !== "" || status !== "All" || interestFilter !== "All";

  const activeCount = [
    search.trim() !== "",
    status !== "All",
    interestFilter !== "All",
  ].filter(Boolean).length;

  return (
    <div className="filter-bar-stack">
      <div className="toolbar inquiries-toolbar">
        {/* Search Box */}
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            placeholder="Search name, company, phone, email, interest..."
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

        {/* Lead Status Filter */}
        <div className="filter-box">
          <Filter size={16} />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Filter by Lead Status"
          >
            <option value="All">All Statuses</option>
            <option value="New">New (Uncontacted)</option>
            <option value="Contacted">Contacted / Sample Sent</option>
            <option value="Closed">Closed / Converted</option>
          </select>
        </div>

        {/* Product of Interest Filter */}
        <div className="filter-box">
          <Boxes size={16} />
          <select
            value={interestFilter}
            onChange={(e) => setInterestFilter(e.target.value)}
            aria-label="Filter by Product of Interest"
          >
            <option value="All">All Interests</option>
            {interests.map((int) => (
              <option key={int} value={int}>
                {int}
              </option>
            ))}
          </select>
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
              title="Reset all search filters"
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

