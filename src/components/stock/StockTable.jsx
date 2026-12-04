import React from "react";
import {
  Boxes,
  CheckCircle2,
  AlertTriangle,
  Scale,
  Building2,
  Calendar,
} from "lucide-react";

export function StockTable({ stockList = [] }) {
  if (stockList.length === 0) {
    return (
      <div className="empty-state stock-empty-state">
        <div className="empty-icon-circle">
          <Boxes size={36} />
        </div>
        <h3>No Stock Records Found</h3>
        <p>No inventory balances match your search query or filter criteria.</p>
      </div>
    );
  }

  return (
    <div className="stock-table-container">
      {/* 1. Desktop & Tablet View (hidden on sm < 768px) */}
      <div className="table-wrap desktop-only-table">
        <table>
          <thead>
            <tr>
              <th>Material Category</th>
              <th>Colour Shade</th>
              <th>Party / Client Category</th>
              <th>Material IN</th>
              <th>Factory Produced</th>
              <th>Dispatched OUT</th>
              <th>Closing Balance</th>
              <th>Stock Status</th>
            </tr>
          </thead>
          <tbody>
            {stockList.map((item, idx) => {
              const material = item.material || "—";
              const colour = item.colour || "—";
              const party = item.party || "—";
              const totalIn = Number(
                item.totalInKg ?? item.total_in_kg ?? 0
              );
              const totalProd = Number(
                item.totalProducedKg ?? item.total_produced_kg ?? 0
              );
              const totalOut = Number(
                item.totalOutKg ?? item.total_out_kg ?? 0
              );
              const closing = Number(
                item.currentStockKg ?? item.current_stock_kg ?? 0
              );
              const bags = Number(
                item.currentBags ?? item.current_bags ?? 0
              );

              let statusBadge = (
                <span className="stock-badge in-stock">
                  <CheckCircle2 size={13} />
                  In Stock
                </span>
              );
              if (closing <= 0) {
                statusBadge = (
                  <span className="stock-badge out-stock">
                    <AlertTriangle size={13} />
                    Out of Stock
                  </span>
                );
              } else if (closing <= 500) {
                statusBadge = (
                  <span className="stock-badge low-stock">
                    <AlertTriangle size={13} />
                    Low Stock
                  </span>
                );
              }

              return (
                <tr key={item.key || idx} className="stock-row">
                  {/* Material */}
                  <td className="nowrap-cell">
                    <strong className="mat-name-cell">{material}</strong>
                  </td>

                  {/* Colour */}
                  <td className="nowrap-cell">
                    <span className="colour-tag">{colour}</span>
                  </td>

                  {/* Party */}
                  <td>
                    <strong className="party-name-cell">{party}</strong>
                  </td>

                  {/* Material IN */}
                  <td className="nowrap-cell">
                    <span className="stock-stat-in">
                      {totalIn.toLocaleString()} Kg
                    </span>
                  </td>

                  {/* Produced */}
                  <td className="nowrap-cell">
                    <span className="stock-stat-prod">
                      {totalProd.toLocaleString()} Kg
                    </span>
                  </td>

                  {/* Dispatched */}
                  <td className="nowrap-cell">
                    <span className="stock-stat-out">
                      {totalOut.toLocaleString()} Kg
                    </span>
                  </td>

                  {/* Closing Balance */}
                  <td className="nowrap-cell">
                    <div className="cell-primary">
                      <strong className="stock-balance-val">
                        {closing.toLocaleString()} Kg
                      </strong>
                      {bags > 0 && (
                        <span className="cell-sub">~{bags} ready bags</span>
                      )}
                    </div>
                  </td>

                  {/* Status Badge */}
                  <td className="nowrap-cell">{statusBadge}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 2. Mobile Responsive Card View (visible on sm < 768px) */}
      <div className="mobile-cards-list mobile-only-cards">
        {stockList.map((item, idx) => {
          const material = item.material || "—";
          const colour = item.colour || "—";
          const party = item.party || "—";
          const totalIn = Number(
            item.totalInKg ?? item.total_in_kg ?? 0
          );
          const totalProd = Number(
            item.totalProducedKg ?? item.total_produced_kg ?? 0
          );
          const totalOut = Number(
            item.totalOutKg ?? item.total_out_kg ?? 0
          );
          const closing = Number(
            item.currentStockKg ?? item.current_stock_kg ?? 0
          );
          const bags = Number(
            item.currentBags ?? item.current_bags ?? 0
          );

          let statusBadge = (
            <span className="stock-badge in-stock">
              <CheckCircle2 size={13} /> In Stock
            </span>
          );
          if (closing <= 0) {
            statusBadge = (
              <span className="stock-badge out-stock">
                <AlertTriangle size={13} /> Out of Stock
              </span>
            );
          } else if (closing <= 500) {
            statusBadge = (
              <span className="stock-badge low-stock">
                <AlertTriangle size={13} /> Low Stock
              </span>
            );
          }

          return (
            <div key={item.key || idx} className="stock-mobile-card">
              {/* Top Bar: Material & Status Badge */}
              <div className="card-top-bar">
                <strong className="mat-name-cell" style={{ fontSize: 15 }}>
                  {material}
                </strong>
                {statusBadge}
              </div>

              {/* Tags Row */}
              <div className="card-tags-row">
                <span className="colour-tag">{colour}</span>
                <span className="party-name-sub">
                  <Building2 size={12} /> {party}
                </span>
              </div>

              {/* Metrics Grid */}
              <div className="card-metrics-grid">
                <div className="metric-box">
                  <span className="metric-lbl">Total Inflow</span>
                  <strong className="metric-val text-success">
                    {(totalIn + totalProd).toLocaleString()} Kg
                  </strong>
                </div>

                <div className="metric-box">
                  <span className="metric-lbl">Dispatched</span>
                  <strong className="metric-val text-danger">
                    {totalOut.toLocaleString()} Kg
                  </strong>
                </div>

                <div className="metric-box highlight">
                  <span className="metric-lbl">Closing Ready Stock</span>
                  <strong className="metric-val text-primary">
                    {closing.toLocaleString()} Kg
                  </strong>
                </div>

                <div className="metric-box">
                  <span className="metric-lbl">Ready Bags</span>
                  <strong className="metric-val">
                    {bags > 0 ? `~${bags} bags` : "0 bags"}
                  </strong>
                </div>
              </div>

              {item.lastUpdated && (
                <div className="card-last-updated">
                  <Calendar size={11} /> Last Movement: {item.lastUpdated}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

