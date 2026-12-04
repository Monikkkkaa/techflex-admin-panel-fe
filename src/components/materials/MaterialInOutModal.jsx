import React, { useState, useEffect } from "react";
import { X, Check, Truck, ArrowDownLeft, ArrowUpRight } from "lucide-react";

export function MaterialInOutModal({
  isOpen,
  onClose,
  onSave,
  initialData,
  parties = [],
  materials = [],
  colours = [],
}) {
  const defaultDate = new Date().toISOString().slice(0, 10);

  const [formData, setFormData] = useState(() => {
    if (initialData) {
      return {
        date: initialData.transaction_date || initialData.date || defaultDate,
        type: initialData.type || "IN",
        party: initialData.party || parties[0]?.name || "",
        material: initialData.material || materials[0]?.name || "",
        colour: initialData.colour || colours[0]?.name || "",
        quantityKg: initialData.quantity_kg ?? initialData.quantityKg ?? "",
        bagCount: initialData.bag_count ?? initialData.bagCount ?? "",
        challanNo: initialData.challan_no || initialData.challanNo || "",
        vehicleNo: initialData.vehicle_no || initialData.vehicleNo || "",
        remarks: initialData.remarks || "",
      };
    }
    return {
      date: defaultDate,
      type: "IN",
      party: parties[0]?.name || "",
      material: materials[0]?.name || "",
      colour: colours[0]?.name || "",
      quantityKg: "",
      bagCount: "",
      challanNo: "",
      vehicleNo: "",
      remarks: "",
    };
  });

  const [formErrors, setFormErrors] = useState({});

  // Escape key listener to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errors = {};

    if (!formData.date) errors.date = "Transaction date is required.";
    if (!formData.party) errors.party = "Party / Client is required.";
    if (!formData.material) errors.material = "Material name is required.";
    if (!formData.colour) errors.colour = "Colour shade is required.";
    if (!formData.quantityKg || Number(formData.quantityKg) <= 0) {
      errors.quantityKg = "Please enter a valid positive quantity in Kg.";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const qty = Number(formData.quantityKg);
    const bags = Number(formData.bagCount) || 0;

    onSave({
      ...formData,
      transaction_date: formData.date,
      date: formData.date,
      type: formData.type,
      party: formData.party,
      material: formData.material,
      colour: formData.colour,
      quantity_kg: qty,
      quantityKg: qty,
      bag_count: bags,
      bagCount: bags,
      challan_no: formData.challanNo.trim(),
      challanNo: formData.challanNo.trim(),
      vehicle_no: formData.vehicleNo.trim(),
      vehicleNo: formData.vehicleNo.trim(),
      remarks: formData.remarks.trim(),
    });
  };

  if (!isOpen) return null;

  const isIn = formData.type === "IN" || formData.type === "Job-work IN";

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
            <span className="eyebrow">Logistics Entry</span>
            <h2>
              {initialData
                ? "Edit Material Entry"
                : "Record Material IN / OUT"}
            </h2>
            <p className="modal-subtitle">
              Verify gate-inward receipt or outward client dispatch slip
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
              <span>Date *</span>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => handleChange("date", e.target.value)}
                required
              />
              {formErrors.date && (
                <span className="field-err">{formErrors.date}</span>
              )}
            </label>

            <label>
              <span>Movement Type *</span>
              <select
                value={formData.type}
                onChange={(e) => handleChange("type", e.target.value)}
              >
                <option value="IN">Material IN (Raw Material Receipt)</option>
                <option value="OUT">Material OUT (Dispatch to Customer)</option>
                <option value="Job-work IN">
                  Job-work IN (Received for processing)
                </option>
                <option value="Job-work OUT">
                  Job-work OUT (Returned after processing)
                </option>
              </select>
            </label>
          </div>

          <label>
            <span>Party / Company Name *</span>
            <select
              value={formData.party}
              onChange={(e) => handleChange("party", e.target.value)}
              required
            >
              <option value="">Select Party</option>
              {parties.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name} {p.party_type ? `(${p.party_type})` : ""}
                </option>
              ))}
            </select>
            {formErrors.party && (
              <span className="field-err">{formErrors.party}</span>
            )}
          </label>

          <div className="form-grid-2">
            <label>
              <span>Material Category *</span>
              <select
                value={formData.material}
                onChange={(e) => handleChange("material", e.target.value)}
                required
              >
                <option value="">Select Material</option>
                {materials.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name}
                  </option>
                ))}
              </select>
              {formErrors.material && (
                <span className="field-err">{formErrors.material}</span>
              )}
            </label>

            <label>
              <span>Colour Shade *</span>
              <select
                value={formData.colour}
                onChange={(e) => handleChange("colour", e.target.value)}
                required
              >
                <option value="">Select Colour</option>
                {colours.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              {formErrors.colour && (
                <span className="field-err">{formErrors.colour}</span>
              )}
            </label>
          </div>

          <div className="form-grid-2">
            <label>
              <span>Quantity (Kg) *</span>
              <input
                type="number"
                step="0.001"
                min="0.001"
                placeholder="e.g. 5000"
                value={formData.quantityKg}
                onChange={(e) => handleChange("quantityKg", e.target.value)}
                required
              />
              {formErrors.quantityKg && (
                <span className="field-err">{formErrors.quantityKg}</span>
              )}
            </label>

            <label>
              <span>Bag Count (Optional)</span>
              <input
                type="number"
                min="0"
                step="1"
                placeholder="e.g. 200"
                value={formData.bagCount}
                onChange={(e) => handleChange("bagCount", e.target.value)}
              />
            </label>
          </div>

          <div className="form-grid-2">
            <label>
              <span>Challan / Invoice No</span>
              <input
                type="text"
                placeholder="e.g. CH-2026-904"
                value={formData.challanNo}
                onChange={(e) => handleChange("challanNo", e.target.value)}
              />
            </label>

            <label>
              <span>Vehicle Number</span>
              <input
                type="text"
                placeholder="e.g. GJ-01-AX-9876"
                value={formData.vehicleNo}
                onChange={(e) => handleChange("vehicleNo", e.target.value)}
              />
            </label>
          </div>

          <label>
            <span>Remarks / Purpose Notes</span>
            <input
              type="text"
              placeholder="e.g. Delivery against PO #889, moisture free"
              value={formData.remarks}
              onChange={(e) => handleChange("remarks", e.target.value)}
            />
          </label>

          {/* Footer Actions */}
          <div className="modal-actions" style={{ justifyContent: "flex-end" }}>
            <button type="button" className="secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-btn">
              <Check size={16} />
              {initialData ? "Update Record" : "Save Material Entry"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

