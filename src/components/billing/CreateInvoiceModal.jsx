import React, { useState, useEffect } from "react";
import { X, Check, Receipt, Percent } from "lucide-react";

const DEFAULT_INVOICE_MATERIALS = [
  { id: "inv-mat-1", name: "PP Raffia Granules" },
  { id: "inv-mat-2", name: "HDPE Blow Granules" },
  { id: "inv-mat-3", name: "LDPE Film Grade" },
  { id: "inv-mat-4", name: "RP Granules" },
  { id: "inv-mat-5", name: "PP Injection" },
];

export function CreateInvoiceModal({
  isOpen,
  onClose,
  onSave,
  parties = [],
  materials = [],
}) {
  const effectiveMaterials =
    materials && materials.length > 0 ? materials : DEFAULT_INVOICE_MATERIALS;

  const [formData, setFormData] = useState({
    partyName: parties[0]?.name || "",
    invoiceDate: new Date().toISOString().slice(0, 10),
    material: effectiveMaterials[0]?.name || "PP Raffia Granules",
    quantityKg: "",
    ratePerKg: "",
    isInterstate: false,
    paymentStatus: "UNPAID",
    notes: "",
  });

  const [errors, setErrors] = useState({});

  // Escape key listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const qty = Number(formData.quantityKg) || 0;
  const rate = Number(formData.ratePerKg) || 0;
  const taxable = qty * rate;

  // Real-time GST calculation
  const totalGst = taxable * 0.18;
  const cgst = formData.isInterstate ? 0 : taxable * 0.09;
  const sgst = formData.isInterstate ? 0 : taxable * 0.09;
  const igst = formData.isInterstate ? totalGst : 0;
  const grandTotal = taxable + totalGst;

  const formatInr = (val) =>
    Number(val || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!formData.partyName) errs.partyName = "Customer is required.";
    if (qty <= 0) errs.quantityKg = "Please enter a valid quantity in Kg.";
    if (rate <= 0) errs.ratePerKg = "Please enter rate per Kg.";

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    onSave({
      partyName: formData.partyName,
      party_name: formData.partyName,
      invoiceDate: formData.invoiceDate,
      invoice_date: formData.invoiceDate,
      taxableAmount: taxable,
      taxable_amount: taxable,
      cgstAmount: cgst,
      cgst_amount: cgst,
      sgstAmount: sgst,
      sgst_amount: sgst,
      igstAmount: igst,
      igst_amount: igst,
      totalAmount: grandTotal,
      total_amount: grandTotal,
      isInterstate: formData.isInterstate,
      is_interstate: formData.isInterstate,
      paymentStatus: formData.paymentStatus,
      payment_status: formData.paymentStatus,
      notes:
        formData.notes.trim() ||
        `${qty.toLocaleString()} Kg ${formData.material} @ ₹${rate}/Kg`,
    });
  };

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card modal-lg">
        {/* Header */}
        <div className="modal-header">
          <div>
            <span className="eyebrow">GST Tax Invoice</span>
            <h2>Generate GST Tax Invoice</h2>
            <p className="modal-subtitle">
              Calculates 18% GST (CGST 9% + SGST 9% or IGST 18% for interstate
              sales)
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="entry-form">
          <div className="form-grid-2">
            <label>
              <span>Customer / Buyer Name *</span>
              <select
                value={formData.partyName}
                onChange={(e) => {
                  setFormData({ ...formData, partyName: e.target.value });
                  if (errors.partyName) setErrors({ ...errors, partyName: "" });
                }}
                required
              >
                <option value="">Select Customer</option>
                {parties.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name} {p.gstin ? `(${p.gstin})` : ""}
                  </option>
                ))}
              </select>
              {parties.length === 0 && (
                <span className="field-hint">
                  No customers yet — add in Master Data
                </span>
              )}
              {errors.partyName && (
                <span className="field-err">{errors.partyName}</span>
              )}
            </label>

            <label>
              <span>Invoice Date *</span>
              <input
                type="date"
                value={formData.invoiceDate}
                onChange={(e) =>
                  setFormData({ ...formData, invoiceDate: e.target.value })
                }
                required
              />
            </label>
          </div>

          <label>
            <span>Material / Product Category *</span>
            <select
              value={formData.material}
              onChange={(e) =>
                setFormData({ ...formData, material: e.target.value })
              }
              required
            >
              <option value="">Select Material</option>
              {effectiveMaterials.map((m) => (
                <option key={m.id} value={m.name}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>

          <div className="form-grid-2">
            <label>
              <span>Quantity (Kg) *</span>
              <input
                type="number"
                step="0.001"
                min="0.1"
                placeholder="e.g. 2000"
                value={formData.quantityKg}
                onChange={(e) => {
                  setFormData({ ...formData, quantityKg: e.target.value });
                  if (errors.quantityKg) setErrors({ ...errors, quantityKg: "" });
                }}
                required
              />
              {errors.quantityKg && (
                <span className="field-err">{errors.quantityKg}</span>
              )}
            </label>

            <label>
              <span>Rate per Kg (₹) *</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="e.g. 92.50"
                value={formData.ratePerKg}
                onChange={(e) => {
                  setFormData({ ...formData, ratePerKg: e.target.value });
                  if (errors.ratePerKg) setErrors({ ...errors, ratePerKg: "" });
                }}
                required
              />
              {errors.ratePerKg && (
                <span className="field-err">{errors.ratePerKg}</span>
              )}
            </label>
          </div>

          {/* Interstate supply checkbox */}
          <div className="interstate-check-wrap">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.isInterstate}
                onChange={(e) =>
                  setFormData({ ...formData, isInterstate: e.target.checked })
                }
              />
              <span>
                <strong>Interstate Supply</strong> (Buyer outside Gujarat —
                apply 18% IGST instead of CGST/SGST)
              </span>
            </label>
          </div>

          {/* Real-time GST Calculation Preview */}
          {taxable > 0 && (
            <div className="calc-preview-card">
              <span className="calc-preview-title">
                Tax Invoice Calculation Breakdown
              </span>
              <div className="calc-preview-row">
                <span>
                  Taxable Amount ({qty.toLocaleString()} Kg × ₹{rate}/Kg):
                </span>
                <strong>₹{formatInr(taxable)}</strong>
              </div>

              {formData.isInterstate ? (
                <div className="calc-preview-row">
                  <span>Integrated GST (IGST 18.00%):</span>
                  <strong>₹{formatInr(igst)}</strong>
                </div>
              ) : (
                <>
                  <div className="calc-preview-row">
                    <span>Central GST (CGST 9.00%):</span>
                    <strong>₹{formatInr(cgst)}</strong>
                  </div>
                  <div className="calc-preview-row">
                    <span>State GST (SGST 9.00%):</span>
                    <strong>₹{formatInr(sgst)}</strong>
                  </div>
                </>
              )}

              <div className="calc-preview-row highlight">
                <span>Grand Total Invoice Amount (with 18% GST):</span>
                <strong className="text-primary" style={{ fontSize: 16 }}>
                  ₹{formatInr(grandTotal)}
                </strong>
              </div>
            </div>
          )}

          <div className="form-grid-2">
            <label>
              <span>Initial Payment Status</span>
              <select
                value={formData.paymentStatus}
                onChange={(e) =>
                  setFormData({ ...formData, paymentStatus: e.target.value })
                }
              >
                <option value="UNPAID">UNPAID (Pending)</option>
                <option value="PAID">PAID (Settled in Bank)</option>
                <option value="PARTIAL">PARTIAL (Advance Received)</option>
              </select>
            </label>

            <label>
              <span>Challan / Dispatch Reference Notes</span>
              <input
                type="text"
                placeholder="e.g. Dispatched via Challan #TF-884"
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
              />
            </label>
          </div>

          {/* Footer Actions */}
          <div className="modal-actions" style={{ justifyContent: "flex-end" }}>
            <button type="button" className="secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-btn">
              <Check size={16} />
              Commit GST Tax Invoice
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

