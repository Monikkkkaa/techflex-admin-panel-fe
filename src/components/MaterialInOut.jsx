import React, { useState, useMemo } from "react";
import {
  Truck,
  Layers,
  Plus,
  Download,
  RotateCw,
  CheckCircle2,
} from "lucide-react";
import { exportToCSV } from "../utils/exportToExcel";
import { MaterialStats } from "./materials/MaterialStats";
import { MaterialFilters } from "./materials/MaterialFilters";
import { MaterialTable } from "./materials/MaterialTable";
import { JobWorkTable } from "./materials/JobWorkTable";
import { MaterialInOutModal } from "./materials/MaterialInOutModal";
import { CreateJobWorkModal } from "./materials/CreateJobWorkModal";
import { JobWorkProgressModal } from "./materials/JobWorkProgressModal";

export function MaterialInOut({
  records = [],
  parties = [],
  materials = [],
  colours = [],
  onAddRecord,
  onUpdateRecord,
  onDeleteRecord,
  isAdmin,
  isModalOpen,
  setIsModalOpen,
  jobWorkOrders = [],
  onAddJobWork,
  onUpdateJobWorkProgress,
  onDeleteJobWork,
  onRefreshMaterial,
  isRefreshing = false,
}) {
  const [subTab, setSubTab] = useState("transactions"); // 'transactions' | 'jobwork'
  const [editingRecord, setEditingRecord] = useState(null);

  // Job Work Modals
  const [isJobWorkModalOpen, setIsJobWorkModalOpen] = useState(false);
  const [progressOrder, setProgressOrder] = useState(null);

  // Filters for Transactions
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [partyFilter, setPartyFilter] = useState("All");
  const [materialFilter, setMaterialFilter] = useState("All");
  const [colourFilter, setColourFilter] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Filters for Job Work
  const [jwSearch, setJwSearch] = useState("");
  const [jwStatusFilter, setJwStatusFilter] = useState("All");

  // Filtered Transactions
  const filteredRecords = useMemo(() => {
    return records.filter((item) => {
      const q = search.trim().toLowerCase();
      const party = item.party || "";
      const material = item.material || "";
      const colour = item.colour || "";
      const challan = item.challan_no || item.challanNo || "";
      const vehicle = item.vehicle_no || item.vehicleNo || "";
      const remarks = item.remarks || "";
      const type = item.type || "IN";
      const date = item.transaction_date || item.date || "";

      const matchesSearch =
        !q ||
        party.toLowerCase().includes(q) ||
        material.toLowerCase().includes(q) ||
        colour.toLowerCase().includes(q) ||
        challan.toLowerCase().includes(q) ||
        vehicle.toLowerCase().includes(q) ||
        remarks.toLowerCase().includes(q);

      const matchesType = typeFilter === "All" || type === typeFilter;
      const matchesParty = partyFilter === "All" || party === partyFilter;
      const matchesMaterial =
        materialFilter === "All" || material === materialFilter;
      const matchesColour = colourFilter === "All" || colour === colourFilter;

      let matchesDate = true;
      if (startDate) matchesDate = matchesDate && date >= startDate;
      if (endDate) matchesDate = matchesDate && date <= endDate;

      return (
        matchesSearch &&
        matchesType &&
        matchesParty &&
        matchesMaterial &&
        matchesColour &&
        matchesDate
      );
    });
  }, [
    records,
    search,
    typeFilter,
    partyFilter,
    materialFilter,
    colourFilter,
    startDate,
    endDate,
  ]);

  // Filtered Job Works
  const filteredJobWorks = useMemo(() => {
    return jobWorkOrders.filter((jw) => {
      const q = jwSearch.trim().toLowerCase();
      const orderNo = jw.order_no || jw.orderNo || "";
      const party = jw.party || "";
      const material = jw.material || "";
      const colour = jw.colour || "";
      const status = jw.status || "OPEN";

      const matchesSearch =
        !q ||
        orderNo.toLowerCase().includes(q) ||
        party.toLowerCase().includes(q) ||
        material.toLowerCase().includes(q) ||
        colour.toLowerCase().includes(q);

      const matchesStatus =
        jwStatusFilter === "All" || status === jwStatusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [jobWorkOrders, jwSearch, jwStatusFilter]);

  // Aggregate Totals for Transactions
  const totals = useMemo(() => {
    return filteredRecords.reduce(
      (acc, item) => {
        const qty = Number(item.quantity_kg ?? item.quantityKg ?? 0);
        const bags = Number(item.bag_count ?? item.bagCount ?? 0);
        const type = item.type || "IN";

        if (type === "IN" || type === "Job-work IN") {
          acc.inKg += qty;
          acc.inBags += bags;
        } else if (type === "OUT" || type === "Job-work OUT") {
          acc.outKg += qty;
          acc.outBags += bags;
        }
        acc.netMovementKg = acc.inKg - acc.outKg;
        return acc;
      },
      { inKg: 0, inBags: 0, outKg: 0, outBags: 0, netMovementKg: 0 }
    );
  }, [filteredRecords]);

  // Aggregate Totals for Job-Work
  const jwTotals = useMemo(() => {
    return filteredJobWorks.reduce(
      (acc, jw) => {
        const rawIn = Number(jw.raw_inward_kg ?? jw.rawInwardKg ?? 0);
        const dispatched = Number(
          jw.processed_outward_kg ?? jw.processedOutwardKg ?? 0
        );
        const balance = Number(
          jw.balance_due_kg ?? jw.balanceDueKg ?? 0
        );
        const status = jw.status || "OPEN";

        acc.totalRawIn += rawIn;
        acc.totalDispatched += dispatched;
        acc.totalBalance += balance;
        if (status === "IN_PROCESS" || status === "OPEN") {
          acc.activeOrders += 1;
        }
        return acc;
      },
      { totalRawIn: 0, totalDispatched: 0, totalBalance: 0, activeOrders: 0 }
    );
  }, [filteredJobWorks]);

  // Export handlers
  const handleExport = () => {
    if (subTab === "transactions") {
      const columns = [
        { header: "Date", key: "transaction_date" },
        { header: "Type", key: "type" },
        { header: "Party / Company", key: "party" },
        { header: "Material", key: "material" },
        { header: "Colour", key: "colour" },
        { header: "Quantity (Kg)", key: "quantity_kg" },
        { header: "Bag Count", key: "bag_count" },
        { header: "Challan / Invoice", key: "challan_no" },
        { header: "Vehicle Number", key: "vehicle_no" },
        { header: "Remarks", key: "remarks" },
      ];

      const exportData = filteredRecords.map((item) => ({
        transaction_date: item.transaction_date || item.date || "",
        type: item.type || "IN",
        party: item.party || "",
        material: item.material || "",
        colour: item.colour || "",
        quantity_kg: Number(item.quantity_kg ?? item.quantityKg ?? 0),
        bag_count: Number(item.bag_count ?? item.bagCount ?? 0),
        challan_no: item.challan_no || item.challanNo || "",
        vehicle_no: item.vehicle_no || item.vehicleNo || "",
        remarks: item.remarks || "",
      }));

      exportToCSV(
        "Techflex_Material_IN_OUT_Register",
        columns,
        exportData
      );
    } else {
      const columns = [
        { header: "Order No", key: "order_no" },
        { header: "Client / Party", key: "party" },
        { header: "Material", key: "material" },
        { header: "Colour", key: "colour" },
        { header: "Raw Inward (Kg)", key: "raw_inward_kg" },
        { header: "Agreed Loss (%)", key: "agreed_loss_pct" },
        { header: "Processed Outward (Kg)", key: "processed_outward_kg" },
        { header: "Balance Due (Kg)", key: "balance_due_kg" },
        { header: "Status", key: "status" },
        { header: "Notes", key: "notes" },
      ];

      const exportData = filteredJobWorks.map((jw) => ({
        order_no: jw.order_no || jw.orderNo || "",
        party: jw.party || "",
        material: jw.material || "",
        colour: jw.colour || "Natural",
        raw_inward_kg: Number(jw.raw_inward_kg ?? jw.rawInwardKg ?? 0),
        agreed_loss_pct: Number(jw.agreed_loss_pct ?? jw.agreedLossPct ?? 1.0),
        processed_outward_kg: Number(
          jw.processed_outward_kg ?? jw.processedOutwardKg ?? 0
        ),
        balance_due_kg: Number(jw.balance_due_kg ?? jw.balanceDueKg ?? 0),
        status: jw.status || "OPEN",
        notes: jw.notes || "",
      }));

      exportToCSV(
        "Techflex_Job_Work_Reconciliation",
        columns,
        exportData
      );
    }
  };

  const handleResetTransactions = () => {
    setSearch("");
    setTypeFilter("All");
    setPartyFilter("All");
    setMaterialFilter("All");
    setColourFilter("All");
    setStartDate("");
    setEndDate("");
  };

  const handleResetJobWork = () => {
    setJwSearch("");
    setJwStatusFilter("All");
  };

  const openNewModal = () => {
    setEditingRecord(null);
    setIsModalOpen(true);
  };

  const openEditModal = (rec) => {
    setEditingRecord(rec);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingRecord(null);
  };

  const handleSave = (record) => {
    if (editingRecord) {
      onUpdateRecord(editingRecord.id, record);
    } else {
      onAddRecord(record);
    }
    closeModal();
  };

  const handleDelete = (id) => {
    if (!isAdmin) {
      alert("Only Administrators have permission to delete entries.");
      return;
    }
    if (
      window.confirm(
        "Are you sure you want to delete this material movement entry?"
      )
    ) {
      onDeleteRecord(id);
    }
  };

  const handleDeleteJw = (id) => {
    if (!isAdmin) {
      alert("Only Administrators have permission to delete job-work orders.");
      return;
    }
    if (
      window.confirm("Are you sure you want to delete this job-work order?")
    ) {
      if (onDeleteJobWork) onDeleteJobWork(id);
    }
  };

  return (
    <div className="module-container">
      {/* Module Header */}
      <div className="section-header">
        <div>
          <div className="section-title-wrap">
            <span className="eyebrow">Logistics & Supply Chain</span>
            <div
              className="live-db-badge"
              title="Realtime Supabase PostgreSQL Connection"
            >
              <span className="live-db-dot"></span>
              {isRefreshing ? "Syncing..." : "Cloud DB Live"}
            </div>
          </div>
          <h2>Material IN / OUT & Job-Work Reconciliation</h2>
          <p>
            Track raw material receipts, job-work incoming/outgoing, agreed 1%
            process loss tolerance, and client dispatches.
          </p>
        </div>

        <div className="header-actions">
          {onRefreshMaterial && (
            <button
              type="button"
              className="secondary-btn"
              onClick={onRefreshMaterial}
              disabled={isRefreshing}
              title="Refresh logistics and job-work records from database"
            >
              <RotateCw
                size={15}
                className={isRefreshing ? "spin-animate" : ""}
              />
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

          {subTab === "transactions" ? (
            <button
              type="button"
              className="primary-btn"
              onClick={openNewModal}
            >
              <Plus size={16} />
              Record IN / OUT
            </button>
          ) : (
            <button
              type="button"
              className="primary-btn"
              onClick={() => setIsJobWorkModalOpen(true)}
            >
              <Plus size={16} />
              New Job-Work Order
            </button>
          )}
        </div>
      </div>

      {/* Sub Tabs Bar */}
      <div className="subtabs-bar">
        <button
          type="button"
          className={`subtab-btn ${subTab === "transactions" ? "active" : ""}`}
          onClick={() => setSubTab("transactions")}
        >
          <Truck size={16} />
          Material Transactions ({records.length})
        </button>
        <button
          type="button"
          className={`subtab-btn ${subTab === "jobwork" ? "active" : ""}`}
          onClick={() => setSubTab("jobwork")}
        >
          <Layers size={16} />
          Job-Work Orders & Process Loss Reconciliation (
          {jobWorkOrders.length})
        </button>
      </div>

      {/* KPI Stats Grid */}
      <MaterialStats
        subTab={subTab}
        totals={totals}
        jwTotals={jwTotals}
        totalRecords={
          subTab === "transactions"
            ? filteredRecords.length
            : filteredJobWorks.length
        }
      />

      {/* Main Content Card */}
      <div className="content-card">
        {/* Filters */}
        <MaterialFilters
          subTab={subTab}
          search={search}
          setSearch={setSearch}
          typeFilter={typeFilter}
          setTypeFilter={setTypeFilter}
          partyFilter={partyFilter}
          setPartyFilter={setPartyFilter}
          materialFilter={materialFilter}
          setMaterialFilter={setMaterialFilter}
          colourFilter={colourFilter}
          setColourFilter={setColourFilter}
          startDate={startDate}
          setStartDate={setStartDate}
          endDate={endDate}
          setEndDate={setEndDate}
          onResetTransactions={handleResetTransactions}
          jwSearch={jwSearch}
          setJwSearch={setJwSearch}
          jwStatusFilter={jwStatusFilter}
          setJwStatusFilter={setJwStatusFilter}
          onResetJobWork={handleResetJobWork}
          parties={parties}
          materials={materials}
          colours={colours}
        />

        {/* Content Table or Cards */}
        {subTab === "transactions" ? (
          <MaterialTable
            records={filteredRecords}
            onEdit={openEditModal}
            onDelete={handleDelete}
            isAdmin={isAdmin}
            onAddNew={openNewModal}
          />
        ) : (
          <JobWorkTable
            jobWorkOrders={filteredJobWorks}
            onDispatchProgress={(order) => setProgressOrder(order)}
            onDelete={handleDeleteJw}
            isAdmin={isAdmin}
            onAddNew={() => setIsJobWorkModalOpen(true)}
          />
        )}
      </div>

      {/* Modal 1: Record Material IN/OUT */}
      {isModalOpen && (
        <MaterialInOutModal
          isOpen={isModalOpen}
          onClose={closeModal}
          onSave={handleSave}
          initialData={editingRecord}
          parties={parties}
          materials={materials}
          colours={colours}
        />
      )}

      {/* Modal 2: Create Job-Work Order */}
      {isJobWorkModalOpen && (
        <CreateJobWorkModal
          isOpen={isJobWorkModalOpen}
          onClose={() => setIsJobWorkModalOpen(false)}
          onSave={(data) => {
            if (onAddJobWork) onAddJobWork(data);
            setIsJobWorkModalOpen(false);
          }}
          parties={parties}
          materials={materials}
          colours={colours}
        />
      )}

      {/* Modal 3: Update Job-Work Progress / Dispatch */}
      {progressOrder && (
        <JobWorkProgressModal
          order={progressOrder}
          onClose={() => setProgressOrder(null)}
          onSave={(updates) => {
            if (onUpdateJobWorkProgress) {
              onUpdateJobWorkProgress(progressOrder.id, updates);
            }
            setProgressOrder(null);
          }}
        />
      )}
    </div>
  );
}

export default MaterialInOut;
