import React, { useState, useMemo } from "react";
import {
  Boxes,
  RotateCw,
  Download,
} from "lucide-react";
import { exportToCSV } from "../utils/exportToExcel";
import { StockStats } from "./stock/StockStats";
import { StockFilters } from "./stock/StockFilters";
import { StockTable } from "./stock/StockTable";

export function StockBalance({
  stockList = [],
  materials = [],
  colours = [],
  parties = [],
  onRefresh,
  isRefreshing = false,
}) {
  const [search, setSearch] = useState("");
  const [materialFilter, setMaterialFilter] = useState("All");
  const [colourFilter, setColourFilter] = useState("All");
  const [partyFilter, setPartyFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Filtered Stock Entries
  const filteredStock = useMemo(() => {
    return stockList.filter((item) => {
      const q = search.trim().toLowerCase();
      const material = item.material || "";
      const colour = item.colour || "";
      const party = item.party || "";
      const currentKg = Number(item.currentStockKg ?? item.current_stock_kg ?? 0);

      const matchesSearch =
        !q ||
        material.toLowerCase().includes(q) ||
        colour.toLowerCase().includes(q) ||
        party.toLowerCase().includes(q);

      const matchesMaterial =
        materialFilter === "All" || material === materialFilter;
      const matchesColour = colourFilter === "All" || colour === colourFilter;
      const matchesParty = partyFilter === "All" || party === partyFilter;

      let matchesStatus = true;
      if (statusFilter === "in_stock") matchesStatus = currentKg > 500;
      else if (statusFilter === "low_stock")
        matchesStatus = currentKg > 0 && currentKg <= 500;
      else if (statusFilter === "out_of_stock") matchesStatus = currentKg <= 0;

      return (
        matchesSearch &&
        matchesMaterial &&
        matchesColour &&
        matchesParty &&
        matchesStatus
      );
    });
  }, [
    stockList,
    search,
    materialFilter,
    colourFilter,
    partyFilter,
    statusFilter,
  ]);

  // Aggregate Totals
  const totals = useMemo(() => {
    return filteredStock.reduce(
      (acc, s) => {
        const inKg = Number(s.totalInKg ?? s.total_in_kg ?? 0);
        const prodKg = Number(s.totalProducedKg ?? s.total_produced_kg ?? 0);
        const outKg = Number(s.totalOutKg ?? s.total_out_kg ?? 0);
        const closing = Number(s.currentStockKg ?? s.current_stock_kg ?? 0);
        const bags = Number(s.currentBags ?? s.current_bags ?? 0);

        acc.totalIn += inKg + prodKg;
        acc.totalOut += outKg;
        acc.closing += closing;
        acc.bags += bags;

        if (closing <= 0) acc.outStockCount += 1;
        else if (closing <= 500) acc.lowStockCount += 1;
        else acc.inStockCount += 1;

        return acc;
      },
      {
        totalIn: 0,
        totalOut: 0,
        closing: 0,
        bags: 0,
        inStockCount: 0,
        lowStockCount: 0,
        outStockCount: 0,
      }
    );
  }, [filteredStock]);

  // Export to CSV
  const handleExport = () => {
    const columns = [
      { header: "Material", key: "material" },
      { header: "Colour", key: "colour" },
      { header: "Party / Category", key: "party" },
      { header: "Material IN (Kg)", key: "totalInKg" },
      { header: "Production Output (Kg)", key: "totalProducedKg" },
      { header: "Total Dispatched / OUT (Kg)", key: "totalOutKg" },
      { header: "Current Ready Stock (Kg)", key: "currentStockKg" },
      { header: "Estimated Bags", key: "currentBags" },
      { header: "Last Movement Date", key: "lastUpdated" },
    ];

    const exportData = filteredStock.map((s) => ({
      material: s.material || "",
      colour: s.colour || "",
      party: s.party || "",
      totalInKg: Number(s.totalInKg ?? s.total_in_kg ?? 0),
      totalProducedKg: Number(s.totalProducedKg ?? s.total_produced_kg ?? 0),
      totalOutKg: Number(s.totalOutKg ?? s.total_out_kg ?? 0),
      currentStockKg: Number(s.currentStockKg ?? s.current_stock_kg ?? 0),
      currentBags: Number(s.currentBags ?? s.current_bags ?? 0),
      lastUpdated: s.lastUpdated || s.last_updated || "—",
    }));

    exportToCSV("Techflex_Ready_Stock_Balance", columns, exportData);
  };

  const handleResetFilters = () => {
    setSearch("");
    setMaterialFilter("All");
    setColourFilter("All");
    setPartyFilter("All");
    setStatusFilter("All");
  };

  return (
    <div className="module-container">
      {/* Module Header */}
      <div className="section-header">
        <div>
          <div className="section-title-wrap">
            <span className="eyebrow">Real-Time Inventory</span>
            <div
              className="live-db-badge"
              title="Realtime Supabase PostgreSQL Connection"
            >
              <span className="live-db-dot"></span>
              {isRefreshing ? "Syncing..." : "Cloud DB Live"}
            </div>
          </div>
          <h2>Ready Stock & Stock Balance</h2>
          <p>
            Consolidated stock levels calculated from raw material receipts,
            factory production output, and dispatch shipments.
          </p>
        </div>

        <div className="header-actions">
          {onRefresh && (
            <button
              type="button"
              className="secondary-btn"
              onClick={onRefresh}
              disabled={isRefreshing}
              title="Refresh Live Database Stock Balances"
            >
              <RotateCw
                size={15}
                className={isRefreshing ? "spin-animate" : ""}
              />
              {isRefreshing ? "Syncing..." : "Sync DB Stock"}
            </button>
          )}

          <button
            type="button"
            className="secondary-btn"
            onClick={handleExport}
            title="Download Excel/CSV Report"
          >
            <Download size={15} />
            Export Stock to Excel
          </button>
        </div>
      </div>

      {/* KPI Cards & Stock Health Alert Banner */}
      <StockStats totals={totals} totalLines={filteredStock.length} />

      {/* Main Content Card: Filters & Table */}
      <div className="content-card">
        {/* Filters Toolbar */}
        <StockFilters
          search={search}
          setSearch={setSearch}
          materialFilter={materialFilter}
          setMaterialFilter={setMaterialFilter}
          colourFilter={colourFilter}
          setColourFilter={setColourFilter}
          partyFilter={partyFilter}
          setPartyFilter={setPartyFilter}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          materials={materials}
          colours={colours}
          parties={parties}
          onReset={handleResetFilters}
        />

        {/* Stock Table & Mobile Cards */}
        <StockTable stockList={filteredStock} />
      </div>
    </div>
  );
}

export default StockBalance;
