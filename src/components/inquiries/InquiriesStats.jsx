import React from "react";
import {
  Mail,
  Clock3,
  MessageSquare,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";

export function InquiriesStats({
  stats = { total: 0, new: 0, contacted: 0, closed: 0 },
}) {
  const conversionRate =
    stats.total > 0
      ? ((stats.closed / stats.total) * 100).toFixed(0)
      : "0";

  return (
    <div className="stats-grid mini-stats inquiries-stats-grid">
      {/* 1. Total Leads */}
      <div className="stat-card compact">
        <div className="stat-card-top">
          <span className="compact-label">Total Inquiries</span>
          <div className="stat-icon-wrap blue">
            <Mail size={18} />
          </div>
        </div>
        <h4 className="compact-val">{stats.total}</h4>
        <span className="sub-unit">
          {conversionRate}% lead conversion rate
        </span>
      </div>

      {/* 2. New Leads */}
      <div className="stat-card compact">
        <div className="stat-card-top">
          <span className="compact-label">New Leads</span>
          <div className="stat-icon-wrap amber">
            <Clock3 size={18} />
          </div>
        </div>
        <h4 className="compact-val text-warning">{stats.new}</h4>
        <span className="sub-unit">awaiting callback or sample</span>
      </div>

      {/* 3. Contacted */}
      <div className="stat-card compact">
        <div className="stat-card-top">
          <span className="compact-label">Contacted</span>
          <div className="stat-icon-wrap indigo">
            <MessageSquare size={18} />
          </div>
        </div>
        <h4 className="compact-val text-primary">{stats.contacted}</h4>
        <span className="sub-unit">in active price negotiation</span>
      </div>

      {/* 4. Closed / Won */}
      <div className="stat-card compact highlight-success">
        <div className="stat-card-top">
          <span className="compact-label">Closed / Won</span>
          <div className="stat-icon-wrap green">
            <CheckCircle2 size={18} />
          </div>
        </div>
        <h4 className="compact-val text-success">{stats.closed}</h4>
        <span className="sub-unit">converted into regular client</span>
      </div>
    </div>
  );
}

