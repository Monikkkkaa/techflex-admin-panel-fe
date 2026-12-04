import React from "react";
import {
  Factory,
  Boxes,
  ArrowDownLeft,
  ArrowUpRight,
  Receipt,
  Scale,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";

export function DashboardKPIs({
  productionList = [],
  materialInOutList = [],
  stockList = [],
  jobWorkOrders = [],
  invoices = [],
}) {
  // 1. Production KPIs
  const totalProductionKg = productionList.reduce(
    (sum, p) => sum + (Number(p.netProduction) || Number(p.grossWeight) || 0),
    0
  );
  const totalProductionBags = productionList.reduce(
    (sum, p) => sum + (Number(p.bagCount) || 0),
    0
  );
  const totalWastageKg = productionList.reduce(
    (sum, p) => sum + (Number(p.wastage) || 0),
    0
  );
  const avgWastagePct =
    totalProductionKg + totalWastageKg > 0
      ? ((totalWastageKg / (totalProductionKg + totalWastageKg)) * 100).toFixed(1)
      : "0.0";

  // 2. Material Movements KPIs
  const totalInKg = materialInOutList
    .filter((m) => m.type === "IN" || m.type === "Job-work IN")
    .reduce((sum, m) => sum + (Number(m.quantityKg) || 0), 0);

  const totalOutKg = materialInOutList
    .filter((m) => m.type === "OUT" || m.type === "Job-work OUT")
    .reduce((sum, m) => sum + (Number(m.quantityKg) || 0), 0);

  // 3. Ready Stock KPIs
  const totalReadyStockKg = stockList.reduce(
    (sum, s) => sum + Math.max(0, Number(s.currentStockKg) || 0),
    0
  );
  const totalReadyStockBags = stockList.reduce(
    (sum, s) => sum + Math.max(0, Number(s.currentBags) || 0),
    0
  );
  const outOfStockCount = stockList.filter(
    (s) => (Number(s.currentStockKg) || 0) <= 0
  ).length;

  // 4. Job Work KPIs
  const activeJobWorkCount = jobWorkOrders.filter(
    (j) => j.status === "IN_PROCESS"
  ).length;

  // 5. Invoicing KPIs
  const totalInvoicedAmount = invoices.reduce(
    (sum, inv) => sum + (Number(inv.totalAmount) || 0),
    0
  );
  const unpaidInvoicesAmount = invoices
    .filter((inv) => (inv.paymentStatus || "").toUpperCase() === "UNPAID")
    .reduce((sum, inv) => sum + (Number(inv.totalAmount) || 0), 0);

  return (
    <div className="dashboard-kpi-grid">
      {/* 1. Total Net Production */}
      <div className="kpi-card accent-blue">
        <div className="kpi-icon-wrap">
          <Factory size={22} />
        </div>
        <div className="kpi-details">
          <span className="kpi-label">TOTAL FINISHED PRODUCTION</span>
          <h3 className="kpi-value">
            {totalProductionKg.toLocaleString("en-IN")}{" "}
            <span className="kpi-unit">Kg</span>
          </h3>
          <div className="kpi-subtext">
            <span>{totalProductionBags.toLocaleString("en-IN")} bags</span>
            <span className="kpi-divider">•</span>
            <span className="kpi-highlight">{avgWastagePct}% loss</span>
          </div>
        </div>
      </div>

      {/* 2. Ready Stock Available */}
      <div className="kpi-card accent-green">
        <div className="kpi-icon-wrap">
          <Boxes size={22} />
        </div>
        <div className="kpi-details">
          <span className="kpi-label">READY GODOWN STOCK</span>
          <h3 className="kpi-value">
            {totalReadyStockKg.toLocaleString("en-IN")}{" "}
            <span className="kpi-unit">Kg</span>
          </h3>
          <div className="kpi-subtext">
            <span>~{totalReadyStockBags.toLocaleString("en-IN")} bags</span>
            {outOfStockCount > 0 ? (
              <>
                <span className="kpi-divider">•</span>
                <span className="kpi-warning-tag">
                  <AlertTriangle size={11} /> {outOfStockCount} zero stock
                </span>
              </>
            ) : (
              <>
                <span className="kpi-divider">•</span>
                <span className="kpi-healthy-tag">Stock Healthy</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 3. Raw Material Received (IN) */}
      <div className="kpi-card accent-amber">
        <div className="kpi-icon-wrap">
          <ArrowDownLeft size={22} />
        </div>
        <div className="kpi-details">
          <span className="kpi-label">MATERIAL INWARD (RAW)</span>
          <h3 className="kpi-value">
            {totalInKg.toLocaleString("en-IN")}{" "}
            <span className="kpi-unit">Kg</span>
          </h3>
          <div className="kpi-subtext">
            <span>Raw Inward & Job-work IN</span>
          </div>
        </div>
      </div>

      {/* 4. Material Dispatched (OUT) */}
      <div className="kpi-card accent-purple">
        <div className="kpi-icon-wrap">
          <ArrowUpRight size={22} />
        </div>
        <div className="kpi-details">
          <span className="kpi-label">MATERIAL DISPATCHED (OUT)</span>
          <h3 className="kpi-value">
            {totalOutKg.toLocaleString("en-IN")}{" "}
            <span className="kpi-unit">Kg</span>
          </h3>
          <div className="kpi-subtext">
            <span>Client Outward & Toll Return</span>
          </div>
        </div>
      </div>

      {/* 5. Invoicing & Billing (if invoices present) */}
      {totalInvoicedAmount > 0 && (
        <div className="kpi-card accent-indigo">
          <div className="kpi-icon-wrap">
            <Receipt size={22} />
          </div>
          <div className="kpi-details">
            <span className="kpi-label">TOTAL INVOICED (18% GST)</span>
            <h3 className="kpi-value">
              ₹{totalInvoicedAmount.toLocaleString("en-IN")}
            </h3>
            <div className="kpi-subtext">
              {unpaidInvoicesAmount > 0 ? (
                <span className="text-amber-600">
                  ₹{unpaidInvoicesAmount.toLocaleString("en-IN")} Pending
                </span>
              ) : (
                <span className="text-emerald-600">All Invoices Cleared</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DashboardKPIs;

