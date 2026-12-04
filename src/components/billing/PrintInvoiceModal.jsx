import React, { useEffect } from "react";
import { X, Printer, Receipt } from "lucide-react";

export function PrintInvoiceModal({ invoice, onClose }) {
  // Escape key listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (invoice) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [invoice, onClose]);

  if (!invoice) return null;

  const handlePrint = () => {
    window.print();
  };

  const formatInr = (val) =>
    Number(val || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const taxable = Number(invoice.taxable_amount ?? invoice.taxableAmount ?? 0);
  const cgst = Number(invoice.cgst_amount ?? invoice.cgstAmount ?? 0);
  const sgst = Number(invoice.sgst_amount ?? invoice.sgstAmount ?? 0);
  const igst = Number(invoice.igst_amount ?? invoice.igstAmount ?? 0);
  const total = Number(
    invoice.total_amount ??
      invoice.totalAmount ??
      taxable + cgst + sgst + igst
  );
  const isInterstate = Boolean(
    invoice.is_interstate ?? invoice.isInterstate ?? igst > 0
  );
  const invoiceNo = invoice.invoice_no || invoice.invoiceNo || "TF-INV";
  const invoiceDate = invoice.invoice_date || invoice.invoiceDate || "";
  const partyName = invoice.party_name || invoice.partyName || "Client";
  const status = invoice.payment_status || invoice.paymentStatus || "UNPAID";

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card modal-lg print-invoice-card">
        {/* Invoice Letterhead */}
        <div className="invoice-header-block">
          <div>
            <span className="eyebrow" style={{ color: "#00588f" }}>
              TAX INVOICE
            </span>
            <h2 className="company-print-title">TECHFLEX PLASTO INDUSTRIES</h2>
            <p className="company-print-address">
              Plot No. 44, GIDC Industrial Area, Kalol, Gandhinagar, Gujarat -
              382721
              <br />
              <strong>GSTIN:</strong> 24AABCT1234F1Z5 | <strong>State:</strong>{" "}
              Gujarat (Code: 24)
            </p>
          </div>

          <div className="invoice-meta-col">
            <h3 className="invoice-number-title">{invoiceNo}</h3>
            <p className="invoice-date-line">
              <strong>Date:</strong> {invoiceDate}
            </p>
            <span className={`status-pill ${status.toLowerCase()}`}>
              {status}
            </span>
          </div>
        </div>

        {/* Billed To Box */}
        <div className="billed-to-card">
          <span className="billed-to-label">Billed To (Buyer):</span>
          <h4 className="billed-to-party">{partyName}</h4>
          <p className="billed-to-ref">
            Reference / Challan Notes:{" "}
            {invoice.notes || "Standard Supply Contract"}
          </p>
        </div>

        {/* Invoice Item Table */}
        <div className="table-wrap print-table-wrap">
          <table>
            <thead>
              <tr>
                <th>Description of Goods</th>
                <th>HSN Code</th>
                <th>Rate Basis</th>
                <th style={{ textAlign: "right" }}>Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>Plastic Polymer Granules</strong>
                  <div className="cell-sub">
                    {invoice.notes || "Reprocessed / Virgin Compounded"}
                  </div>
                </td>
                <td>3901</td>
                <td>Taxable Basis</td>
                <td style={{ textAlign: "right" }}>
                  <strong>₹{formatInr(taxable)}</strong>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Summary Totals Calculation */}
        <div className="invoice-totals-wrapper">
          <div className="invoice-totals-box">
            <div className="totals-line">
              <span>Taxable Value:</span>
              <strong>₹{formatInr(taxable)}</strong>
            </div>

            {isInterstate ? (
              <div className="totals-line">
                <span>Integrated GST (IGST 18%):</span>
                <strong>₹{formatInr(igst)}</strong>
              </div>
            ) : (
              <>
                <div className="totals-line">
                  <span>Central GST (CGST 9%):</span>
                  <strong>₹{formatInr(cgst)}</strong>
                </div>
                <div className="totals-line">
                  <span>State GST (SGST 9%):</span>
                  <strong>₹{formatInr(sgst)}</strong>
                </div>
              </>
            )}

            <div className="totals-line grand-total">
              <strong>Grand Total Invoice Amount:</strong>
              <strong className="text-primary" style={{ fontSize: 16 }}>
                ₹{formatInr(total)}
              </strong>
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div
          className="modal-actions"
          style={{
            justifyContent: "space-between",
            marginTop: "20px",
            borderTop: "1px solid #e2e8f0",
            paddingTop: "14px",
          }}
        >
          <button type="button" className="secondary-btn" onClick={onClose}>
            Close
          </button>
          <button type="button" className="primary-btn" onClick={handlePrint}>
            <Printer size={16} />
            Print / Save as PDF
          </button>
        </div>
      </div>
    </div>
  );
}

