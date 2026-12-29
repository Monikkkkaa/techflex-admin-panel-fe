import React, { useState, useMemo } from "react";
import {
  Download,
  Upload,
  Plus,
  RotateCw,
  Factory,
  CheckCircle2,
} from "lucide-react";
import { exportToCSV } from "../utils/exportToExcel";
import { ProductionStats } from "./production/ProductionStats";
import { ProductionFilters } from "./production/ProductionFilters";
import { ProductionTable } from "./production/ProductionTable";
import { ProductionFormModal } from "./production/ProductionFormModal";
import { ExcelImportModal } from "./production/ExcelImportModal";

export function DailyProduction({
  productionList = [],
  parties = [],
  materials = [],
  colours = [],
  bagSizes = [],
  onAddProduction,
  onUpdateProduction,
  onDeleteProduction,
  onApproveProduction,
  isAdmin,
  isModalOpen,
  setIsModalOpen,
  onBatchImported,
  onRefreshProduction,
  isRefreshing = false,
}) {
  const [editingEntry, setEditingEntry] = useState(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // Search & Filter States
  const [search, setSearch] = useState("");
  const [partyFilter, setPartyFilter] = useState("All");
  const [materialFilter, setMaterialFilter] = useState("All");
  const [colourFilter, setColourFilter] = useState("All");
  const [shiftFilter, setShiftFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Filtered Production Entries
  const filteredList = useMemo(() => {
    return productionList.filter((item) => {
      const q = search.trim().toLowerCase();
      const party = item.party || "";
      const material = item.material || "";
      const colour = item.colour || "";
      const batchNo = item.batch_no || item.batchNo || "";
      const operator = item.operator || "";
      const remarks = item.remarks || "";
      const shift = item.shift || "Day Shift";
      const status = item.status || "APPROVED";
      const date = item.shift_date || item.date || "";

      const matchesSearch =
        !q ||
        party.toLowerCase().includes(q) ||
        material.toLowerCase().includes(q) ||
        colour.toLowerCase().includes(q) ||
        batchNo.toLowerCase().includes(q) ||
        operator.toLowerCase().includes(q) ||
        remarks.toLowerCase().includes(q);

      const matchesParty = partyFilter === "All" || party === partyFilter;
      const matchesMaterial =
        materialFilter === "All" || material === materialFilter;
      const matchesColour = colourFilter === "All" || colour === colourFilter;
      const matchesShift = shiftFilter === "All" || shift === shiftFilter;
      const matchesStatus = statusFilter === "All" || status === statusFilter;

      let matchesDate = true;
      if (startDate) {
        matchesDate = matchesDate && date >= startDate;
      }
      if (endDate) {
        matchesDate = matchesDate && date <= endDate;
      }

      return (
        matchesSearch &&
        matchesParty &&
        matchesMaterial &&
        matchesColour &&
        matchesShift &&
        matchesStatus &&
        matchesDate
      );
    });
  }, [
    productionList,
    search,
    partyFilter,
    materialFilter,
    colourFilter,
    shiftFilter,
    statusFilter,
    startDate,
    endDate,
  ]);

  // Aggregate Totals for the filtered view
  const summary = useMemo(() => {
    return filteredList.reduce(
      (acc, item) => {
        const bags = Number(item.bag_count ?? item.bagCount ?? 0);
        const gross = Number(
          item.gross_weight ??
            item.grossWeight ??
            bags * Number(item.kg_per_bag ?? item.kgPerBag ?? 0)
        );
        const lumps = Number(item.lumps ?? 0);
        const wastage = Number(item.wastage ?? 0);
        const net = Number(
          item.net_production ??
            item.netProduction ??
            Math.max(0, gross - wastage)
        );

        acc.bags += bags;
        acc.grossWeight += gross;
        acc.lumps += lumps;
        acc.wastage += wastage;
        acc.netWeight += net;
        return acc;
      },
      { bags: 0, grossWeight: 0, lumps: 0, wastage: 0, netWeight: 0 }
    );
  }, [filteredList]);

  // Handle Export to CSV/Excel
  const handleExport = () => {
    const columns = [
      { header: "Date", key: "shift_date" },
      { header: "Shift", key: "shift" },
      { header: "Batch No", key: "batch_no" },
      { header: "Party / Company", key: "party" },
      { header: "Material", key: "material" },
      { header: "Colour", key: "colour" },
      { header: "Bag Count", key: "bag_count" },
      { header: "Kg Per Bag", key: "kg_per_bag" },
      { header: "Gross Weight (Kg)", key: "gross_weight" },
      { header: "Screen Lumps (Kg)", key: "lumps" },
      { header: "Wastage (Kg)", key: "wastage" },
      { header: "Net Production (Kg)", key: "net_production" },
      { header: "Status", key: "status" },
      { header: "Operator", key: "operator" },
      { header: "Remarks", key: "remarks" },
    ];

    // Normalize for export
    const exportData = filteredList.map((item) => ({
      shift_date: item.shift_date || item.date || "",
      shift: item.shift || "Day Shift",
      batch_no: item.batch_no || item.batchNo || "N/A",
      party: item.party || "",
      material: item.material || "",
      colour: item.colour || "",
      bag_count: item.bag_count ?? item.bagCount ?? 0,
      kg_per_bag: item.kg_per_bag ?? item.kgPerBag ?? 0,
      gross_weight:
        item.gross_weight ??
        item.grossWeight ??
        (Number(item.bag_count ?? item.bagCount ?? 0) *
          Number(item.kg_per_bag ?? item.kgPerBag ?? 0)),
      lumps: item.lumps ?? 0,
      wastage: item.wastage ?? 0,
      net_production:
        item.net_production ??
        item.netProduction ??
        Math.max(
          0,
          Number(item.gross_weight ?? item.grossWeight ?? 0) -
            Number(item.wastage ?? 0)
        ),
      status: item.status || "APPROVED",
      operator: item.operator || "",
      remarks: item.remarks || "",
    }));

    exportToCSV("Techflex_Daily_Production", columns, exportData);
  };

  const handleResetFilters = () => {
    setSearch("");
    setPartyFilter("All");
    setMaterialFilter("All");
    setColourFilter("All");
    setShiftFilter("All");
    setStatusFilter("All");
    setStartDate("");
    setEndDate("");
  };

  const openNewModal = () => {
    setEditingEntry(null);
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingEntry(item);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setEditingEntry(null);
    setIsModalOpen(false);
  };

  const handleSave = (formData) => {
    if (editingEntry) {
      onUpdateProduction(editingEntry.id, formData);
    } else {
      onAddProduction(formData);
    }
    closeModal();
  };

  const handleDelete = (id) => {
    if (!isAdmin) {
      alert("Only Administrators have permission to delete production records.");
      return;
    }
    if (window.confirm("Are you sure you want to delete this production entry?")) {
      onDeleteProduction(id);
    }
  };

  return (
    <div className="module-container">
      {/* Module Header */}
      <div className="section-header">
        <div>
          <div className="section-title-wrap">
            <span className="eyebrow">Manufacturing Log</span>
            <div className="live-db-badge" title="Realtime Supabase PostgreSQL Connection">
              <span className="live-db-dot"></span>
              {isRefreshing ? "Syncing..." : "Cloud DB Live"}
            </div>
          </div>
          <h2>Daily Production Module</h2>
          <p>
            Record factory output, configure bag counts & weights with auto-calculation, and track screen lumps & wastage.
          </p>
        </div>

        <div className="header-actions">
          {onRefreshProduction && (
            <button
              type="button"
              className="secondary-btn"
              onClick={onRefreshProduction}
              disabled={isRefreshing}
              title="Refresh production records from database"
            >
              <RotateCw size={15} className={isRefreshing ? "spin-animate" : ""} />
              {isRefreshing ? "Refreshing..." : "Refresh"}
            </button>
          )}

          <button
            type="button"
            className="secondary-btn"
            onClick={handleExport}
            title="Download Excel/CSV Report"
          >
            <Download size={15} />
            Export to Excel
          </button>

          <button
            type="button"
            className="secondary-btn"
            onClick={() => setIsImportModalOpen(true)}
            title="Import Historical Excel or CSV with Validation Staging"
          >
            <Upload size={15} />
            Import Excel
          </button>

          <button
            type="button"
            className="primary-btn"
            onClick={openNewModal}
          >
            <Plus size={16} />
            New Production Entry
          </button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <ProductionStats summary={summary} totalRecords={filteredList.length} />

      {/* Main Content Card: Filters & Table */}
      <div className="content-card">
        {/* Filter Toolbar */}
        <ProductionFilters
          search={search}
          setSearch={setSearch}
          partyFilter={partyFilter}
          setPartyFilter={setPartyFilter}
          materialFilter={materialFilter}
          setMaterialFilter={setMaterialFilter}
          colourFilter={colourFilter}
          setColourFilter={setColourFilter}
          shiftFilter={shiftFilter}
          setShiftFilter={setShiftFilter}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          startDate={startDate}
          setStartDate={setStartDate}
          endDate={endDate}
          setEndDate={setEndDate}
          parties={parties}
          materials={materials}
          colours={colours}
          onReset={handleResetFilters}
        />

        {/* Data Table & Mobile Cards */}
        <ProductionTable
          entries={filteredList}
          onEdit={openEditModal}
          onDelete={handleDelete}
          onApprove={onApproveProduction}
          isAdmin={isAdmin}
          onAddNew={openNewModal}
        />
      </div>

      {/* Production Form Modal */}
      {isModalOpen && (
        <ProductionFormModal
          isOpen={isModalOpen}
          onClose={closeModal}
          onSave={handleSave}
          initialData={editingEntry}
          parties={parties}
          materials={materials}
          colours={colours}
          bagSizes={bagSizes}
        />
      )}

      {/* Excel / CSV 3-Step Staging & Validation Import Modal */}
      {isImportModalOpen && (
        <ExcelImportModal
          isOpen={isImportModalOpen}
          onClose={() => setIsImportModalOpen(false)}
          onImportComplete={() => {
            setIsImportModalOpen(false);
            if (onBatchImported) onBatchImported();
          }}
        />
      )}
    </div>
  );
}

export default DailyProduction;
