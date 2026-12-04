import React from "react";
import { Boxes, Scale, AlertTriangle, CheckCircle2 } from "lucide-react";

export function ProductionStats({ summary, totalRecords }) {
  const avgBagWeight =
    summary.bags > 0 ? (summary.grossWeight / summary.bags).toFixed(1) : "0";
  const wastagePercent =
    summary.grossWeight > 0
      ? ((summary.wastage / summary.grossWeight) * 100).toFixed(1)
      : "0";

  return (
    <div className="stats-grid mini-stats production-stats-grid">
      {/* 1. Total Bags */}
      <div className="stat-card compact">
        <div className="stat-card-top">
          <span className="compact-label">Total Bags</span>
          <div className="stat-icon-wrap blue">
            <Boxes size={18} />
          </div>
        </div>
        <h4 className="compact-val">{summary.bags.toLocaleString()}</h4>
        <span className="sub-unit">
          across {totalRecords} {totalRecords === 1 ? "entry" : "entries"}
        </span>
      </div>

      {/* 2. Calculated Gross Weight */}
      <div className="stat-card compact">
        <div className="stat-card-top">
          <span className="compact-label">Calculated Gross</span>
          <div className="stat-icon-wrap indigo">
            <Scale size={18} />
          </div>
        </div>
        <h4 className="compact-val">
          {summary.grossWeight.toLocaleString()}{" "}
          <span className="stat-unit">Kg</span>
        </h4>
        <span className="sub-unit">
          Avg {avgBagWeight} Kg/bag output
        </span>
      </div>

      {/* 3. Screen Lumps */}
      <div className="stat-card compact">
        <div className="stat-card-top">
          <span className="compact-label">Screen Lumps</span>
          <div className="stat-icon-wrap amber">
            <AlertTriangle size={18} />
          </div>
        </div>
        <h4 className="compact-val">
          {summary.lumps.toLocaleString()}{" "}
          <span className="stat-unit">Kg</span>
        </h4>
        <span className="sub-unit">reclaimable screen scrap</span>
      </div>

      {/* 4. Net Finished Output */}
      <div className="stat-card compact highlight-success">
        <div className="stat-card-top">
          <span className="compact-label">Net Finished Output</span>
          <div className="stat-icon-wrap green">
            <CheckCircle2 size={18} />
          </div>
        </div>
        <h4 className="compact-val text-success">
          {summary.netWeight.toLocaleString()}{" "}
          <span className="stat-unit">Kg</span>
        </h4>
        <span className="sub-unit text-muted">
          Wastage: {wastagePercent}% ({summary.wastage.toLocaleString()} Kg)
        </span>
      </div>
    </div>
  );
}

