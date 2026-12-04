import React, { useState, useEffect } from "react";
import { X, Check, Truck, AlertCircle } from "lucide-react";

export function JobWorkProgressModal({ order, onClose, onSave }) {
  const [dispatchKg, setDispatchKg] = useState("");
  const [lumpsKg, setLumpsKg] = useState("");
  const [notes, setNotes] = useState("");
  const [err, setErr] = useState("");

  const rawIn = Number(order.raw_inward_kg ?? order.rawInwardKg ?? 0);
  const alreadyDispatched = Number(
    order.processed_outward_kg ?? order.processedOutwardKg ?? 0
  );
  const currentBalance = Number(
    order.balance_due_kg ?? order.balanceDueKg ?? 0
  );

  // Escape key listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (order) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [order, onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setErr("");
    const out = Number(dispatchKg) || 0;
    const lmp = Number(lumpsKg) || 0;

    if (out <= 0 && lmp <= 0) {
      setErr(
        "Please enter a valid dispatched quantity or returned lumps weight."
      );
      return;
    }

    onSave({
      processedOutwardKg: out,
      processed_outward_kg: out,
      lumpsReturnedKg: lmp,
      lumps_returned_kg: lmp,
      notes: notes.trim() || undefined,
    });
  };

  if (!order) return null;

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
            <span className="eyebrow">Progressive Dispatch</span>
            <h2>Record Dispatch & Delivery</h2>
            <p className="modal-subtitle">
              Order #{order.order_no || order.orderNo} • {order.party} (
              {order.material})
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
          {/* Summary Mini Cards */}
          <div
            className="stats-grid mini-stats"
            style={{ gridTemplateColumns: "1fr 1fr", marginBottom: "16px" }}
          >
            <div className="stat-card compact">
              <span className="compact-label">Already Dispatched</span>
              <h4 className="compact-val text-success">
                {alreadyDispatched.toLocaleString()}{" "}
                <span className="stat-unit">Kg</span>
              </h4>
            </div>
            <div className="stat-card compact">
              <span className="compact-label">Current Balance Due</span>
              <h4 className="compact-val text-danger">
                {currentBalance.toLocaleString()}{" "}
                <span className="stat-unit">Kg</span>
              </h4>
            </div>
          </div>

          <div className="form-grid-2">
            <label>
              <span>Add Dispatched Finished Output (Kg)</span>
              <input
                type="number"
                step="0.001"
                min="0"
                placeholder="e.g. 2500"
                value={dispatchKg}
                onChange={(e) => {
                  setDispatchKg(e.target.value);
                  setErr("");
                }}
              />
              <span className="field-hint">
                Weight of finished granules sent to client
              </span>
            </label>

            <label>
              <span>Lumps / Purge Returned (Kg)</span>
              <input
                type="number"
                step="0.001"
                min="0"
                placeholder="e.g. 40"
                value={lumpsKg}
                onChange={(e) => {
                  setLumpsKg(e.target.value);
                  setErr("");
                }}
              />
              <span className="field-hint">
                Screen scrap & startup purge returned
              </span>
            </label>
          </div>

          <label>
            <span>Dispatch Challan / Vehicle Notes</span>
            <input
              type="text"
              placeholder="e.g. Dispatched via Truck GJ-04-MM-2201, Challan #JW-91"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>

          {err && (
            <div className="error-box">
              <AlertCircle size={15} /> {err}
            </div>
          )}

          {/* Footer Actions */}
          <div className="modal-actions" style={{ justifyContent: "flex-end" }}>
            <button type="button" className="secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-btn">
              <Check size={16} />
              Commit Dispatch
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

