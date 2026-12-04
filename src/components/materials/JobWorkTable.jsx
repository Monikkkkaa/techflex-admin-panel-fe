import React from "react";
import {
  Layers,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Plus,
  Trash2,
  Truck,
  FileSpreadsheet,
} from "lucide-react";

export function JobWorkTable({
  jobWorkOrders = [],
  onDispatchProgress,
  onDelete,
  isAdmin,
  onAddNew,
}) {
  if (jobWorkOrders.length === 0) {
    return (
      <div className="empty-state material-empty-state">
        <div className="empty-icon-circle">
          <Layers size={36} />
        </div>
        <h3>No Job-Work Orders Found</h3>
        <p>
          Register client raw material batches with agreed 1% process loss
          tolerance tracking and progressive dispatch.
        </p>
        <button
          className="primary-btn"
          onClick={onAddNew}
          style={{ marginTop: "14px" }}
        >
          <Plus size={16} />
          Create New Job-Work Order
        </button>
      </div>
    );
  }

  return (
    <div className="jobwork-table-container">
      {/* 1. Desktop & Tablet View (hidden on sm < 768px) */}
      <div className="table-wrap desktop-only-table">
        <table>
          <thead>
            <tr>
              <th>Order #</th>
              <th>Client / Party</th>
              <th>Material & Shade</th>
              <th>Raw Inward</th>
              <th>Agreed Loss</th>
              <th>Target Output</th>
              <th>Dispatched</th>
              <th>Balance Due</th>
              <th>Progress</th>
              <th>Loss Audit</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobWorkOrders.map((jw) => {
              const orderNo = jw.order_no || jw.orderNo || "JW-ORDER";
              const party = jw.party || "—";
              const material = jw.material || "—";
              const colour = jw.colour || "Natural / Milky";
              const rawIn = Number(jw.raw_inward_kg ?? jw.rawInwardKg ?? 0);
              const agreedLossPct = Number(
                jw.agreed_loss_pct ?? jw.agreedLossPct ?? 1.0
              );
              const allowedLossKg = Number(
                jw.allowedLossKg ?? rawIn * (agreedLossPct / 100)
              );
              const targetOutput = Number(
                jw.expectedOutputKg ?? Math.max(0, rawIn - allowedLossKg)
              );
              const dispatched = Number(
                jw.processed_outward_kg ?? jw.processedOutwardKg ?? 0
              );
              const balanceDue = Number(
                jw.balance_due_kg ??
                  jw.balanceDueKg ??
                  Math.max(0, targetOutput - dispatched)
              );
              const progress = Number(
                jw.progressPct ??
                  (targetOutput > 0 ? (dispatched / targetOutput) * 100 : 0)
              );
              const isCompleted =
                jw.status === "COMPLETED" || balanceDue <= 0.1;
              const isLossExceeded = jw.isLossExceeded;

              return (
                <tr key={jw.id} className="jobwork-row">
                  {/* Order # */}
                  <td className="nowrap-cell">
                    <span className="batch-pill">{orderNo}</span>
                  </td>

                  {/* Party */}
                  <td>
                    <div className="cell-primary">
                      <strong className="party-name-cell">{party}</strong>
                      {jw.notes && (
                        <span className="cell-sub">{jw.notes}</span>
                      )}
                    </div>
                  </td>

                  {/* Material & Colour */}
                  <td>
                    <div className="material-pill-cell">
                      <span className="material-tag">{material}</span>
                      <span className="colour-tag">{colour}</span>
                    </div>
                  </td>

                  {/* Raw Inward */}
                  <td className="nowrap-cell">
                    <strong>{rawIn.toLocaleString()} Kg</strong>
                  </td>

                  {/* Agreed Loss */}
                  <td className="nowrap-cell">
                    <span className="cell-sub">
                      {agreedLossPct.toFixed(2)}% ({allowedLossKg.toFixed(1)}{" "}
                      Kg)
                    </span>
                  </td>

                  {/* Target Output */}
                  <td className="nowrap-cell">
                    <strong className="text-primary">
                      {targetOutput.toLocaleString()} Kg
                    </strong>
                  </td>

                  {/* Dispatched */}
                  <td className="nowrap-cell">
                    <strong className="text-success">
                      {dispatched.toLocaleString()} Kg
                    </strong>
                  </td>

                  {/* Balance Due */}
                  <td className="nowrap-cell">
                    <strong
                      className={
                        balanceDue > 0 ? "text-danger" : "text-success"
                      }
                    >
                      {balanceDue.toLocaleString()} Kg
                    </strong>
                  </td>

                  {/* Progress Bar */}
                  <td style={{ minWidth: 120 }}>
                    <div className="cell-primary">
                      <span style={{ fontSize: 12, fontWeight: 700 }}>
                        {progress.toFixed(0)}%
                      </span>
                      <div className="jw-progress-track">
                        <div
                          className={`jw-progress-fill ${
                            isCompleted ? "completed" : ""
                          }`}
                          style={{
                            width: `${Math.min(100, progress)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </td>

                  {/* Loss Audit */}
                  <td className="nowrap-cell">
                    {isLossExceeded ? (
                      <span className="jw-loss-badge exceeded">
                        <AlertTriangle size={12} /> Excess Loss
                      </span>
                    ) : (
                      <span className="jw-loss-badge within">
                        <CheckCircle2 size={12} /> ≤ {agreedLossPct}% OK
                      </span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="nowrap-cell">
                    <div
                      className="action-row"
                      style={{ justifyContent: "flex-end" }}
                    >
                      {!isCompleted && (
                        <button
                          type="button"
                          className="approve-action-btn dispatch-action-btn"
                          onClick={() => onDispatchProgress(jw)}
                          title="Record Dispatch / Progressive Delivery"
                        >
                          <Truck size={14} /> Dispatch
                        </button>
                      )}
                      {isAdmin && (
                        <button
                          type="button"
                          className="delete-action-btn"
                          onClick={() => onDelete(jw.id)}
                          title="Delete Order (Admin only)"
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
        {jobWorkOrders.map((jw) => {
          const orderNo = jw.order_no || jw.orderNo || "JW-ORDER";
          const party = jw.party || "—";
          const material = jw.material || "—";
          const colour = jw.colour || "Natural / Milky";
          const rawIn = Number(jw.raw_inward_kg ?? jw.rawInwardKg ?? 0);
          const agreedLossPct = Number(
            jw.agreed_loss_pct ?? jw.agreedLossPct ?? 1.0
          );
          const allowedLossKg = Number(
            jw.allowedLossKg ?? rawIn * (agreedLossPct / 100)
          );
          const targetOutput = Number(
            jw.expectedOutputKg ?? Math.max(0, rawIn - allowedLossKg)
          );
          const dispatched = Number(
            jw.processed_outward_kg ?? jw.processedOutwardKg ?? 0
          );
          const balanceDue = Number(
            jw.balance_due_kg ??
              jw.balanceDueKg ??
              Math.max(0, targetOutput - dispatched)
          );
          const progress = Number(
            jw.progressPct ??
              (targetOutput > 0 ? (dispatched / targetOutput) * 100 : 0)
          );
          const isCompleted =
            jw.status === "COMPLETED" || balanceDue <= 0.1;

          return (
            <div key={jw.id} className="jobwork-mobile-card">
              {/* Card Top: Order No + Loss Badge */}
              <div className="card-top-bar">
                <span className="batch-pill">{orderNo}</span>
                <span
                  className={`jw-loss-badge ${
                    jw.isLossExceeded ? "exceeded" : "within"
                  }`}
                >
                  {jw.isLossExceeded ? (
                    <>
                      <AlertTriangle size={12} /> Excess Loss
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={12} /> {agreedLossPct}% Loss Allowed
                    </>
                  )}
                </span>
              </div>

              {/* Party Title */}
              <h4 className="card-party-title">{party}</h4>

              {/* Material & Colour */}
              <div className="card-tags-row">
                <span className="material-tag">{material}</span>
                <span className="colour-tag">{colour}</span>
              </div>

              {/* Metric Breakdown Grid */}
              <div className="card-metrics-grid">
                <div className="metric-box">
                  <span className="metric-lbl">Raw Inward</span>
                  <strong className="metric-val">{rawIn} Kg</strong>
                </div>
                <div className="metric-box">
                  <span className="metric-lbl">Target Return</span>
                  <strong className="metric-val text-primary">
                    {targetOutput} Kg
                  </strong>
                </div>
                <div className="metric-box highlight">
                  <span className="metric-lbl">Dispatched</span>
                  <strong className="metric-val text-success">
                    {dispatched} Kg
                  </strong>
                </div>
                <div
                  className={`metric-box ${
                    balanceDue > 0 ? "highlight-danger" : ""
                  }`}
                >
                  <span className="metric-lbl">Balance Due</span>
                  <strong
                    className={`metric-val ${
                      balanceDue > 0 ? "text-danger" : "text-success"
                    }`}
                  >
                    {balanceDue} Kg
                  </strong>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="jw-mobile-progress-wrap">
                <div className="progress-labels-row">
                  <span>Reconciliation Progress:</span>
                  <strong>{progress.toFixed(0)}%</strong>
                </div>
                <div className="jw-progress-track">
                  <div
                    className={`jw-progress-fill ${
                      isCompleted ? "completed" : ""
                    }`}
                    style={{ width: `${Math.min(100, progress)}%` }}
                  />
                </div>
              </div>

              {jw.notes && (
                <p className="card-remarks-line">
                  <strong>Notes:</strong> {jw.notes}
                </p>
              )}

              {/* Action Buttons */}
              <div className="card-actions-row">
                {!isCompleted && (
                  <button
                    type="button"
                    className="mobile-btn approve"
                    onClick={() => onDispatchProgress(jw)}
                  >
                    <Truck size={14} /> Record Dispatch
                  </button>
                )}
                {isAdmin && (
                  <button
                    type="button"
                    className="mobile-btn delete"
                    onClick={() => onDelete(jw.id)}
                  >
                    <Trash2 size={14} /> Delete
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

