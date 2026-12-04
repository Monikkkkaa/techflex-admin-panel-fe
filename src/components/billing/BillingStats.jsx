import React from "react";
import {
  Receipt,
  Percent,
  CheckCircle2,
  AlertCircle,
  CreditCard,
} from "lucide-react";

export function BillingStats({
  totals = {
    totalBilled: 0,
    totalTaxable: 0,
    totalGst: 0,
    totalPaid: 0,
    totalOutstanding: 0,
  },
}) {
  const formatInr = (val) =>
    Number(val || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <div className="stats-grid mini-stats billing-stats-grid">
      {/* 1. Total Invoiced */}
      <div className="stat-card compact">
        <div className="stat-card-top">
          <span className="compact-label">Total Invoiced</span>
          <div className="stat-icon-wrap blue">
            <Receipt size={18} />
          </div>
        </div>
        <h4 className="compact-val text-primary">₹{formatInr(totals.totalBilled)}</h4>
        <span className="sub-unit">Gross sales with GST 18%</span>
      </div>

      {/* 2. GST 18% Tax */}
      <div className="stat-card compact">
        <div className="stat-card-top">
          <span className="compact-label">GST 18% Output Tax</span>
          <div className="stat-icon-wrap indigo">
            <Percent size={18} />
          </div>
        </div>
        <h4 className="compact-val text-success">₹{formatInr(totals.totalGst)}</h4>
        <span className="sub-unit">CGST + SGST or IGST</span>
      </div>

      {/* 3. Total Collected */}
      <div className="stat-card compact highlight-success">
        <div className="stat-card-top">
          <span className="compact-label">Collected / Paid</span>
          <div className="stat-icon-wrap green">
            <CheckCircle2 size={18} />
          </div>
        </div>
        <h4 className="compact-val text-success">₹{formatInr(totals.totalPaid)}</h4>
        <span className="sub-unit">Realized in bank accounts</span>
      </div>

      {/* 4. Outstanding Receivables */}
      <div className="stat-card compact">
        <div className="stat-card-top">
          <span className="compact-label">Outstanding Receivables</span>
          <div className="stat-icon-wrap amber">
            <CreditCard size={18} />
          </div>
        </div>
        <h4 className="compact-val text-danger">
          ₹{formatInr(totals.totalOutstanding)}
        </h4>
        <span className="sub-unit">Pending payment from clients</span>
      </div>
    </div>
  );
}

