import React, { useState, useEffect } from "react";
import { X, Check, Layers, AlertCircle } from "lucide-react";

export function CreateJobWorkModal({
  isOpen,
  onClose,
  onSave,
  parties = [],
  materials = [],
  colours = [],
}) {
  const [formData, setFormData] = useState({
    party: parties[0]?.name || "",
    material: materials[0]?.name || "",
    colour: colours[0]?.name || "Natural / Milky",
    rawInwardKg: "",
    agreedLossPct: "1.00",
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

  const rawIn = Number(formData.rawInwardKg) || 0;
  const lossPct = Number(formData.agreedLossPct) || 1.0;
  const allowedLossKg = rawIn * (lossPct / 100);
  const expectedOutputKg = Math.max(0, rawIn - allowedLossKg);

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!formData.party) errs.party = "Job-worker / Client is required.";
    if (!formData.material) errs.material = "Material is required.";
    if (!rawIn || rawIn <= 0) {
      errs.rawInwardKg = "Please enter valid raw inward weight.";
    }

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    onSave({
      party: formData.party,
      material: formData.material,
      colour: formData.colour,
      rawInwardKg: rawIn,
      raw_inward_kg: rawIn,
      agreedLossPct: lossPct,
      agreed_loss_pct: lossPct,
      notes: formData.notes.trim(),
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
            <span className="eyebrow">Job-Work Order</span>
            <h2>New Job-Work Processing Order</h2>
            <p className="modal-subtitle">
              Register client raw material batch with automatic agreed loss
              allowance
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
          <label>
            <span>Job-Worker / Client Name *</span>
            <select
              value={formData.party}
              onChange={(e) =>
                setFormData({ ...formData, party: e.target.value })
              }
              required
            >
              <option value="">Select Client</option>
              {parties.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name} {p.party_type ? `(${p.party_type})` : ""}
                </option>
              ))}
            </select>
            {errors.party && <span className="field-err">{errors.party}</span>}
          </label>

          <div className="form-grid-2">
            <label>
              <span>Material Category *</span>
              <select
                value={formData.material}
                onChange={(e) =>
                  setFormData({ ...formData, material: e.target.value })
                }
                required
              >
                <option value="">Select Material</option>
                {materials.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name}
                  </option>
                ))}
              </select>
              {errors.material && (
                <span className="field-err">{errors.material}</span>
              )}
            </label>

            <label>
              <span>Colour Shade *</span>
              <select
                value={formData.colour}
                onChange={(e) =>
                  setFormData({ ...formData, colour: e.target.value })
                }
                required
              >
                <option value="">Select Colour</option>
                {colours.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="form-grid-2">
            <label>
              <span>Raw Material Inward (Kg) *</span>
              <input
                type="number"
                step="0.001"
                min="0.1"
                placeholder="e.g. 10000"
                value={formData.rawInwardKg}
                onChange={(e) =>
                  setFormData({ ...formData, rawInwardKg: e.target.value })
                }
                required
              />
              {errors.rawInwardKg && (
                <span className="field-err">{errors.rawInwardKg}</span>
              )}
            </label>

            <label>
              <span>Agreed Process Loss (%) *</span>
              <input
                type="number"
                step="0.01"
                min="0"
                max="20"
                value={formData.agreedLossPct}
                onChange={(e) =>
                  setFormData({ ...formData, agreedLossPct: e.target.value })
                }
                required
              />
              <span className="field-hint">
                Standard industry tolerance is 1.00%
              </span>
            </label>
          </div>

          {/* Real-time Target Output Preview */}
          {rawIn > 0 && (
            <div className="calc-preview-card">
              <span className="calc-preview-title">
                Batch Reconciliation Target
              </span>
              <div className="calc-preview-row">
                <span>Allowed Process Loss ({lossPct.toFixed(2)}%):</span>
                <strong>{allowedLossKg.toFixed(2)} Kg</strong>
              </div>
              <div className="calc-preview-row highlight">
                <span>Target Finished Output Return:</span>
                <strong className="text-primary">
                  {expectedOutputKg.toFixed(2)} Kg
                </strong>
              </div>
            </div>
          )}

          <label>
            <span>Notes / Inward Challan Reference</span>
            <input
              type="text"
              placeholder="e.g. Received under Challan #8841 with virgin masterbatch"
              value={formData.notes}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
            />
          </label>

          {/* Footer Actions */}
          <div className="modal-actions" style={{ justifyContent: "flex-end" }}>
            <button type="button" className="secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-btn">
              <Check size={16} />
              Initialize Job-Work Order
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

