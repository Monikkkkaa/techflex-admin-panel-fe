import React, { useState, useMemo } from "react";
import {
  Receipt,
  RotateCw,
  Download,
  Plus,
} from "lucide-react";
import { exportToCSV } from "../utils/exportToExcel";
import { BillingStats } from "./billing/BillingStats";
import { BillingFilters } from "./billing/BillingFilters";
import { BillingTable } from "./billing/BillingTable";
import { CreateInvoiceModal } from "./billing/CreateInvoiceModal";
import { PrintInvoiceModal } from "./billing/PrintInvoiceModal";

export function Billing({
  invoices = [],
  parties = [],
  materials = [],
  onAddInvoice,
  onUpdatePaymentStatus,
  onDeleteInvoice,
  isAdmin,
  onRefresh,
  isRefreshing = false,
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [partyFilter, setPartyFilter] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Filtered Invoices
  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const q = search.trim().toLowerCase();
      const invoiceNo = inv.invoice_no || inv.invoiceNo || "";
      const partyName = inv.party_name || inv.partyName || "";
      const notes = inv.notes || "";
      const paymentStatus = inv.payment_status || inv.paymentStatus || "UNPAID";
      const invoiceDate = inv.invoice_date || inv.invoiceDate || "";

      const matchesSearch =
        !q ||
        invoiceNo.toLowerCase().includes(q) ||
        partyName.toLowerCase().includes(q) ||
        notes.toLowerCase().includes(q);

      const matchesStatus =
        statusFilter === "All" || paymentStatus === statusFilter;
      const matchesParty =
        partyFilter === "All" || partyName === partyFilter;

      let matchesDate = true;
      if (startDate) matchesDate = matchesDate && invoiceDate >= startDate;
      if (endDate) matchesDate = matchesDate && invoiceDate <= endDate;

      return matchesSearch && matchesStatus && matchesParty && matchesDate;
    });
  }, [invoices, search, statusFilter, partyFilter, startDate, endDate]);

  // Aggregate Totals
  const totals = useMemo(() => {
    return filteredInvoices.reduce(
      (acc, inv) => {
        const taxable = Number(inv.taxable_amount ?? inv.taxableAmount ?? 0);
        const cgst = Number(inv.cgst_amount ?? inv.cgstAmount ?? 0);
        const sgst = Number(inv.sgst_amount ?? inv.sgstAmount ?? 0);
        const igst = Number(inv.igst_amount ?? inv.igstAmount ?? 0);
        const total = Number(
          inv.total_amount ?? inv.totalAmount ?? taxable + cgst + sgst + igst
        );
        const gst = cgst + sgst + igst;
        const status = inv.payment_status || inv.paymentStatus || "UNPAID";

        acc.totalBilled += total;
        acc.totalTaxable += taxable;
        acc.totalGst += gst;

        if (status === "PAID") {
          acc.totalPaid += total;
        } else if (status === "PARTIAL") {
          acc.totalPaid += total / 2;
          acc.totalOutstanding += total / 2;
        } else {
          acc.totalOutstanding += total;
        }

        return acc;
      },
      {
        totalBilled: 0,
        totalTaxable: 0,
        totalGst: 0,
        totalPaid: 0,
        totalOutstanding: 0,
      }
    );
  }, [filteredInvoices]);

  // Export to CSV
  const handleExport = () => {
    const columns = [
      { header: "Invoice No", key: "invoice_no" },
      { header: "Date", key: "invoice_date" },
      { header: "Customer / Party", key: "party_name" },
      { header: "Taxable Value (₹)", key: "taxable_amount" },
      { header: "CGST (₹)", key: "cgst_amount" },
      { header: "SGST (₹)", key: "sgst_amount" },
      { header: "IGST (₹)", key: "igst_amount" },
      { header: "Total Amount (₹)", key: "total_amount" },
      { header: "Payment Status", key: "payment_status" },
      { header: "Remarks / Ref", key: "notes" },
    ];

    const exportData = filteredInvoices.map((inv) => ({
      invoice_no: inv.invoice_no || inv.invoiceNo || "",
      invoice_date: inv.invoice_date || inv.invoiceDate || "",
      party_name: inv.party_name || inv.partyName || "",
      taxable_amount: Number(inv.taxable_amount ?? inv.taxableAmount ?? 0),
      cgst_amount: Number(inv.cgst_amount ?? inv.cgstAmount ?? 0),
      sgst_amount: Number(inv.sgst_amount ?? inv.sgstAmount ?? 0),
      igst_amount: Number(inv.igst_amount ?? inv.igstAmount ?? 0),
      total_amount: Number(inv.total_amount ?? inv.totalAmount ?? 0),
      payment_status: inv.payment_status || inv.paymentStatus || "UNPAID",
      notes: inv.notes || "",
    }));

    exportToCSV("Techflex_GST_Invoices", columns, exportData);
  };

  const handleResetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setPartyFilter("All");
    setStartDate("");
    setEndDate("");
  };

  const handleDelete = (id) => {
    if (!isAdmin) {
      alert("Only Administrators have permission to delete invoices.");
      return;
    }
    if (window.confirm("Are you sure you want to delete this invoice?")) {
      onDeleteInvoice(id);
    }
  };

  return (
    <div className="module-container">
      {/* Module Header */}
      <div className="section-header">
        <div>
          <div className="section-title-wrap">
            <span className="eyebrow">Finance &amp; Compliance</span>
            <div
              className="live-db-badge"
              title="Realtime Supabase PostgreSQL Connection"
            >
              <span className="live-db-dot"></span>
              {isRefreshing ? "Syncing..." : "Cloud DB Live"}
            </div>
          </div>
          <h2>Invoicing &amp; GST 18% Billing</h2>
          <p>
            Generate GST-compliant tax invoices, track payment collections, and
            monitor outstanding client receivables.
          </p>
        </div>

        <div className="header-actions">
          {onRefresh && (
            <button
              type="button"
              className="secondary-btn"
              onClick={onRefresh}
              disabled={isRefreshing}
              title="Sync latest invoices from database"
            >
              <RotateCw
                size={15}
                className={isRefreshing ? "spin-animate" : ""}
              />
              {isRefreshing ? "Syncing..." : "Refresh"}
            </button>
          )}

          <button
            type="button"
            className="secondary-btn"
            onClick={handleExport}
            title="Download Invoices Excel/CSV Report"
          >
            <Download size={15} />
            Export Invoices
          </button>

          <button
            type="button"
            className="primary-btn"
            onClick={() => setIsCreateModalOpen(true)}
          >
            <Plus size={16} />
            Generate GST Invoice
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <BillingStats totals={totals} />

      {/* Main Content Card: Filters & Table */}
      <div className="content-card">
        {/* Filters Toolbar */}
        <BillingFilters
          search={search}
          setSearch={setSearch}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          partyFilter={partyFilter}
          setPartyFilter={setPartyFilter}
          startDate={startDate}
          setStartDate={setStartDate}
          endDate={endDate}
          setEndDate={setEndDate}
          parties={parties}
          onReset={handleResetFilters}
        />

        {/* Invoices Table & Mobile Cards */}
        <BillingTable
          invoices={filteredInvoices}
          onView={(inv) => setSelectedInvoice(inv)}
          onUpdatePaymentStatus={onUpdatePaymentStatus}
          onDelete={handleDelete}
          isAdmin={isAdmin}
          onAddNew={() => setIsCreateModalOpen(true)}
        />
      </div>

      {/* Modal 1: Create GST Invoice */}
      {isCreateModalOpen && (
        <CreateInvoiceModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSave={(data) => {
            onAddInvoice(data);
            setIsCreateModalOpen(false);
          }}
          parties={parties}
          materials={materials}
        />
      )}

      {/* Modal 2: View & Print Tax Invoice */}
      {selectedInvoice && (
        <PrintInvoiceModal
          invoice={selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
        />
      )}
    </div>
  );
}

export default Billing;
