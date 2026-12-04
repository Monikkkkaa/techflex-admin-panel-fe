import React from "react";
import {
  Receipt,
  Eye,
  Trash2,
  Calendar,
  Building2,
  Plus,
  Printer,
} from "lucide-react";

export function BillingTable({
  invoices = [],
  onView,
  onUpdatePaymentStatus,
  onDelete,
  isAdmin,
  onAddNew,
}) {
  const formatInr = (val) =>
    Number(val || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  if (invoices.length === 0) {
    return (
      <div className="empty-state billing-empty-state">
        <div className="empty-icon-circle">
          <Receipt size={36} />
        </div>
        <h3>No Invoices Found</h3>
        <p>No tax invoices match your current search query or filter settings.</p>
        <button
          className="primary-btn"
          onClick={onAddNew}
          style={{ marginTop: "14px" }}
        >
          <Plus size={16} />
          Generate New GST Invoice
        </button>
      </div>
    );
  }

  return (
    <div className="billing-table-container">
      {/* 1. Desktop & Tablet View (hidden on sm < 768px) */}
      <div className="table-wrap desktop-only-table">
        <table>
          <thead>
            <tr>
              <th>Invoice #</th>
              <th>Date</th>
              <th>Customer / Firm</th>
              <th>Taxable Value</th>
              <th>GST Breakdown</th>
              <th>Grand Total</th>
              <th>Payment Status</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((inv) => {
              const id = inv.id;
              const invoiceNo = inv.invoice_no || inv.invoiceNo || "TF-INV";
              const date = inv.invoice_date || inv.invoiceDate || "";
              const partyName = inv.party_name || inv.partyName || "Client";
              const taxable = Number(
                inv.taxable_amount ?? inv.taxableAmount ?? 0
              );
              const cgst = Number(inv.cgst_amount ?? inv.cgstAmount ?? 0);
              const sgst = Number(inv.sgst_amount ?? inv.sgstAmount ?? 0);
              const igst = Number(inv.igst_amount ?? inv.igstAmount ?? 0);
              const total = Number(
                inv.total_amount ??
                  inv.totalAmount ??
                  taxable + cgst + sgst + igst
              );
              const isInterstate = Boolean(
                inv.is_interstate ?? inv.isInterstate ?? igst > 0
              );
              const status =
                inv.payment_status || inv.paymentStatus || "UNPAID";
              const notes = inv.notes || "";

              return (
                <tr key={id} className="billing-row">
                  {/* Invoice # */}
                  <td className="nowrap-cell">
                    <span className="batch-pill">{invoiceNo}</span>
                  </td>

                  {/* Date */}
                  <td className="nowrap-cell">{date}</td>

                  {/* Customer / Firm */}
                  <td>
                    <div className="cell-primary">
                      <strong className="party-name-cell">{partyName}</strong>
                      {notes && <span className="cell-sub">{notes}</span>}
                    </div>
                  </td>

                  {/* Taxable Value */}
                  <td className="nowrap-cell">
                    <strong>₹{formatInr(taxable)}</strong>
                  </td>

                  {/* GST Breakdown */}
                  <td className="nowrap-cell">
                    <div className="cell-primary" style={{ fontSize: 12 }}>
                      {isInterstate ? (
                        <span className="gst-breakdown-tag igst">
                          IGST 18%: ₹{formatInr(igst)}
                        </span>
                      ) : (
                        <div className="gst-split-row">
                          <span className="gst-breakdown-tag">
                            CGST 9%: ₹{formatInr(cgst)}
                          </span>
                          <span className="gst-breakdown-tag">
                            SGST 9%: ₹{formatInr(sgst)}
                          </span>
                        </div>
                      )}
                    </div>
                  </td>

                  {/* Grand Total */}
                  <td className="nowrap-cell">
                    <strong className="text-primary grand-total-cell">
                      ₹{formatInr(total)}
                    </strong>
                  </td>

                  {/* Payment Status Dropdown */}
                  <td className="nowrap-cell">
                    <select
                      className={`status-select ${status.toLowerCase()}`}
                      value={status}
                      onChange={(e) =>
                        onUpdatePaymentStatus(id, e.target.value)
                      }
                      aria-label="Change Payment Status"
                    >
                      <option value="UNPAID">UNPAID (Pending)</option>
                      <option value="PARTIAL">PARTIAL (Advance)</option>
                      <option value="PAID">PAID (Settled)</option>
                    </select>
                  </td>

                  {/* Action Icons */}
                  <td>
                    <div
                      className="action-row"
                      style={{ justifyContent: "flex-end" }}
                    >
                      <button
                        type="button"
                        className="edit-action-btn"
                        onClick={() => onView(inv)}
                        title="View / Print Tax Invoice"
                      >
                        <Eye size={15} />
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          className="delete-action-btn"
                          onClick={() => onDelete(id)}
                          title="Delete Invoice (Admin only)"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 2. Mobile Responsive Card View (visible on sm < 768px) */}
      <div className="mobile-cards-list mobile-only-cards">
        {invoices.map((inv) => {
          const id = inv.id;
          const invoiceNo = inv.invoice_no || inv.invoiceNo || "TF-INV";
          const date = inv.invoice_date || inv.invoiceDate || "";
          const partyName = inv.party_name || inv.partyName || "Client";
          const taxable = Number(
            inv.taxable_amount ?? inv.taxableAmount ?? 0
          );
          const cgst = Number(inv.cgst_amount ?? inv.cgstAmount ?? 0);
          const sgst = Number(inv.sgst_amount ?? inv.sgstAmount ?? 0);
          const igst = Number(inv.igst_amount ?? inv.igstAmount ?? 0);
          const total = Number(
            inv.total_amount ??
              inv.totalAmount ??
              taxable + cgst + sgst + igst
          );
          const isInterstate = Boolean(
            inv.is_interstate ?? inv.isInterstate ?? igst > 0
          );
          const status = inv.payment_status || inv.paymentStatus || "UNPAID";
          const notes = inv.notes || "";

          return (
            <div key={id} className="billing-mobile-card">
              {/* Top Bar: Invoice # + Status + Date */}
              <div className="card-top-bar">
                <span className="batch-pill">{invoiceNo}</span>
                <select
                  className={`status-select ${status.toLowerCase()}`}
                  value={status}
                  onChange={(e) =>
                    onUpdatePaymentStatus(id, e.target.value)
                  }
                  style={{ width: "auto", fontSize: 11.5 }}
                >
                  <option value="UNPAID">UNPAID</option>
                  <option value="PARTIAL">PARTIAL</option>
                  <option value="PAID">PAID</option>
                </select>
              </div>

              {/* Customer Title */}
              <h4 className="card-party-title">{partyName}</h4>

              {/* Date & Tax Type Tags */}
              <div className="card-tags-row">
                <span className="date-sub">
                  <Calendar size={11} /> {date}
                </span>
                <span className="material-tag">
                  {isInterstate ? "Interstate (IGST 18%)" : "Intra-state (CGST+SGST)"}
                </span>
              </div>

              {/* Metric Breakdown 2x2 Grid */}
              <div className="card-metrics-grid">
                <div className="metric-box">
                  <span className="metric-lbl">Taxable Value</span>
                  <strong className="metric-val">₹{formatInr(taxable)}</strong>
                </div>

                <div className="metric-box">
                  <span className="metric-lbl">Total GST 18%</span>
                  <strong className="metric-val text-success">
                    ₹{formatInr(isInterstate ? igst : cgst + sgst)}
                  </strong>
                </div>

                <div className="metric-box highlight" style={{ gridColumn: "span 2" }}>
                  <span className="metric-lbl">Grand Total Invoice</span>
                  <strong className="metric-val text-primary" style={{ fontSize: 16 }}>
                    ₹{formatInr(total)}
                  </strong>
                </div>
              </div>

              {notes && (
                <p className="card-remarks-line">
                  <strong>Ref / Notes:</strong> {notes}
                </p>
              )}

              {/* Actions Row */}
              <div className="card-actions-row">
                <button
                  type="button"
                  className="mobile-btn approve"
                  onClick={() => onView(inv)}
                >
                  <Eye size={13} /> View &amp; Print
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    className="mobile-btn delete"
                    onClick={() => onDelete(id)}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

