import React from "react";
import {
  Search,
  Building2,
  Boxes,
  Palette,
  Clock,
  Filter,
  Calendar,
  X,
  RotateCcw,
} from "lucide-react";

export function ProductionFilters({
  search,
  setSearch,
  partyFilter,
  setPartyFilter,
  materialFilter,
  setMaterialFilter,
  colourFilter,
  setColourFilter,
  shiftFilter,
  setShiftFilter,
  statusFilter,
  setStatusFilter,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  parties = [],
  materials = [],
  colours = [],
  onReset,
}) {
  const hasActiveFilters =
    search.trim() !== "" ||
    partyFilter !== "All" ||
    materialFilter !== "All" ||
    colourFilter !== "All" ||
    shiftFilter !== "All" ||
    statusFilter !== "All" ||
    startDate !== "" ||
    endDate !== "";

  const activeCount = [
    search.trim() !== "",
    partyFilter !== "All",
    materialFilter !== "All",
    colourFilter !== "All",
    shiftFilter !== "All",
    statusFilter !== "All",
    startDate !== "",
    endDate !== "",
  ].filter(Boolean).length;

  return (
    <div className="filter-bar-stack">
      {/* Primary Toolbar: Search + Quick Selects */}
      <div className="toolbar production-toolbar">
        {/* Search Input */}
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            placeholder="Search party, material, colour, batch, operator..."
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

        {/* Party Filter */}
        <div className="filter-box">
          <Building2 size={16} />
          <select
            value={partyFilter}
            onChange={(e) => setPartyFilter(e.target.value)}
            aria-label="Filter by Party"
          >
            <option value="All">All Parties</option>
            {parties.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        {/* Material Filter */}
        <div className="filter-box">
          <Boxes size={16} />
          <select
            value={materialFilter}
            onChange={(e) => setMaterialFilter(e.target.value)}
            aria-label="Filter by Material"
          >
            <option value="All">All Materials</option>
            {materials.map((m) => (
              <option key={m.id} value={m.name}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        {/* Colour Filter */}
        <div className="filter-box">
          <Palette size={16} />
          <select
            value={colourFilter}
            onChange={(e) => setColourFilter(e.target.value)}
            aria-label="Filter by Colour"
          >
            <option value="All">All Colours</option>
            {colours.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Shift Filter */}
        <div className="filter-box">
          <Clock size={16} />
          <select
            value={shiftFilter}
            onChange={(e) => setShiftFilter(e.target.value)}
            aria-label="Filter by Shift"
          >
            <option value="All">All Shifts</option>
            <option value="Day Shift">Day Shift</option>
            <option value="Night Shift">Night Shift</option>
            <option value="General Shift">General Shift</option>
          </select>
        </div>

        {/* Status Filter */}
        <div className="filter-box">
          <Filter size={16} />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by Status"
          >
            <option value="All">All Statuses</option>
            <option value="APPROVED">Approved</option>
            <option value="SUBMITTED">Submitted (Pending)</option>
            <option value="DRAFT">Draft</option>
          </select>
        </div>
      </div>

      {/* Date Range & Reset Row */}
      <div className="date-filter-row">
        <div className="date-inputs">
          <div className="date-input-group">
            <Calendar size={14} />
            <span>From:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              aria-label="From Date"
            />
          </div>
          <div className="date-input-group">
            <Calendar size={14} />
            <span>To:</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              aria-label="To Date"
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

