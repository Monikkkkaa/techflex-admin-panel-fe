import React from "react";
import {
  Boxes,
  ArrowDownLeft,
  ArrowUpRight,
  Scale,
  AlertTriangle,
  CheckCircle2,
  Package,
} from "lucide-react";

export function StockStats({
  totals = {
    totalIn: 0,
    totalOut: 0,
    closing: 0,
    bags: 0,
    inStockCount: 0,
    lowStockCount: 0,
    outStockCount: 0,
  },
  totalLines = 0,
}) {
  return (
    <>
      <div className="stats-grid mini-stats stock-stats-grid">
        {/* Total Inflow & Output */}
        <div className="stat-card compact">
          <div className="stat-card-top">
            <span className="compact-label">Total Inflow & Output</span>
            <div className="stat-icon-wrap green">
              <ArrowDownLeft size={18} />
            </div>
          </div>
          <h4 className="compact-val text-success">
            {totals.totalIn.toLocaleString()} <span className="stat-unit">Kg</span>
          </h4>
          <span className="sub-unit">Raw Material IN + Production</span>
        </div>

        {/* Total Dispatched / OUT */}
        <div className="stat-card compact">
          <div className="stat-card-top">
            <span className="compact-label">Total Dispatched / OUT</span>
            <div className="stat-icon-wrap amber">
              <ArrowUpRight size={18} />
            </div>
          </div>
          <h4 className="compact-val text-danger">
            {totals.totalOut.toLocaleString()}{" "}
            <span className="stat-unit">Kg</span>
          </h4>
          <span className="sub-unit">Dispatched to clients</span>
        </div>

        {/* Closing Ready Stock */}
        <div className="stat-card compact highlight-success">
          <div className="stat-card-top">
            <span className="compact-label">Closing Ready Stock</span>
            <div className="stat-icon-wrap indigo">
              <Scale size={18} />
            </div>
          </div>
          <h4 className="compact-val text-primary">
            {totals.closing.toLocaleString()}{" "}
            <span className="stat-unit">Kg</span>
          </h4>
          <span className="sub-unit">
            In warehouse across {totalLines} {totalLines === 1 ? "line" : "lines"}
          </span>
        </div>

        {/* Estimated Bags */}
        <div className="stat-card compact">
          <div className="stat-card-top">
            <span className="compact-label">Estimated Ready Bags</span>
            <div className="stat-icon-wrap blue">
              <Boxes size={18} />
            </div>
          </div>
          <h4 className="compact-val">{totals.bags.toLocaleString()}</h4>
          <span className="sub-unit">Packed ready bags in godown</span>
        </div>
      </div>

      {/* Stock Health Alert Notice (if low or out of stock items exist) */}
      {(totals.lowStockCount > 0 || totals.outStockCount > 0) && (
        <div className="stock-health-banner">
          <AlertTriangle size={16} />
          <div className="health-banner-text">
            <span>Inventory Notice:</span>{" "}
            {totals.lowStockCount > 0 && (
              <span className="health-tag warning">
                {totals.lowStockCount} items below 500 Kg threshold
              </span>
            )}
            {totals.outStockCount > 0 && (
              <span className="health-tag danger">
                {totals.outStockCount} items out of stock (0 Kg)
              </span>
            )}
          </div>
        </div>
      )}
    </>
  );
}

