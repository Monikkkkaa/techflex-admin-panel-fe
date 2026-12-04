import React from "react";
import { Boxes, ArrowRight, AlertTriangle, CheckCircle2 } from "lucide-react";

export function ReadyStockWidget({ stockList = [], onNavigate }) {
  const topStockItems = stockList.slice(0, 6);

  const getStockStatus = (kg) => {
    const qty = Number(kg) || 0;
    if (qty <= 0) return { label: "Out of Stock", class: "status-out" };
    if (qty < 500) return { label: "Low Stock", class: "status-low" };
    return { label: "In Stock", class: "status-good" };
  };

  return (
    <div className="content-card dashboard-widget">
      <div className="section-header">
        <div>
          <h3>Ready Stock Status</h3>
          <p>Warehouse balances by material & colour</p>
        </div>
        <button
          type="button"
          className="link-action-btn"
          onClick={() => onNavigate("stock-balance")}
        >
          <span>Full Inventory →</span>
        </button>
      </div>

      {topStockItems.length === 0 ? (
        <div className="empty-state mini">
          <Boxes size={32} className="empty-icon" />
          <p>No stock balances available.</p>
        </div>
      ) : (
        <div className="stock-quick-list">
          {topStockItems.map((item, idx) => {
            const stockKg = Math.max(0, Number(item.currentStockKg) || 0);
            const stockBags = Math.max(0, Number(item.currentBags) || 0);
            const status = getStockStatus(item.currentStockKg);

            return (
              <div key={idx} className="stock-quick-item">
                <div className="stock-item-info">
                  <div className="stock-title-row">
                    <strong>{item.material}</strong>
                    <span className={`stock-status-dot ${status.class}`} title={status.label} />
                  </div>
                  <span className="stock-item-sub">
                    {item.colour} • {item.party}
                  </span>
                </div>

                <div className="stock-item-numbers">
                  <span className="stock-kg-val">
                    {stockKg.toLocaleString("en-IN")} Kg
                  </span>
                  <span className="stock-bags-val">~{stockBags} bags</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ReadyStockWidget;

