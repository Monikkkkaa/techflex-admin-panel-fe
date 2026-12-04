import React from "react";
import {
  Edit3,
  Trash2,
  CheckCircle2,
  Plus,
  Clock,
  Calendar,
  Layers,
  Scale,
  User,
  AlertTriangle,
} from "lucide-react";

export function ProductionTable({
  entries = [],
  onEdit,
  onDelete,
  onApprove,
  isAdmin,
  onAddNew,
}) {
  if (entries.length === 0) {
    return (
      <div className="empty-state production-empty-state">
        <div className="empty-icon-circle">
          <Layers size={36} />
        </div>
        <h3>No Production Records Found</h3>
        <p>No manufacturing records match your current filters or date range.</p>
        <button
          className="primary-btn"
          onClick={onAddNew}
          style={{ marginTop: "14px" }}
        >
          <Plus size={16} />
          Create New Production Entry
        </button>
      </div>
    );
  }

  return (
    <div className="production-table-container">
      {/* 1. Desktop & Tablet Table View (hidden on sm) */}
      <div className="table-wrap desktop-only-table">
        <table>
          <thead>
            <tr>
              <th>Date & Shift</th>
              <th>Batch / Operator</th>
              <th>Party / Client</th>
              <th>Material & Colour</th>
              <th>Bag Breakdown</th>
              <th>Gross Wt</th>
              <th>Lumps</th>
              <th>Wastage</th>
              <th>Net Output</th>
              <th>Status</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((item) => {
              const date = item.shift_date || item.date || "";
              const shift = item.shift || "Day Shift";
              const batchNo = item.batch_no || item.batchNo || "N/A";
              const operator = item.operator || "—";
              const party = item.party || "—";
              const material = item.material || "—";
              const colour = item.colour || "—";
              const bagCount = Number(item.bag_count ?? item.bagCount ?? 0);
              const kgPerBag = Number(item.kg_per_bag ?? item.kgPerBag ?? 0);
              const grossWeight = Number(
                item.gross_weight ?? item.grossWeight ?? bagCount * kgPerBag
              );
              const lumps = Number(item.lumps ?? 0);
              const wastage = Number(item.wastage ?? 0);
              const netProduction = Number(
                item.net_production ??
                  item.netProduction ??
                  Math.max(0, grossWeight - wastage)
              );
              const status = item.status || "APPROVED";

              return (
                <tr key={item.id} className="production-row">
                  {/* Date & Shift */}
                  <td className="nowrap-cell">
                    <div className="cell-primary">
                      <strong>{date}</strong>
                      <span className="cell-sub">{shift}</span>
                    </div>
                  </td>

                  {/* Batch & Operator */}
                  <td className="nowrap-cell">
                    <div className="cell-primary">
                      <span className="batch-pill">{batchNo}</span>
                      <span className="cell-sub">{operator}</span>
                    </div>
                  </td>

                  {/* Party */}
                  <td>
                    <strong className="party-name-cell">{party}</strong>
                  </td>

                  {/* Material & Colour */}
                  <td>
                    <div className="material-pill-cell">
                      <span className="material-tag">{material}</span>
                      <span className="colour-tag">{colour}</span>
                    </div>
                  </td>

                  {/* Bag Details */}
                  <td className="nowrap-cell">
                    <div className="cell-primary">
                      <strong>{bagCount} bags</strong>
                      <span className="cell-sub">@ {kgPerBag} kg/bag</span>
                    </div>
                  </td>

                  {/* Auto Weight */}
                  <td className="nowrap-cell">
                    <strong className="calc-weight">
                      {grossWeight.toLocaleString()} Kg
                    </strong>
                  </td>

                  {/* Lumps */}
                  <td className="nowrap-cell">
                    <span className="lump-text">
                      {lumps > 0 ? `${lumps.toLocaleString()} Kg` : "0 Kg"}
                    </span>
                  </td>

                  {/* Wastage */}
                  <td className="nowrap-cell">
                    <span className="wastage-text">
                      {wastage > 0 ? `${wastage.toLocaleString()} Kg` : "0 Kg"}
                    </span>
                  </td>

                  {/* Net Finished Output */}
                  <td className="nowrap-cell">
                    <strong className="net-weight-badge">
                      {netProduction.toLocaleString()} Kg
                    </strong>
                  </td>

                  {/* Status Badge */}
                  <td className="nowrap-cell">
                    <span
                      className={`status-pill ${
                        status === "APPROVED"
                          ? "active"
                          : status === "SUBMITTED"
                          ? "pending"
                          : "draft"
                      }`}
                    >
                      {status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td>
                    <div className="action-row" style={{ justifyContent: "flex-end" }}>
                      {status !== "APPROVED" && onApprove && (
                        <button
                          type="button"
                          className="approve-action-btn"
                          onClick={() => onApprove(item.id)}
                          title="Approve Batch for Stock Commit"
                        >
                          <CheckCircle2 size={16} />
                        </button>
                      )}
                      <button
                        type="button"
                        className="edit-action-btn"
                        onClick={() => onEdit(item)}
                        title="Edit Production Entry"
                      >
                        <Edit3 size={15} />
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          className="delete-action-btn"
                          onClick={() => onDelete(item.id)}
                          title="Delete Entry (Admin only)"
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
        {entries.map((item) => {
          const date = item.shift_date || item.date || "";
          const shift = item.shift || "Day Shift";
          const batchNo = item.batch_no || item.batchNo || "N/A";
          const operator = item.operator || "—";
          const party = item.party || "—";
          const material = item.material || "—";
          const colour = item.colour || "—";
          const bagCount = Number(item.bag_count ?? item.bagCount ?? 0);
          const kgPerBag = Number(item.kg_per_bag ?? item.kgPerBag ?? 0);
          const grossWeight = Number(
            item.gross_weight ?? item.grossWeight ?? bagCount * kgPerBag
          );
          const lumps = Number(item.lumps ?? 0);
          const wastage = Number(item.wastage ?? 0);
          const netProduction = Number(
            item.net_production ??
              item.netProduction ??
              Math.max(0, grossWeight - wastage)
          );
          const status = item.status || "APPROVED";

          return (
            <div key={item.id} className="production-mobile-card">
              {/* Card Header: Batch + Status + Date */}
              <div className="card-top-bar">
                <div className="batch-date-group">
                  <span className="batch-pill">{batchNo}</span>
                  <span className="date-sub">
                    <Calendar size={12} /> {date} • {shift}
                  </span>
                </div>
                <span
                  className={`status-pill ${
                    status === "APPROVED"
                      ? "active"
                      : status === "SUBMITTED"
                      ? "pending"
                      : "draft"
                  }`}
                >
                  {status}
                </span>
              </div>

              {/* Party Title */}
              <h4 className="card-party-title">{party}</h4>

              {/* Material & Colour Tags */}
              <div className="card-tags-row">
                <span className="material-tag">{material}</span>
                <span className="colour-tag">{colour}</span>
                {operator !== "—" && (
                  <span className="operator-sub">
                    <User size={11} /> {operator}
                  </span>
                )}
              </div>

              {/* Metric Highlights Grid */}
              <div className="card-metrics-grid">
                <div className="metric-box">
                  <span className="metric-lbl">Bags</span>
                  <strong className="metric-val">
                    {bagCount} <span className="metric-sub">@{kgPerBag}kg</span>
                  </strong>
                </div>
                <div className="metric-box">
                  <span className="metric-lbl">Gross Wt</span>
                  <strong className="metric-val">{grossWeight} Kg</strong>
                </div>
                <div className="metric-box">
                  <span className="metric-lbl">Scrap / Loss</span>
                  <strong className="metric-val text-muted">
                    L:{lumps} / W:{wastage} Kg
                  </strong>
                </div>
                <div className="metric-box highlight">
                  <span className="metric-lbl">Net Output</span>
                  <strong className="metric-val text-success">
                    {netProduction} Kg
                  </strong>
                </div>
              </div>

              {item.remarks && (
                <p className="card-remarks-line">
                  <strong>Notes:</strong> {item.remarks}
                </p>
              )}

              {/* Action Buttons */}
              <div className="card-actions-row">
                {status !== "APPROVED" && onApprove && (
                  <button
                    type="button"
                    className="mobile-btn approve"
                    onClick={() => onApprove(item.id)}
                  >
                    <CheckCircle2 size={14} /> Approve
                  </button>
                )}
                <button
                  type="button"
                  className="mobile-btn edit"
                  onClick={() => onEdit(item)}
                >
                  <Edit3 size={14} /> Edit
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    className="mobile-btn delete"
                    onClick={() => onDelete(item.id)}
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

