import React from "react";
import { Factory, Calendar, ArrowRight, User } from "lucide-react";

export function RecentProductionWidget({ productionList = [], onNavigate }) {
  const recentItems = productionList.slice(0, 5);

  return (
    <div className="content-card dashboard-widget">
      <div className="section-header">
        <div>
          <h3>Recent Daily Production</h3>
          <p>Latest extrusion & compounding runs</p>
        </div>
        <button
          type="button"
          className="link-action-btn"
          onClick={() => onNavigate("production")}
        >
          <span>View All ({productionList.length})</span>
          <ArrowRight size={14} />
        </button>
      </div>

      {recentItems.length === 0 ? (
        <div className="empty-state mini">
          <Factory size={32} className="empty-icon" />
          <p>No production entries recorded yet.</p>
        </div>
      ) : (
        <div className="widget-table-container">
          {/* Desktop Table View (>= 768px) */}
          <div className="table-wrap desktop-only-table">
            <table className="compact-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Party</th>
                  <th>Material / Colour</th>
                  <th>Bags</th>
                  <th style={{ textAlign: "right" }}>Net Output</th>
                </tr>
              </thead>
              <tbody>
                {recentItems.map((item) => {
                  const netWeight =
                    Number(item.netProduction) ||
                    Number(item.grossWeight) - Number(item.wastage || 0) ||
                    0;

                  return (
                    <tr key={item.id}>
                      <td className="nowrap-cell">
                        <div className="date-badge">
                          <Calendar size={12} />
                          <span>{item.date}</span>
                        </div>
                      </td>
                      <td>
                        <strong className="party-name-cell">{item.party}</strong>
                      </td>
                      <td>
                        <div className="material-pill-cell">
                          <span className="material-tag">{item.material}</span>
                          <span className="colour-tag">{item.colour}</span>
                        </div>
                      </td>
                      <td className="nowrap-cell">
                        <span className="bag-badge">
                          {item.bagCount} bags ({item.kgPerBag || 25}kg)
                        </span>
                      </td>
                      <td className="nowrap-cell" style={{ textAlign: "right" }}>
                        <strong className="weight-highlight">
                          {netWeight.toLocaleString("en-IN")} Kg
                        </strong>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View (< 768px) */}
          <div className="mobile-only-cards widget-mobile-cards">
            {recentItems.map((item) => {
              const netWeight =
                Number(item.netProduction) ||
                Number(item.grossWeight) - Number(item.wastage || 0) ||
                0;

              return (
                <div key={item.id} className="widget-mobile-card">
                  <div className="widget-card-header">
                    <span className="widget-date-pill">
                      <Calendar size={12} />
                      <span>{item.date}</span>
                    </span>
                    <strong className="weight-highlight">
                      {netWeight.toLocaleString("en-IN")} Kg
                    </strong>
                  </div>

                  <div className="widget-card-party">
                    <strong>{item.party}</strong>
                  </div>

                  <div className="material-pill-cell">
                    <span className="material-tag">{item.material}</span>
                    <span className="colour-tag">{item.colour}</span>
                  </div>

                  <div className="widget-card-footer">
                    <span className="bag-badge">
                      {item.bagCount} bags ({item.kgPerBag || 25}kg)
                    </span>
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

export default RecentProductionWidget;

