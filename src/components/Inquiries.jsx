import React, { useState, useMemo } from "react";
import {
  Mail,
  RotateCw,
  Download,
  Plus,
} from "lucide-react";
import { exportToCSV } from "../utils/exportToExcel";
import { InquiriesStats } from "./inquiries/InquiriesStats";
import { InquiriesFilters } from "./inquiries/InquiriesFilters";
import { InquiriesTable } from "./inquiries/InquiriesTable";
import { CreateLeadModal } from "./inquiries/CreateLeadModal";
import { InquiryDetailModal } from "./inquiries/InquiryDetailModal";

export function Inquiries({
  contacts = [],
  loading = false,
  onRefresh,
  onUpdateStatus,
  onDeleteInquiry,
  onAddInquiry,
  isAdmin,
}) {
  const [selected, setSelected] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [interestFilter, setInterestFilter] = useState("All");

  // Summary Metrics
  const stats = useMemo(() => {
    return {
      total: contacts.length,
      new: contacts.filter((item) => item.status === "New").length,
      contacted: contacts.filter((item) => item.status === "Contacted").length,
      closed: contacts.filter((item) => item.status === "Closed").length,
    };
  }, [contacts]);

  // Unique Product Interests for dropdown filter
  const interests = useMemo(() => {
    const defaultList = [
      "PP Raffia Granules",
      "RP Granules",
      "HDPE Blow Granules",
      "Job-work Extrusion",
      "Colour Compounding",
      "Bulk Purchase",
    ];
    const extracted = contacts
      .map((c) => c.interest)
      .filter((int) => int && int.trim().length > 0);
    return Array.from(new Set([...defaultList, ...extracted]));
  }, [contacts]);

  // Filtered Leads
  const filteredContacts = useMemo(() => {
    return contacts.filter((item) => {
      const matchesStatus = status === "All" || item.status === status;
      const matchesInterest =
        interestFilter === "All" || item.interest === interestFilter;

      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (item.name || "").toLowerCase().includes(q) ||
        (item.company || "").toLowerCase().includes(q) ||
        (item.email || "").toLowerCase().includes(q) ||
        (item.phone || "").toLowerCase().includes(q) ||
        (item.interest || "").toLowerCase().includes(q) ||
        (item.message || "").toLowerCase().includes(q);

      return matchesStatus && matchesInterest && matchesSearch;
    });
  }, [contacts, search, status, interestFilter]);

  // Handle Export to CSV
  const handleExport = () => {
    const columns = [
      { header: "Customer Name", key: "name" },
      { header: "Company", key: "company" },
      { header: "Email", key: "email" },
      { header: "Phone", key: "phone" },
      { header: "Interest", key: "interest" },
      { header: "Status", key: "status" },
      { header: "Message", key: "message" },
      { header: "Date Received", key: "date" },
    ];

    const exportData = filteredContacts.map((item) => ({
      name: item.name || "",
      company: item.company || "",
      email: item.email || "",
      phone: item.phone || "",
      interest: item.interest || "General",
      status: item.status || "New",
      message: item.message || "",
      date: item.created_at || item.createdAt || "—",
    }));

    exportToCSV("Techflex_Customer_Inquiries", columns, exportData);
  };

  const handleResetFilters = () => {
    setSearch("");
    setStatus("All");
    setInterestFilter("All");
  };

  return (
    <div className="module-container">
      {/* Module Header */}
      <div className="section-header">
        <div>
          <div className="section-title-wrap">
            <span className="eyebrow">Customer Relations & Leads</span>
            <div
              className="live-db-badge"
              title="Realtime Supabase PostgreSQL Connection"
            >
              <span className="live-db-dot"></span>
              {loading ? "Syncing..." : "Cloud DB Live"}
            </div>
          </div>
          <h2>Website Contact Inquiries & Direct Leads</h2>
          <p>
            Review customer inquiries, telephone leads, sample requests, and
            track lead conversion to closure.
          </p>
        </div>

        <div className="header-actions">
          {onRefresh && (
            <button
              type="button"
              className="secondary-btn"
              onClick={onRefresh}
              disabled={loading}
              title="Sync latest leads from database"
            >
              <RotateCw
                size={15}
                className={loading ? "spin-animate" : ""}
              />
              {loading ? "Syncing..." : "Refresh"}
            </button>
          )}

          <button
            type="button"
            className="secondary-btn"
            onClick={handleExport}
            title="Export leads to Excel/CSV"
          >
            <Download size={15} />
            Export Inquiries
          </button>

          <button
            type="button"
            className="primary-btn"
            onClick={() => setIsAddModalOpen(true)}
          >
            <Plus size={16} />
            Log New Lead
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <InquiriesStats stats={stats} />

      {/* Main Content Card: Filters & Table */}
      <div className="content-card">
        {/* Filters Toolbar */}
        <InquiriesFilters
          search={search}
          setSearch={setSearch}
          status={status}
          setStatus={setStatus}
          interestFilter={interestFilter}
          setInterestFilter={setInterestFilter}
          interests={interests}
          onReset={handleResetFilters}
        />

        {/* Inquiries Table & Mobile Cards */}
        <InquiriesTable
          contacts={filteredContacts}
          loading={loading}
          onView={(item) => setSelected(item)}
          onUpdateStatus={onUpdateStatus}
          onDelete={onDeleteInquiry}
          isAdmin={isAdmin}
          onAddNew={() => setIsAddModalOpen(true)}
        />
      </div>

      {/* Modal 1: Lead Detail View */}
      {selected && (
        <InquiryDetailModal
          inquiry={selected}
          onClose={() => setSelected(null)}
          onDelete={() => {
            onDeleteInquiry(selected.id || selected._id);
            setSelected(null);
          }}
          isAdmin={isAdmin}
        />
      )}

      {/* Modal 2: Log New Lead */}
      {isAddModalOpen && (
        <CreateLeadModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSave={(data) => {
            if (onAddInquiry) onAddInquiry(data);
            setIsAddModalOpen(false);
          }}
        />
      )}
    </div>
  );
}

export default Inquiries;
