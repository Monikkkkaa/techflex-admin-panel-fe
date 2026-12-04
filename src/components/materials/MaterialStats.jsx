import React from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Scale,
  FileText,
  Layers,
  Truck,
  CheckCircle2,
  Clock,
} from "lucide-react";

export function MaterialStats({
  subTab = "transactions",
  totals = { inKg: 0, inBags: 0, outKg: 0, outBags: 0, netMovementKg: 0 },
  jwTotals = { totalRawIn: 0, totalDispatched: 0, totalBalance: 0, activeOrders: 0 },
  totalRecords = 0,
}) {
  if (subTab === "transactions") {
    return (
      <div className="stats-grid mini-stats material-stats-grid">
        {/* Total IN */}
        <div className="stat-card compact highlight-success">
          <div className="stat-card-top">
            <span className="compact-label">Total Material IN</span>
            <div className="stat-icon-wrap green">
              <ArrowDownLeft size={18} />
            </div>
          </div>
          <h4 className="compact-val text-success">
            {totals.inKg.toLocaleString()} <span className="stat-unit">Kg</span>
          </h4>
          <span className="sub-unit">
            {totals.inBags.toLocaleString()} bags received
          </span>
        </div>

        {/* Total OUT */}
        <div className="stat-card compact">
          <div className="stat-card-top">
            <span className="compact-label">Total Material OUT</span>
            <div className="stat-icon-wrap amber">
              <ArrowUpRight size={18} />
            </div>
          </div>
          <h4 className="compact-val text-danger">
            {totals.outKg.toLocaleString()} <span className="stat-unit">Kg</span>
          </h4>
          <span className="sub-unit">
            {totals.outBags.toLocaleString()} bags dispatched
          </span>
        </div>

        {/* Net Movement Balance */}
        <div className="stat-card compact">
          <div className="stat-card-top">
            <span className="compact-label">Net Movement Balance</span>
            <div className="stat-icon-wrap indigo">
              <Scale size={18} />
            </div>
          </div>
          <h4 className="compact-val">
            {totals.netMovementKg.toLocaleString()}{" "}
            <span className="stat-unit">Kg</span>
          </h4>
          <span className="sub-unit">
            {totals.netMovementKg >= 0
              ? "Net inventory inflow"
              : "Net inventory outflow"}
          </span>
        </div>

        {/* Total Transactions */}
        <div className="stat-card compact">
          <div className="stat-card-top">
            <span className="compact-label">Total Logged</span>
            <div className="stat-icon-wrap blue">
              <FileText size={18} />
            </div>
          </div>
          <h4 className="compact-val">{totalRecords.toLocaleString()}</h4>
          <span className="sub-unit">
            active movement {totalRecords === 1 ? "slip" : "slips"}
          </span>
        </div>
      </div>
    );
  }

  // Job Work Stats
  return (
    <div className="stats-grid mini-stats material-stats-grid">
      {/* Total Raw Inward */}
      <div className="stat-card compact highlight-success">
        <div className="stat-card-top">
          <span className="compact-label">Total Raw Inward</span>
          <div className="stat-icon-wrap green">
            <ArrowDownLeft size={18} />
          </div>
        </div>
        <h4 className="compact-val text-success">
          {jwTotals.totalRawIn.toLocaleString()}{" "}
          <span className="stat-unit">Kg</span>
        </h4>
        <span className="sub-unit">received for job-work</span>
      </div>

      {/* Processed & Dispatched */}
      <div className="stat-card compact">
        <div className="stat-card-top">
          <span className="compact-label">Processed & Dispatched</span>
          <div className="stat-icon-wrap blue">
            <Truck size={18} />
          </div>
        </div>
        <h4 className="compact-val text-primary">
          {jwTotals.totalDispatched.toLocaleString()}{" "}
          <span className="stat-unit">Kg</span>
        </h4>
        <span className="sub-unit">finished output delivered</span>
      </div>

      {/* Pending Balance Due */}
      <div className="stat-card compact">
        <div className="stat-card-top">
          <span className="compact-label">Pending Delivery Balance</span>
          <div className="stat-icon-wrap amber">
            <Clock size={18} />
          </div>
        </div>
        <h4 className="compact-val text-warning">
          {jwTotals.totalBalance.toLocaleString()}{" "}
          <span className="stat-unit">Kg</span>
        </h4>
        <span className="sub-unit">target delivery remaining</span>
      </div>

      {/* Active Orders */}
      <div className="stat-card compact">
        <div className="stat-card-top">
          <span className="compact-label">Active Orders</span>
          <div className="stat-icon-wrap indigo">
            <Layers size={18} />
          </div>
        </div>
        <h4 className="compact-val">{jwTotals.activeOrders}</h4>
        <span className="sub-unit">batches in progress</span>
      </div>
    </div>
  );
}

