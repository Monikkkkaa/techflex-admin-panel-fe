import React from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowRight,
  Truck,
  FileText,
} from "lucide-react";

export function RecentMovementsWidget({ materialInOutList = [], onNavigate }) {
  const recentMovements = materialInOutList.slice(0, 6);

  return (
    <div className="content-card dashboard-widget full-width-widget">
      <div className="section-header">
        <div>
          <h3>Recent Material Movements (IN / OUT)</h3>
          <p>Raw material arrivals, job-work tolling, and finished goods dispatches</p>
        </div>
        <button
          type="button"
          className="link-action-btn"
          onClick={() => onNavigate("material-in-out")}
        >
          <span>View All Log ({materialInOutList.length})</span>
          <ArrowRight size={14} />
        </button>
      </div>

      {recentMovements.length === 0 ? (
        <div className="empty-state mini">
          <ArrowDownLeft size={32} className="empty-icon" />
          <p>No material movements recorded yet.</p>
        </div>
      ) : (
        <div className="widget-table-container">
          {/* Desktop Table View (>= 768px) */}
          <div className="table-wrap desktop-only-table">
            <table className="compact-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Party</th>
                  <th>Material / Colour</th>
                  <th>Quantity</th>
                  <th>Challan / Vehicle</th>
                </tr>
              </thead>
              <tbody>
                {recentMovements.map((item) => {
                  const isIn = (item.type || "").toLowerCase().includes("in");

                  return (
                    <tr key={item.id}>
                      <td>{item.date}</td>
                      <td>
                        <span className={`movement-pill ${isIn ? "in" : "out"}`}>
                          {item.type}
                        </span>
                      </td>
                      <td>
                        <strong>{item.party}</strong>
                      </td>
                      <td>
                        <div className="material-pill-cell">
                          <span className="material-tag">{item.material}</span>
                          <span className="colour-tag">{item.colour}</span>
                        </div>
                      </td>
                      <td>
                        <strong>
                          {Number(item.quantityKg).toLocaleString("en-IN")} Kg
                        </strong>
                        {item.bagCount ? (
                          <span className="sub-bags"> ({item.bagCount} bags)</span>
                        ) : null}
                      </td>
                      <td>
                        <div className="vehicle-cell-content">
                          {item.challanNo ? (
                            <span className="challan-tag">
                              <FileText size={11} /> {item.challanNo}
                            </span>
                          ) : null}
                          {item.vehicleNo ? (
                            <span className="vehicle-tag">
                              <Truck size={11} /> {item.vehicleNo}
                            </span>
                          ) : null}
                          {!item.challanNo && !item.vehicleNo && <span>—</span>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View (< 768px) */}
          <div className="mobile-only-cards widget-mobile-cards">
            {recentMovements.map((item) => {
              const isIn = (item.type || "").toLowerCase().includes("in");

              return (
                <div key={item.id} className="widget-mobile-card">
                  <div className="widget-card-header">
                    <span className={`movement-pill ${isIn ? "in" : "out"}`}>
                      {item.type}
                    </span>
                    <span className="widget-date-pill">{item.date}</span>
                  </div>

                  <div className="widget-card-party">
                    <strong>{item.party}</strong>
                  </div>

                  <div className="material-pill-cell">
                    <span className="material-tag">{item.material}</span>
                    <span className="colour-tag">{item.colour}</span>
                  </div>

                  <div className="widget-card-footer">
                    <strong>
                      {Number(item.quantityKg).toLocaleString("en-IN")} Kg
                    </strong>
                    {item.challanNo && (
                      <span className="challan-tag">Challan: {item.challanNo}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default RecentMovementsWidget;

