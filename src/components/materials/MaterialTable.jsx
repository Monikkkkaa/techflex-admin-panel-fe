import React from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Edit3,
  Trash2,
  FileText,
  Truck,
  Plus,
  Layers,
  Calendar,
} from "lucide-react";

export function MaterialTable({
  records = [],
  onEdit,
  onDelete,
  isAdmin,
  onAddNew,
}) {
  if (records.length === 0) {
    return (
      <div className="empty-state material-empty-state">
        <div className="empty-icon-circle">
          <Truck size={36} />
        </div>
        <h3>No Material Records Found</h3>
        <p>No transactions match your current search and filter settings.</p>
        <button
          className="primary-btn"
          onClick={onAddNew}
          style={{ marginTop: "14px" }}
        >
          <Plus size={16} />
          Record Material IN / OUT
        </button>
      </div>
    );
  }

  return (
    <div className="material-table-container">
      {/* 1. Desktop & Tablet View (hidden on sm < 768px) */}
      <div className="table-wrap desktop-only-table">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Movement Type</th>
              <th>Party / Company</th>
              <th>Material Details</th>
              <th>Colour Shade</th>
              <th>Quantity (Kg)</th>
              <th>Bags</th>
              <th>Challan / Vehicle</th>
              <th>Remarks</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {records.map((item) => {
              const date = item.transaction_date || item.date || "";
              const type = item.type || "IN";
              const isIn = type === "IN" || type === "Job-work IN";
              const party = item.party || "—";
              const material = item.material || "—";
              const colour = item.colour || "—";
              const qty = Number(item.quantity_kg ?? item.quantityKg ?? 0);
              const bags = Number(item.bag_count ?? item.bagCount ?? 0);
              const challan = item.challan_no || item.challanNo || "";
              const vehicle = item.vehicle_no || item.vehicleNo || "";
              const remarks = item.remarks || "";

              return (
                <tr key={item.id} className="material-row">
                  {/* Date */}
                  <td className="nowrap-cell">
                    <strong>{date}</strong>
                  </td>

                  {/* Type Badge */}
                  <td className="nowrap-cell">
                    <span
                      className={`type-badge ${
                        isIn ? "type-in" : "type-out"
                      }`}
                    >
                      {isIn ? (
                        <ArrowDownLeft size={13} />
                      ) : (
                        <ArrowUpRight size={13} />
                      )}
                      {type}
                    </span>
                  </td>

                  {/* Party */}
                  <td>
                    <strong className="party-name-cell">{party}</strong>
                  </td>

                  {/* Material */}
                  <td className="nowrap-cell">
                    <span className="material-tag">{material}</span>
                  </td>

                  {/* Colour */}
                  <td className="nowrap-cell">
                    <span className="colour-tag">{colour}</span>
                  </td>

                  {/* Quantity */}
                  <td className="nowrap-cell">
                    <strong
                      className={`qty-badge ${
                        isIn ? "text-success" : "text-danger"
                      }`}
                    >
                      {isIn ? "+" : "-"}
                      {qty.toLocaleString()} Kg
                    </strong>
                  </td>

                  {/* Bags */}
                  <td className="nowrap-cell">{bags > 0 ? `${bags} bags` : "—"}</td>

                  {/* Challan & Vehicle */}
                  <td>
                    <div className="cell-primary">
                      {challan ? (
                        <span className="challan-pill">
                          <FileText size={11} /> {challan}
                        </span>
                      ) : (
                        "—"
                      )}
                      {vehicle && (
                        <span className="vehicle-pill">
                          <Truck size={11} /> {vehicle}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Remarks */}
                  <td>
                    <span className="remarks-cell">{remarks || "—"}</span>
                  </td>

                  {/* Actions */}
                  <td>
                    <div
                      className="action-row"
                      style={{ justifyContent: "flex-end" }}
                    >
                      <button
                        type="button"
                        className="edit-action-btn"
                        onClick={() => onEdit(item)}
                        title="Edit Movement Record"
                      >
                        <Edit3 size={15} />
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          className="delete-action-btn"
                          onClick={() => onDelete(item.id)}
                          title="Delete Record (Admin only)"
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

      {/* 2. Mobile Cards View (visible on sm < 768px) */}
      <div className="mobile-cards-list mobile-only-cards">
        {records.map((item) => {
          const date = item.transaction_date || item.date || "";
          const type = item.type || "IN";
          const isIn = type === "IN" || type === "Job-work IN";
          const party = item.party || "—";
          const material = item.material || "—";
          const colour = item.colour || "—";
          const qty = Number(item.quantity_kg ?? item.quantityKg ?? 0);
          const bags = Number(item.bag_count ?? item.bagCount ?? 0);
          const challan = item.challan_no || item.challanNo || "";
          const vehicle = item.vehicle_no || item.vehicleNo || "";
          const remarks = item.remarks || "";

          return (
            <div key={item.id} className="material-mobile-card">
              {/* Top Bar: Type + Date */}
              <div className="card-top-bar">
                <span
                  className={`type-badge ${
                    isIn ? "type-in" : "type-out"
                  }`}
                >
                  {isIn ? (
                    <ArrowDownLeft size={13} />
                  ) : (
                    <ArrowUpRight size={13} />
                  )}
                  {type}
                </span>
                <span className="date-sub">
                  <Calendar size={12} /> {date}
                </span>
              </div>

              {/* Party Title */}
              <h4 className="card-party-title">{party}</h4>

              {/* Tags Row */}
              <div className="card-tags-row">
                <span className="material-tag">{material}</span>
                <span className="colour-tag">{colour}</span>
              </div>

              {/* Quantity & Bags Metrics Box */}
              <div className="card-metrics-grid">
                <div
                  className={`metric-box ${
                    isIn ? "highlight" : "highlight-danger"
                  }`}
                >
                  <span className="metric-lbl">
                    {isIn ? "Inflow Quantity" : "Dispatched Quantity"}
                  </span>
                  <strong
                    className={`metric-val ${
                      isIn ? "text-success" : "text-danger"
                    }`}
                  >
                    {isIn ? "+" : "-"}
                    {qty.toLocaleString()} Kg
                  </strong>
                </div>

                <div className="metric-box">
                  <span className="metric-lbl">Bag Count</span>
                  <strong className="metric-val">
                    {bags > 0 ? `${bags} bags` : "Bulk / Loose"}
                  </strong>
                </div>
              </div>

              {/* Logistics Details */}
              {(challan || vehicle) && (
                <div className="logistics-pills-row">
                  {challan && (
                    <span className="challan-pill">
                      <FileText size={11} /> {challan}
                    </span>
                  )}
                  {vehicle && (
                    <span className="vehicle-pill">
                      <Truck size={11} /> {vehicle}
                    </span>
                  )}
                </div>
              )}

              {remarks && (
                <p className="card-remarks-line">
                  <strong>Notes:</strong> {remarks}
                </p>
              )}

              {/* Action Buttons */}
              <div className="card-actions-row">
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

