import React from "react";
import { Scale, ArrowRight, CheckCircle2, Clock } from "lucide-react";

export function JobWorkPipelineWidget({ jobWorkOrders = [], onNavigate }) {
  if (!jobWorkOrders || jobWorkOrders.length === 0) return null;

  return (
    <div className="content-card dashboard-widget full-width-widget">
      <div className="section-header">
        <div>
          <h3>Job-Work Tolling Reconciliation Pipeline</h3>
          <p>
            Client material reprocessing with 1.0% agreed process loss tolerance
          </p>
        </div>
        <button
          type="button"
          className="link-action-btn"
          onClick={() => onNavigate("material-in-out")}
        >
          <span>Job-Work Orders ({jobWorkOrders.length})</span>
          <ArrowRight size={14} />
        </button>
      </div>

      <div className="jw-pipeline-grid">
        {jobWorkOrders.map((order) => {
          const rawIn = Number(order.rawInwardKg || order.raw_inward_kg) || 0;
          const processedOut =
            Number(order.processedOutwardKg || order.processed_outward_kg) || 0;
          const agreedLoss =
            Number(order.agreedLossPct || order.agreed_loss_pct) || 1.0;
          const targetReturn = rawIn * (1 - agreedLoss / 100);
          const progressPct =
            targetReturn > 0
              ? Math.min(100, Math.round((processedOut / targetReturn) * 100))
              : 0;
          const isCompleted = order.status === "COMPLETED";

          return (
            <div key={order.id} className="jw-pipeline-card">
              <div className="jw-card-top">
                <div>
                  <span className="jw-order-no">
                    {order.orderNo || order.order_no}
                  </span>
                  <h4 className="jw-party-title">{order.party}</h4>
                  <span className="jw-mat-sub">
                    {order.material} • {order.colour}
                  </span>
                </div>
                <span
                  className={`jw-status-badge ${
                    isCompleted ? "completed" : "in-process"
                  }`}
                >
                  {isCompleted ? "COMPLETED" : "IN PROCESS"}
                </span>
              </div>

              {/* Progress bar */}
              <div className="jw-progress-block">
                <div className="jw-progress-labels">
                  <span>Reconciliation Progress</span>
                  <strong>{progressPct}%</strong>
                </div>
                <div className="jw-progress-track">
                  <div
                    className="jw-progress-fill"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <div className="jw-metrics-row">
                <div className="jw-metric">
                  <span>Raw Inward</span>
                  <strong>{rawIn.toLocaleString("en-IN")} Kg</strong>
                </div>
                <div className="jw-metric">
                  <span>Dispatched Out</span>
                  <strong className="text-emerald-600">
                    {processedOut.toLocaleString("en-IN")} Kg
                  </strong>
                </div>
                <div className="jw-metric">
                  <span>Target Return</span>
                  <strong>{Math.round(targetReturn).toLocaleString("en-IN")} Kg</strong>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default JobWorkPipelineWidget;

