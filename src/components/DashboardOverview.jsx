import React from "react";
import { DashboardHero } from "./dashboard/DashboardHero";
import { DashboardKPIs } from "./dashboard/DashboardKPIs";
import { RecentProductionWidget } from "./dashboard/RecentProductionWidget";
import { ReadyStockWidget } from "./dashboard/ReadyStockWidget";
import { RecentMovementsWidget } from "./dashboard/RecentMovementsWidget";
import { JobWorkPipelineWidget } from "./dashboard/JobWorkPipelineWidget";
import { QuickNavShortcuts } from "./dashboard/QuickNavShortcuts";

export function DashboardOverview({
  productionList = [],
  materialInOutList = [],
  stockList = [],
  jobWorkOrders = [],
  invoices = [],
  user = null,
  onNavigate,
  onOpenNewProduction,
  onOpenNewMaterial,
}) {
  return (
    <div className="dashboard-content">
      {/* 1. Hero Operations Banner */}
      <DashboardHero
        user={user}
        onOpenNewProduction={onOpenNewProduction}
        onOpenNewMaterial={onOpenNewMaterial}
        onNavigate={onNavigate}
      />

      {/* 2. Executive Live KPIs Grid */}
      <DashboardKPIs
        productionList={productionList}
        materialInOutList={materialInOutList}
        stockList={stockList}
        jobWorkOrders={jobWorkOrders}
        invoices={invoices}
      />

      {/* 3. Two-Column Operational Row */}
      <div className="two-col-grid dashboard-two-col">
        {/* Left: Recent Daily Production Runs */}
        <RecentProductionWidget
          productionList={productionList}
          onNavigate={onNavigate}
        />

        {/* Right: Ready Godown Stock Inventory */}
        <ReadyStockWidget
          stockList={stockList}
          onNavigate={onNavigate}
        />
      </div>

      {/* 4. Full Width: Material IN / OUT Logistics Log */}
      <RecentMovementsWidget
        materialInOutList={materialInOutList}
        onNavigate={onNavigate}
      />

      {/* 5. Full Width: Job-Work Reconciliation Pipeline */}
      {jobWorkOrders && jobWorkOrders.length > 0 && (
        <JobWorkPipelineWidget
          jobWorkOrders={jobWorkOrders}
          onNavigate={onNavigate}
        />
      )}

      {/* 6. Quick Floor Navigation Shortcuts */}
      <QuickNavShortcuts
        onNavigate={onNavigate}
        isAdmin={user?.role === "admin"}
      />
    </div>
  );
}

export default DashboardOverview;
