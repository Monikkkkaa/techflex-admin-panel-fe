import React from "react";
import {
  Search,
  Boxes,
  Palette,
  Building2,
  Filter,
  X,
  RotateCcw,
} from "lucide-react";

export function StockFilters({
  search = "",
  setSearch,
  materialFilter = "All",
  setMaterialFilter,
  colourFilter = "All",
  setColourFilter,
  partyFilter = "All",
  setPartyFilter,
  statusFilter = "All",
  setStatusFilter,
  materials = [],
  colours = [],
  parties = [],
  onReset,
}) {
  const hasActiveFilters =
    search.trim() !== "" ||
    materialFilter !== "All" ||
    colourFilter !== "All" ||
    partyFilter !== "All" ||
    statusFilter !== "All";

  const activeCount = [
    search.trim() !== "",
    materialFilter !== "All",
    colourFilter !== "All",
    partyFilter !== "All",
    statusFilter !== "All",
  ].filter(Boolean).length;

  return (
    <div className="filter-bar-stack">
      <div className="toolbar stock-toolbar">
        {/* Search Box */}
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            placeholder="Search material, colour, or party..."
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

        {/* Party Filter */}
        <div className="filter-box">
          <Building2 size={16} />
          <select
            value={partyFilter}
            onChange={(e) => setPartyFilter(e.target.value)}
            aria-label="Filter by Party / Category"
          >
            <option value="All">All Parties</option>
            {parties.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        {/* Stock Level Filter */}
        <div className="filter-box">
          <Filter size={16} />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by Stock Level"
          >
            <option value="All">All Stock Levels</option>
            <option value="in_stock">In Stock (&gt; 500 Kg)</option>
            <option value="low_stock">Low Stock (≤ 500 Kg)</option>
            <option value="out_of_stock">Out of Stock (0 Kg)</option>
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

