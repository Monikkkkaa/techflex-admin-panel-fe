import React from "react";
import {
  Search,
  Filter,
  Building2,
  Boxes,
  Palette,
  Calendar,
  X,
  RotateCcw,
} from "lucide-react";

export function MaterialFilters({
  subTab = "transactions",
  // Transaction filter props
  search = "",
  setSearch,
  typeFilter = "All",
  setTypeFilter,
  partyFilter = "All",
  setPartyFilter,
  materialFilter = "All",
  setMaterialFilter,
  colourFilter = "All",
  setColourFilter,
  startDate = "",
  setStartDate,
  endDate = "",
  setEndDate,
  onResetTransactions,
  // Job-work filter props
  jwSearch = "",
  setJwSearch,
  jwStatusFilter = "All",
  setJwStatusFilter,
  onResetJobWork,
  // Master lists
  parties = [],
  materials = [],
  colours = [],
}) {
  if (subTab === "transactions") {
    const hasActiveFilters =
      search.trim() !== "" ||
      typeFilter !== "All" ||
      partyFilter !== "All" ||
      materialFilter !== "All" ||
      colourFilter !== "All" ||
      startDate !== "" ||
      endDate !== "";

    const activeCount = [
      search.trim() !== "",
      typeFilter !== "All",
      partyFilter !== "All",
      materialFilter !== "All",
      colourFilter !== "All",
      startDate !== "",
      endDate !== "",
    ].filter(Boolean).length;

    return (
      <div className="filter-bar-stack">
        <div className="toolbar material-toolbar">
          {/* Search Box */}
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input
              placeholder="Search party, material, challan, vehicle, remarks..."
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

          {/* Movement Type Filter */}
          <div className="filter-box">
            <Filter size={16} />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by Movement Type"
            >
              <option value="All">All Types</option>
              <option value="IN">Material IN</option>
              <option value="OUT">Material OUT</option>
              <option value="Job-work IN">Job-work IN</option>
              <option value="Job-work OUT">Job-work OUT</option>
            </select>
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
        </div>

        {/* Date Filter Row */}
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
                onClick={onResetTransactions}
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

  // Job Work Filters
  const hasJwActiveFilters = jwSearch.trim() !== "" || jwStatusFilter !== "All";

  return (
    <div className="filter-bar-stack">
      <div className="toolbar material-toolbar">
        {/* Search Box */}
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            placeholder="Search order no, client, material, colour..."
            value={jwSearch}
            onChange={(e) => setJwSearch(e.target.value)}
          />
          {jwSearch && (
            <button
              type="button"
              className="clear-icon-btn"
              onClick={() => setJwSearch("")}
              title="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Status Filter */}
        <div className="filter-box">
          <Filter size={16} />
          <select
            value={jwStatusFilter}
            onChange={(e) => setJwStatusFilter(e.target.value)}
            aria-label="Filter by Order Status"
          >
            <option value="All">All Order Statuses</option>
            <option value="OPEN">OPEN</option>
            <option value="IN_PROCESS">IN_PROCESS</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="DISPUTED">DISPUTED</option>
          </select>
        </div>

        {hasJwActiveFilters && (
          <button
            type="button"
            className="clear-filter-btn"
            onClick={onResetJobWork}
            title="Reset filters"
          >
            <RotateCcw size={13} />
            Reset Filters
          </button>
        )}
      </div>
    </div>
  );
}

