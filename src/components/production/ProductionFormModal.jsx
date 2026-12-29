import React, { useState, useMemo, useEffect } from "react";
import {
  X,
  Check,
  Scale,
  Boxes,
  AlertTriangle,
  Sparkles,
  Info,
} from "lucide-react";
import { ColourAutocomplete } from "../common/ColourAutocomplete";

const DEFAULT_BAG_SIZES = [
  { id: "default-25", name: "25 Kg Standard Bag", weight_kg: 25 },
  { id: "default-30", name: "30 Kg Bag", weight_kg: 30 },
  { id: "default-50", name: "50 Kg Jumbo Bag", weight_kg: 50 },
  { id: "default-1000", name: "1000 Kg Bulk Bag", weight_kg: 1000 },
];

export function ProductionFormModal({
  isOpen,
  onClose,
  onSave,
  initialData,
  parties = [],
  materials = [],
  colours = [],
  bagSizes = [],
}) {
  // Always provide standard industry bag weights when DB bag_sizes is empty
  const effectiveBagSizes = useMemo(
    () => (bagSizes && bagSizes.length > 0 ? bagSizes : DEFAULT_BAG_SIZES),
    [bagSizes]
  );

  // Default values
  const defaultDate = new Date().toISOString().slice(0, 10);
  const defaultBatchNo = `BT-${new Date().getFullYear()}-${Math.floor(
    100 + Math.random() * 900
  )}`;

  const [formData, setFormData] = useState(() => {
    const initialBagWt =
      effectiveBagSizes[0]?.weight_kg ?? effectiveBagSizes[0]?.weightKg ?? 25;

    if (initialData) {
      return {
        date: initialData.shift_date || initialData.date || defaultDate,
        shift: initialData.shift || "Day Shift",
        party: initialData.party || parties[0]?.name || "",
        material: initialData.material || materials[0]?.name || "",
        colour: initialData.colour || colours[0]?.name || "",
        bagCount: initialData.bag_count ?? initialData.bagCount ?? "",
        kgPerBag: initialData.kg_per_bag ?? initialData.kgPerBag ?? initialBagWt,
        lumps: initialData.lumps ?? "",
        wastage: initialData.wastage ?? "",
        batchNo: initialData.batch_no || initialData.batchNo || defaultBatchNo,
        operator: initialData.operator || "",
        remarks: initialData.remarks || "",
        status: initialData.status || "APPROVED",
      };
    }
    return {
      date: defaultDate,
      shift: "Day Shift",
      party: parties[0]?.name || "",
      material: materials[0]?.name || "",
      colour: colours[0]?.name || "",
      bagCount: "",
      kgPerBag: initialBagWt,
      lumps: "",
      wastage: "",
      batchNo: defaultBatchNo,
      operator: "",
      remarks: "",
      status: "APPROVED",
    };
  });

  const [isCustomBag, setIsCustomBag] = useState(() => {
    if (!initialData) return false;
    const currentWeight = Number(
      initialData.kg_per_bag ?? initialData.kgPerBag
    );
    if (!currentWeight) return false;
    return !effectiveBagSizes.some(
      (b) => Number(b.weight_kg ?? b.weightKg) === currentWeight
    );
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

  // Dynamic calculations
  const bagCountNum = Number(formData.bagCount) || 0;
  const kgPerBagNum = Number(formData.kgPerBag) || 0;
  const autoCalculatedWeight = bagCountNum * kgPerBagNum;
  const lumpsNum = Number(formData.lumps) || 0;
  const wastageNum = Number(formData.wastage) || 0;
  const netCalculatedOutput = Math.max(0, autoCalculatedWeight - wastageNum);

  // Validation Warnings
  const validationWarnings = useMemo(() => {
    const warnings = [];
    if (bagCountNum > 0 && kgPerBagNum > 0) {
      if (wastageNum > autoCalculatedWeight) {
        warnings.push(
          "Wastage cannot exceed total calculated gross production weight."
        );
      } else if (wastageNum > 0 && autoCalculatedWeight > 0) {
        const lossPercent = (wastageNum / autoCalculatedWeight) * 100;
        if (lossPercent > 5) {
          warnings.push(
            `High wastage alert: Loss is ${lossPercent.toFixed(
              1
            )}% of production output.`
          );
        }
      }
    }
    return warnings;
  }, [bagCountNum, kgPerBagNum, autoCalculatedWeight, wastageNum]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errors = {};

    if (!formData.date) errors.date = "Production date is required.";
    if (!formData.party) errors.party = "Party / Client is required.";
    if (!formData.material) errors.material = "Material name is required.";
    if (!formData.colour) errors.colour = "Colour shade is required.";
    if (!formData.bagCount || Number(formData.bagCount) <= 0) {
      errors.bagCount = "Please enter a valid positive bag count.";
    }
    if (!formData.kgPerBag || Number(formData.kgPerBag) <= 0) {
      errors.kgPerBag = "Bag weight must be greater than 0 Kg.";
    }
    if (wastageNum > autoCalculatedWeight) {
      errors.wastage = "Wastage cannot exceed total gross calculated weight.";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    onSave({
      ...formData,
      shift_date: formData.date,
      date: formData.date,
      shift: formData.shift,
      batch_no: formData.batchNo,
      batchNo: formData.batchNo,
      party: formData.party,
      material: formData.material,
      colour: formData.colour,
      bag_count: bagCountNum,
      bagCount: bagCountNum,
      kg_per_bag: kgPerBagNum,
      kgPerBag: kgPerBagNum,
      gross_weight: autoCalculatedWeight,
      grossWeight: autoCalculatedWeight,
      lumps: lumpsNum,
      wastage: wastageNum,
      net_production: netCalculatedOutput,
      netProduction: netCalculatedOutput,
      operator: formData.operator.trim(),
      remarks: formData.remarks.trim(),
      status: formData.status || "APPROVED",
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
      <div className="modal-card modal-lg production-form-card">
        {/* Header */}
        <div className="modal-header">
          <div>
            <span className="eyebrow">Manufacturing Log</span>
            <h2>
              {initialData
                ? "Edit Production Record"
                : "Add Daily Production Entry"}
            </h2>
            <p className="modal-subtitle">
              Record plant floor batch output with automatic weight calculation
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
          {/* Row 1: Date, Shift, Batch No */}
          <div className="form-grid-3">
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
              <span>Shift</span>
              <select
                value={formData.shift}
                onChange={(e) => handleChange("shift", e.target.value)}
              >
                <option value="Day Shift">Day Shift (08:00 - 20:00)</option>
                <option value="Night Shift">Night Shift (20:00 - 08:00)</option>
                <option value="General Shift">General Shift</option>
              </select>
            </label>

            <label>
              <span>Batch / Lot Number</span>
              <input
                type="text"
                placeholder="e.g. BT-2026-881"
                value={formData.batchNo}
                onChange={(e) => handleChange("batchNo", e.target.value)}
              />
            </label>
          </div>

          {/* Row 2: Party, Material, Colour */}
          <div className="form-grid-3">
            <label>
              <span>Client / Party *</span>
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
              {parties.length === 0 && (
                <span className="field-hint">
                  No parties yet — add in Master Data
                </span>
              )}
              {formErrors.party && (
                <span className="field-err">{formErrors.party}</span>
              )}
            </label>

            <label>
              <span>Material Name *</span>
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
              {materials.length === 0 && (
                <span className="field-hint">
                  No materials yet — add in Master Data
                </span>
              )}
              {formErrors.material && (
                <span className="field-err">{formErrors.material}</span>
              )}
            </label>

            <label>
              <span>Colour Shade *</span>
              <ColourAutocomplete
                value={formData.colour}
                onChange={(val) => handleChange("colour", val)}
                colours={colours}
                placeholder="Type or select colour..."
                required
              />
              {formErrors.colour && (
                <span className="field-err">{formErrors.colour}</span>
              )}
            </label>
          </div>

          {/* Automatic Calculation Highlight Box */}
          <div className="calc-highlight-box">
            <div className="calc-inputs-row">
              <label>
                <span>Bag Count *</span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  placeholder="e.g. 160"
                  value={formData.bagCount}
                  onChange={(e) => handleChange("bagCount", e.target.value)}
                  required
                />
                {formErrors.bagCount && (
                  <span className="field-err">{formErrors.bagCount}</span>
                )}
              </label>

              <div className="calc-operator">×</div>

              <label>
                <span>Bag Size Weight *</span>
                <div className="bag-size-selector">
                  <select
                    value={isCustomBag ? "custom" : formData.kgPerBag}
                    onChange={(e) => {
                      if (e.target.value === "custom") {
                        setIsCustomBag(true);
                        handleChange("kgPerBag", "");
                      } else {
                        setIsCustomBag(false);
                        handleChange("kgPerBag", Number(e.target.value));
                      }
                    }}
                  >
                    {effectiveBagSizes.map((b) => {
                      const wt = Number(b.weight_kg ?? b.weightKg ?? 25);
                      const label = b.name
                        ? b.name.includes(`${wt}`)
                          ? b.name
                          : `${b.name} (${wt} Kg)`
                        : `${wt} Kg Bag`;
                      return (
                        <option key={b.id} value={wt}>
                          {label}
                        </option>
                      );
                    })}
                    <option value="custom">Custom Weight (Kg)...</option>
                  </select>

                  {isCustomBag && (
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      placeholder="Enter custom Kg (e.g. 22.5)"
                      value={
                        formData.kgPerBag === "custom"
                          ? ""
                          : formData.kgPerBag
                      }
                      onChange={(e) => handleChange("kgPerBag", e.target.value)}
                      style={{ marginTop: "6px" }}
                      autoFocus
                    />
                  )}
                </div>
                {formErrors.kgPerBag && (
                  <span className="field-err">{formErrors.kgPerBag}</span>
                )}
              </label>

              <div className="calc-operator">=</div>

              <div className="calc-result-badge">
                <span className="calc-result-title">Gross Output</span>
                <strong className="calc-result-val">
                  {autoCalculatedWeight.toLocaleString()}{" "}
                  <span className="unit">Kg</span>
                </strong>
                <span className="calc-formula-sub">
                  Formula: {bagCountNum} Bags × {kgPerBagNum} Kg
                </span>
              </div>
            </div>

            {/* Screen Lumps & Wastage Inputs */}
            <div className="form-grid-2" style={{ marginTop: "16px" }}>
              <label>
                <span>Screen Lumps (Kg)</span>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  placeholder="e.g. 25"
                  value={formData.lumps}
                  onChange={(e) => handleChange("lumps", e.target.value)}
                />
                <span className="field-hint">
                  Reclaimable scrap from screen changer
                </span>
              </label>

              <label>
                <span>Process Wastage / Loss (Kg)</span>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  placeholder="e.g. 15"
                  value={formData.wastage}
                  onChange={(e) => handleChange("wastage", e.target.value)}
                />
                {formErrors.wastage && (
                  <span className="field-err">{formErrors.wastage}</span>
                )}
                <span className="field-hint">
                  Trimmings, purge scrap & moisture loss
                </span>
              </label>
            </div>

            {/* Net Total Output Calculation Display */}
            <div className="net-output-strip">
              <span>Final Net Finished Output:</span>
              <strong>{netCalculatedOutput.toLocaleString()} Kg</strong>
              <span className="strip-formula">
                ({autoCalculatedWeight.toLocaleString()} Gross -{" "}
                {wastageNum.toLocaleString()} Wastage)
              </span>
            </div>
          </div>

          {/* Validation Warnings */}
          {validationWarnings.length > 0 && (
            <div className="warning-callout">
              <AlertTriangle size={18} />
              <div>
                {validationWarnings.map((warn, i) => (
                  <p key={i}>{warn}</p>
                ))}
              </div>
            </div>
          )}

          {/* Row 3: Operator, Status, Remarks */}
          <div className="form-grid-3">
            <label>
              <span>Operator / Supervisor</span>
              <input
                type="text"
                placeholder="e.g. Ramesh Patel"
                value={formData.operator}
                onChange={(e) => handleChange("operator", e.target.value)}
              />
            </label>

            <label>
              <span>Approval Status</span>
              <select
                value={formData.status}
                onChange={(e) => handleChange("status", e.target.value)}
              >
                <option value="APPROVED">Approved (Add to Stock)</option>
                <option value="SUBMITTED">Submitted (Pending)</option>
                <option value="DRAFT">Draft</option>
              </select>
            </label>

            <label>
              <span>Quality Remarks / Notes</span>
              <input
                type="text"
                placeholder="e.g. Good gloss, zero lumps"
                value={formData.remarks}
                onChange={(e) => handleChange("remarks", e.target.value)}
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
              {initialData ? "Update Production Entry" : "Save Production Entry"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

