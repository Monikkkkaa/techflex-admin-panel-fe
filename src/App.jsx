import React, { useState, useEffect, useMemo, useCallback } from "react";
import { AlertTriangle, AlertCircle, CheckCircle2, RefreshCw } from "lucide-react";
import { Sidebar } from "./components/Sidebar";
import { Navbar } from "./components/Navbar";
import { BottomNav } from "./components/BottomNav";
import { DashboardOverview } from "./components/DashboardOverview";
import { DailyProduction } from "./components/DailyProduction";
import { MaterialInOut } from "./components/MaterialInOut";
import { StockBalance } from "./components/StockBalance";
import { MasterData } from "./components/MasterData";
import { Inquiries } from "./components/Inquiries";
import { Billing } from "./components/Billing";
import { AuditTrail } from "./components/audit/AuditTrail";
import { Auth } from "./components/Auth";

// Direct Backend API Endpoints (Strict DB integration, zero mock/static data)
import { MasterDataApi } from "./api/masterDataApi";
import { ProductionApi } from "./api/productionApi";
import { MaterialMovementsApi } from "./api/materialMovementsApi";
import { InventoryApi } from "./api/inventoryApi";
import { JobWorkApi } from "./api/jobWorkApi";
import { InquiriesApi } from "./api/inquiriesApi";
import { BillingApi } from "./api/billingApi";
import { AuditApi } from "./api/auditApi";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

/**
 * Pure In-Memory Stock Aggregator for Live Production & Material Movements
 * Calculates stock balance grouped by Material, Colour, and Party based strictly on fetched DB records.
 */
function computeAggregatedStock(productionList = [], materialInOutList = []) {
  if ((!productionList || productionList.length === 0) && (!materialInOutList || materialInOutList.length === 0)) {
    return [];
  }

  const stockMap = {};

  const getEntry = (material, colour, party) => {
    const mat = material || "Unspecified Material";
    const col = colour || "Natural / Milky";
    const pty = party || "General / Stock";
    const key = `${mat}:::${col}:::${pty}`;

    if (!stockMap[key]) {
      stockMap[key] = {
        key,
        material: mat,
        colour: col,
        party: pty,
        openingKg: 0,
        totalInKg: 0,
        totalProducedKg: 0,
        totalOutKg: 0,
        currentStockKg: 0,
        currentBags: 0,
        lastUpdated: null,
      };
    }
    return stockMap[key];
  };

  materialInOutList.forEach((item) => {
    const entry = getEntry(item.material, item.colour, item.party);
    const qty = Number(item.quantityKg || item.quantity_kg) || 0;
    const bags = Number(item.bagCount || item.bag_count) || 0;

    if (item.type === "IN" || item.type === "Job-work IN") {
      entry.totalInKg += qty;
      entry.currentStockKg += qty;
      entry.currentBags += bags;
    } else if (item.type === "OUT" || item.type === "Job-work OUT") {
      entry.totalOutKg += qty;
      entry.currentStockKg -= qty;
      entry.currentBags -= bags;
    }
    if (!entry.lastUpdated || (item.date && new Date(item.date) > new Date(entry.lastUpdated))) {
      entry.lastUpdated = item.date;
    }
  });

  productionList.forEach((item) => {
    const entry = getEntry(item.material, item.colour, item.party);
    const net = Number(item.netProduction || item.net_production || item.grossWeight || item.gross_weight) || 0;
    const bags = Number(item.bagCount || item.bag_count) || 0;

    entry.totalProducedKg += net;
    entry.currentStockKg += net;
    entry.currentBags += bags;

    if (!entry.lastUpdated || (item.date && new Date(item.date) > new Date(entry.lastUpdated))) {
      entry.lastUpdated = item.date;
    }
  });

  return Object.values(stockMap);
}

export function App() {
  // Auth state - Purge any old fake static tokens on load
  const [user, setUser] = useState(() => {
    try {
      const token = localStorage.getItem("techflex_token");
      if (token && token.startsWith("techflex-static-")) {
        localStorage.removeItem("techflex_admin");
        localStorage.removeItem("techflex_token");
        return null;
      }
      const saved = localStorage.getItem("techflex_admin");
      const parsed = saved ? JSON.parse(saved) : null;
      if (parsed && parsed.role !== "admin") {
        localStorage.removeItem("techflex_admin");
        localStorage.removeItem("techflex_token");
        return null;
      }
      return parsed;
    } catch (e) {
      return null;
    }
  });

  // Navigation tab
  const [currentTab, setCurrentTab] = useState("dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem("techflex_sidebar_collapsed") === "true";
    } catch {
      return false;
    }
  });

  const handleToggleSidebarCollapse = useCallback(() => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("techflex_sidebar_collapsed", String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  // Backend Connection Health Status (null = checking, true = connected, false = offline)
  const [isBackendOnline, setIsBackendOnline] = useState(null);

  // Master Data State (Strictly empty, populated ONLY from Supabase DB)
  const [parties, setParties] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [colours, setColours] = useState([]);
  const [bagSizes, setBagSizes] = useState([]);
  const [shifts, setShifts] = useState([]);

  // Operations Data State (Strictly empty, populated ONLY from Supabase DB)
  const [productionList, setProductionList] = useState([]);
  const [materialInOutList, setMaterialInOutList] = useState([]);
  const [jobWorkOrders, setJobWorkOrders] = useState([]);

  // Invoices & Billing State (Strictly empty, populated ONLY from Supabase DB)
  const [invoices, setInvoices] = useState([]);

  // Inquiries State (Strictly empty, populated ONLY from Supabase DB)
  const [contacts, setContacts] = useState([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(false);

  // Audit Logs (Strictly empty, populated ONLY from Supabase DB)
  const [auditLogs, setAuditLogs] = useState([]);
  const [isSyncingAudit, setIsSyncingAudit] = useState(false);

  // Stock Balances from Backend DB
  const [dbStockBalances, setDbStockBalances] = useState([]);
  const [isSyncingStock, setIsSyncingStock] = useState(false);

  // Syncing Indicators
  const [isSyncingMasterData, setIsSyncingMasterData] = useState(false);
  const [isSyncingProduction, setIsSyncingProduction] = useState(false);
  const [isSyncingMaterial, setIsSyncingMaterial] = useState(false);
  const [isSyncingInvoices, setIsSyncingInvoices] = useState(false);

  // System Notification Toast
  const [notice, setNotice] = useState("");

  // Modal Open states for quick-action launches from Dashboard
  const [isProductionModalOpen, setIsProductionModalOpen] = useState(false);
  const [isMaterialModalOpen, setIsMaterialModalOpen] = useState(false);

  const isAdmin = user?.role === "admin";

  // Dynamic Ready Stock and Stock Balance calculation
  const stockList = useMemo(() => {
    if (dbStockBalances && dbStockBalances.length > 0) {
      return dbStockBalances;
    }
    return computeAggregatedStock(productionList, materialInOutList);
  }, [dbStockBalances, productionList, materialInOutList]);

  // Live sidebar notification/count badges
  const navCounts = useMemo(() => {
    const pendingProduction = productionList.filter(
      (p) => (p.status || "APPROVED") !== "APPROVED"
    ).length;
    const lowStock = stockList.filter(
      (s) => Number(s.currentStockKg ?? s.current_stock_kg ?? 0) <= 500
    ).length;
    const newInquiries = contacts.filter((c) => c.status === "New").length;
    const unpaidInvoices = invoices.filter(
      (inv) => (inv.payment_status || inv.paymentStatus || "UNPAID") !== "PAID"
    ).length;
    return {
      production: productionList.length,
      pendingProduction,
      materials: materialInOutList.length,
      stock: stockList.length,
      lowStock,
      inquiries: newInquiries,
      unpaidInvoices,
      audit: auditLogs.length,
    };
  }, [productionList, materialInOutList, stockList, contacts, invoices, auditLogs]);

  // Check Backend Server Health
  const checkBackendHealth = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/health`, { method: "GET" });
      if (res.ok) {
        setIsBackendOnline(true);
        return true;
      }
      setIsBackendOnline(false);
      return false;
    } catch (e) {
      setIsBackendOnline(false);
      return false;
    }
  }, []);

  // Load inquiries from backend API
  const loadContacts = useCallback(async () => {
    try {
      setInquiriesLoading(true);
      const data = await InquiriesApi.getAll();
      setContacts(Array.isArray(data) ? data : []);
      setIsBackendOnline(true);
    } catch (err) {
      console.warn("[Inquiries API] Error loading contacts:", err.message);
      setContacts([]);
      setIsBackendOnline(false);
    } finally {
      setInquiriesLoading(false);
    }
  }, []);

  // Load Master Data from Backend API
  const loadMasterData = useCallback(async () => {
    setIsSyncingMasterData(true);
    try {
      const [pties, mats, cols, bags, sfts] = await Promise.all([
        MasterDataApi.getParties().catch(() => []),
        MasterDataApi.getMaterials().catch(() => []),
        MasterDataApi.getColours().catch(() => []),
        MasterDataApi.getBagSizes().catch(() => []),
        MasterDataApi.getShifts().catch(() => []),
      ]);
      setParties(Array.isArray(pties) ? pties : []);
      setMaterials(Array.isArray(mats) ? mats : []);
      setColours(Array.isArray(cols) ? cols : []);
      setBagSizes(Array.isArray(bags) ? bags : []);
      setShifts(Array.isArray(sfts) ? sfts : []);
      setIsBackendOnline(true);
    } catch (err) {
      console.warn("[MasterData API] Error loading master data:", err.message);
      setIsBackendOnline(false);
    } finally {
      setIsSyncingMasterData(false);
    }
  }, []);

  // Load Daily Production from Backend API
  const loadProductionData = useCallback(async () => {
    setIsSyncingProduction(true);
    try {
      const list = await ProductionApi.getAll();
      setProductionList(Array.isArray(list) ? list : []);
      setIsBackendOnline(true);
    } catch (err) {
      console.warn("[Production API] Error loading production data:", err.message);
      setProductionList([]);
      setIsBackendOnline(false);
    } finally {
      setIsSyncingProduction(false);
    }
  }, []);

  // Load Material Movements & Job-Work orders from Backend API
  const loadMaterialMovementsData = useCallback(async () => {
    setIsSyncingMaterial(true);
    try {
      const [movements, jw] = await Promise.all([
        MaterialMovementsApi.getAll().catch(() => []),
        JobWorkApi.getAll().catch(() => []),
      ]);
      setMaterialInOutList(Array.isArray(movements) ? movements : []);
      setJobWorkOrders(Array.isArray(jw) ? jw : []);
      setIsBackendOnline(true);
    } catch (err) {
      console.warn("[Material Movements API] Error loading data:", err.message);
      setMaterialInOutList([]);
      setJobWorkOrders([]);
      setIsBackendOnline(false);
    } finally {
      setIsSyncingMaterial(false);
    }
  }, []);

  // Load Job-Work orders from Backend API
  const loadJobWorkData = useCallback(async () => {
    try {
      const list = await JobWorkApi.getAll();
      setJobWorkOrders(Array.isArray(list) ? list : []);
      setIsBackendOnline(true);
    } catch (err) {
      console.warn("[JobWork API] Error loading orders:", err.message);
      setJobWorkOrders([]);
      setIsBackendOnline(false);
    }
  }, []);

  // Load Invoices from Backend API
  const loadInvoices = useCallback(async () => {
    setIsSyncingInvoices(true);
    try {
      const list = await BillingApi.getAll();
      setInvoices(Array.isArray(list) ? list : []);
      setIsBackendOnline(true);
    } catch (err) {
      console.warn("[Billing API] Error loading invoices:", err.message);
      setInvoices([]);
      setIsBackendOnline(false);
    } finally {
      setIsSyncingInvoices(false);
    }
  }, []);

  // Load Audit Trail Logs from Backend API
  const loadAuditLogs = useCallback(async () => {
    try {
      setIsSyncingAudit(true);
      const logs = await AuditApi.getLogs();
      setAuditLogs(Array.isArray(logs) ? logs : []);
      setIsBackendOnline(true);
    } catch (err) {
      console.warn("[Audit API] Error loading audit trail:", err.message);
      setAuditLogs([]);
      setIsBackendOnline(false);
    } finally {
      setIsSyncingAudit(false);
    }
  }, []);

  // Load calculated stock balances from Backend API
  const loadStockBalances = useCallback(async () => {
    try {
      setIsSyncingStock(true);
      const balances = await InventoryApi.getBalances();
      setDbStockBalances(Array.isArray(balances) ? balances : []);
      setIsBackendOnline(true);
    } catch (err) {
      console.warn("[Inventory API] Error loading stock balances:", err.message);
      setDbStockBalances([]);
      setIsBackendOnline(false);
    } finally {
      setIsSyncingStock(false);
    }
  }, []);

  // Unified Data Refresher
  const loadAllData = useCallback(() => {
    checkBackendHealth();
    loadContacts();
    loadMasterData();
    loadProductionData();
    loadMaterialMovementsData();
    loadStockBalances();
    loadJobWorkData();
    loadInvoices();
    loadAuditLogs();
  }, [
    checkBackendHealth,
    loadContacts,
    loadMasterData,
    loadProductionData,
    loadMaterialMovementsData,
    loadStockBalances,
    loadJobWorkData,
    loadInvoices,
    loadAuditLogs,
  ]);

  // Initial Data Load on Auth
  useEffect(() => {
    if (user) {
      loadAllData();
    }

    const handleUnauthorized = () => {
      setNotice("⚠️ Server session expired. Please sign in again.");
      setTimeout(() => setNotice(""), 5000);
    };

    window.addEventListener("techflex:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("techflex:unauthorized", handleUnauthorized);
  }, [user, loadAllData]);

  // Role toggle: Switch between Admin and Standard User
  const handleSwitchRole = () => {
    const nextRole = user?.role === "admin" ? "standard" : "admin";
    const updatedUser = {
      ...user,
      role: nextRole,
      name: nextRole === "admin" ? "Techflex Admin" : "Production Operator",
    };
    setUser(updatedUser);
    localStorage.setItem("techflex_admin", JSON.stringify(updatedUser));
    setNotice(`Switched role to ${nextRole === "admin" ? "Admin (Full Control)" : "Standard User (Operational Access)"}`);
    setTimeout(() => setNotice(""), 3500);
  };

  // Auth Handlers
  const handleLogin = (data) => {
    localStorage.setItem("techflex_token", data.token);
    localStorage.setItem("techflex_admin", JSON.stringify(data.admin));
    setUser(data.admin);
    setCurrentTab("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("techflex_token");
    localStorage.removeItem("techflex_admin");
    setUser(null);
    setCurrentTab("dashboard");
  };

  // Production Handlers (Direct DB Mutation)
  const handleAddProduction = async (entry) => {
    try {
      const created = await ProductionApi.create(entry);
      setProductionList((prev) => [created, ...prev]);
      setNotice(`Daily production (${created.netProduction || created.net_production} Kg) recorded in Database.`);
      loadStockBalances();
      loadAuditLogs();
    } catch (err) {
      console.error("[Production API] Create error:", err);
      setNotice(`❌ Error saving production: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  const handleUpdateProduction = async (id, entry) => {
    try {
      const updated = await ProductionApi.update(id, entry);
      setProductionList((prev) => prev.map((item) => (item.id === id ? { ...item, ...updated } : item)));
      setNotice("Production record updated in Database.");
      loadStockBalances();
      loadAuditLogs();
    } catch (err) {
      console.error("[Production API] Update error:", err);
      setNotice(`❌ Error updating production: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  const handleApproveProduction = async (id) => {
    try {
      await ProductionApi.updateStatus(id, "APPROVED");
      setProductionList((prev) => prev.map((item) => (item.id === id ? { ...item, status: "APPROVED" } : item)));
      setNotice("Batch approved & committed to warehouse stock ledger.");
      loadStockBalances();
      loadAuditLogs();
    } catch (err) {
      console.error("[Production API] Approve error:", err);
      setNotice(`❌ Failed to approve batch: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  const handleDeleteProduction = async (id) => {
    try {
      await ProductionApi.delete(id);
      setProductionList((prev) => prev.filter((item) => item.id !== id));
      setNotice("Production entry deleted from Database.");
      loadStockBalances();
      loadAuditLogs();
    } catch (err) {
      console.error("[Production API] Delete error:", err);
      setNotice(`❌ Error deleting production: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  // Material IN/OUT Handlers (Direct DB Mutation)
  const handleAddMaterialInOut = async (record) => {
    try {
      const created = await MaterialMovementsApi.create(record);
      setMaterialInOutList((prev) => [created, ...prev]);
      setNotice(`Material transaction (${created.type} - ${created.quantityKg || created.quantity_kg} Kg) recorded in Database.`);
      loadStockBalances();
      loadAuditLogs();
    } catch (err) {
      console.error("[Material API] Create error:", err);
      if (err.message?.includes("Insufficient stock") || err.message?.includes("Negative inventory") || err.message?.includes("Cannot dispatch")) {
        setNotice(`⚠️ Dispatch Blocked: ${err.message}`);
      } else {
        setNotice(`❌ Failed to record material transaction: ${err.message}`);
      }
    }
    setTimeout(() => setNotice(""), 5000);
  };

  const handleUpdateMaterialInOut = async (id, record) => {
    try {
      const updated = await MaterialMovementsApi.update(id, record);
      setMaterialInOutList((prev) => prev.map((item) => (item.id === id ? updated : item)));
      setNotice("Material transaction updated in Database.");
      loadStockBalances();
      loadAuditLogs();
    } catch (err) {
      console.error("[Material API] Update error:", err);
      if (err.message?.includes("Insufficient stock") || err.message?.includes("Negative inventory") || err.message?.includes("Cannot increase")) {
        setNotice(`⚠️ Dispatch Blocked: ${err.message}`);
      } else {
        setNotice(`❌ Failed to update material transaction: ${err.message}`);
      }
    }
    setTimeout(() => setNotice(""), 5000);
  };

  const handleDeleteMaterialInOut = async (id) => {
    try {
      await MaterialMovementsApi.delete(id);
      setMaterialInOutList((prev) => prev.filter((item) => item.id !== id));
      setNotice("Material entry deleted from Database.");
      loadStockBalances();
      loadAuditLogs();
    } catch (err) {
      console.error("[Material API] Delete error:", err);
      setNotice(`❌ Failed to delete material entry: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  // Job Work Handlers (Direct DB Mutation)
  const handleAddJobWork = async (data) => {
    try {
      const created = await JobWorkApi.create(data);
      setJobWorkOrders((prev) => [created, ...prev]);
      setNotice(`Job-work order "${created.orderNo || created.order_no}" created in Database.`);
      loadStockBalances();
      loadAuditLogs();
    } catch (err) {
      console.error("[JobWork API] Create error:", err);
      setNotice(`❌ Failed to create job-work order: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  const handleUpdateJobWorkProgress = async (id, updates) => {
    try {
      const updated = await JobWorkApi.updateProgress(id, updates);
      setJobWorkOrders((prev) => prev.map((item) => (item.id === id ? { ...item, ...updated } : item)));
      setNotice("Job-work progress updated in Database.");
      loadStockBalances();
      loadAuditLogs();
    } catch (err) {
      console.error("[JobWork API] Update error:", err);
      setNotice(`❌ Failed to update job-work progress: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  const handleDeleteJobWork = async (id) => {
    try {
      await JobWorkApi.delete(id);
      setJobWorkOrders((prev) => prev.filter((item) => item.id !== id));
      setNotice("Job-work order deleted from Database.");
      loadStockBalances();
      loadAuditLogs();
    } catch (err) {
      console.error("[JobWork API] Delete error:", err);
      setNotice(`❌ Failed to delete job-work order: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  // Master Data Handlers (Direct DB Mutation)
  const handleAddParty = async (p) => {
    try {
      const created = await MasterDataApi.createParty(p);
      setParties((prev) => [created, ...prev]);
      setNotice(`Party "${created.name}" created successfully in Database.`);
      loadAuditLogs();
    } catch (err) {
      console.error("[MasterData API] Create party error:", err);
      setNotice(`❌ Error creating party: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  const handleUpdateParty = async (id, p) => {
    try {
      const updated = await MasterDataApi.updateParty(id, p);
      setParties((prev) => prev.map((item) => (item.id === id ? { ...item, ...updated } : item)));
      setNotice("Party updated in Database.");
      loadAuditLogs();
    } catch (err) {
      console.error("[MasterData API] Update party error:", err);
      setNotice(`❌ Error updating party: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  const handleDeleteParty = async (id) => {
    try {
      await MasterDataApi.deleteParty(id);
      setParties((prev) => prev.filter((item) => item.id !== id));
      setNotice("Party deleted from Database.");
      loadAuditLogs();
    } catch (err) {
      console.error("[MasterData API] Delete party error:", err);
      setNotice(`❌ Error deleting party: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  const handleAddMaterial = async (m) => {
    try {
      const created = await MasterDataApi.createMaterial(m);
      setMaterials((prev) => [created, ...prev]);
      setNotice(`Material "${created.name}" created in Database.`);
      loadAuditLogs();
    } catch (err) {
      console.error("[MasterData API] Create material error:", err);
      setNotice(`❌ Error creating material: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  const handleUpdateMaterial = async (id, m) => {
    try {
      const updated = await MasterDataApi.updateMaterial(id, m);
      setMaterials((prev) => prev.map((item) => (item.id === id ? { ...item, ...updated } : item)));
      setNotice("Material updated in Database.");
      loadAuditLogs();
    } catch (err) {
      console.error("[MasterData API] Update material error:", err);
      setNotice(`❌ Error updating material: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  const handleDeleteMaterial = async (id) => {
    try {
      await MasterDataApi.deleteMaterial(id);
      setMaterials((prev) => prev.filter((item) => item.id !== id));
      setNotice("Material deleted from Database.");
      loadAuditLogs();
    } catch (err) {
      console.error("[MasterData API] Delete material error:", err);
      setNotice(`❌ Error deleting material: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  const handleAddColour = async (c) => {
    try {
      const created = await MasterDataApi.createColour(c);
      setColours((prev) => [created, ...prev]);
      setNotice(`Colour "${created.name}" created in Database.`);
      loadAuditLogs();
    } catch (err) {
      console.error("[MasterData API] Create colour error:", err);
      setNotice(`❌ Error creating colour: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  const handleUpdateColour = async (id, c) => {
    try {
      const updated = await MasterDataApi.updateColour(id, c);
      setColours((prev) => prev.map((item) => (item.id === id ? { ...item, ...updated } : item)));
      setNotice("Colour updated in Database.");
      loadAuditLogs();
    } catch (err) {
      console.error("[MasterData API] Update colour error:", err);
      setNotice(`❌ Error updating colour: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  const handleDeleteColour = async (id) => {
    try {
      await MasterDataApi.deleteColour(id);
      setColours((prev) => prev.filter((item) => item.id !== id));
      setNotice("Colour deleted from Database.");
      loadAuditLogs();
    } catch (err) {
      console.error("[MasterData API] Delete colour error:", err);
      setNotice(`❌ Error deleting colour: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  const handleAddBagSize = async (b) => {
    try {
      const created = await MasterDataApi.createBagSize(b);
      setBagSizes((prev) => [created, ...prev]);
      setNotice(`Bag size "${created.name}" created in Database.`);
      loadAuditLogs();
    } catch (err) {
      console.error("[MasterData API] Create bag size error:", err);
      setNotice(`❌ Error creating bag size: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  const handleUpdateBagSize = async (id, b) => {
    try {
      const updated = await MasterDataApi.updateBagSize(id, b);
      setBagSizes((prev) => prev.map((item) => (item.id === id ? { ...item, ...updated } : item)));
      setNotice("Bag size updated in Database.");
      loadAuditLogs();
    } catch (err) {
      console.error("[MasterData API] Update bag size error:", err);
      setNotice(`❌ Error updating bag size: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  const handleDeleteBagSize = async (id) => {
    try {
      await MasterDataApi.deleteBagSize(id);
      setBagSizes((prev) => prev.filter((item) => item.id !== id));
      setNotice("Bag size deleted from Database.");
      loadAuditLogs();
    } catch (err) {
      console.error("[MasterData API] Delete bag size error:", err);
      setNotice(`❌ Error deleting bag size: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  // Shift Handlers (Direct DB Mutation)
  const handleAddShift = async (s) => {
    try {
      const created = await MasterDataApi.createShift(s);
      setShifts((prev) => [...prev, created]);
      setNotice(`Shift "${created.name}" added to Database.`);
      loadAuditLogs();
    } catch (err) {
      console.error("[MasterData API] Create shift error:", err);
      setNotice(`❌ Error adding shift: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  const handleUpdateShift = async (id, s) => {
    try {
      const updated = await MasterDataApi.updateShift(id, s);
      setShifts((prev) => prev.map((item) => (item.id === id ? { ...item, ...updated } : item)));
      setNotice("Shift updated in Database.");
      loadAuditLogs();
    } catch (err) {
      console.error("[MasterData API] Update shift error:", err);
      setNotice(`❌ Error updating shift: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  const handleDeleteShift = async (id) => {
    try {
      await MasterDataApi.deleteShift(id);
      setShifts((prev) => prev.filter((item) => item.id !== id));
      setNotice("Shift deleted from Database.");
      loadAuditLogs();
    } catch (err) {
      console.error("[MasterData API] Delete shift error:", err);
      setNotice(`❌ Error deleting shift: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  // Inquiries Handlers (Direct DB Mutation)
  const handleAddInquiry = async (data) => {
    try {
      const created = await InquiriesApi.create(data);
      setContacts((prev) => [created, ...prev]);
      setNotice(`Lead for "${created.name}" recorded in Database.`);
      loadAuditLogs();
    } catch (err) {
      console.error("[Inquiries API] Create error:", err);
      setNotice(`❌ Error saving inquiry: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  const handleUpdateInquiryStatus = async (id, nextStatus) => {
    try {
      await InquiriesApi.updateStatus(id, nextStatus);
      setContacts((prev) =>
        prev.map((c) => (c._id === id || c.id === id ? { ...c, status: nextStatus } : c))
      );
      setNotice("Inquiry status updated in Database.");
      loadAuditLogs();
    } catch (err) {
      console.error("[Inquiries API] Update status error:", err);
      setNotice(`❌ Failed to update status: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 3500);
  };

  const handleDeleteInquiry = async (id) => {
    try {
      await InquiriesApi.delete(id);
      setContacts((prev) => prev.filter((c) => c._id !== id && c.id !== id));
      setNotice("Inquiry removed from Database.");
      loadAuditLogs();
    } catch (err) {
      console.error("[Inquiries API] Delete error:", err);
      setNotice(`❌ Failed to remove inquiry: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 3500);
  };

  // Invoicing & Billing Handlers (Direct DB Mutation)
  const handleAddInvoice = async (data) => {
    try {
      const created = await BillingApi.create(data);
      setInvoices((prev) => [created, ...prev]);
      setNotice(`Tax Invoice "${created.invoiceNo || created.invoice_no}" generated in Database with 18% GST.`);
      loadAuditLogs();
    } catch (err) {
      console.error("[Billing API] Create invoice error:", err);
      setNotice(`❌ Error creating invoice: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 4000);
  };

  const handleUpdatePaymentStatus = async (id, status) => {
    try {
      await BillingApi.updatePaymentStatus(id, status);
      setInvoices((prev) =>
        prev.map((inv) => (inv.id === id ? { ...inv, paymentStatus: status, payment_status: status } : inv))
      );
      setNotice(`Payment status updated to ${status} in Database.`);
      loadAuditLogs();
    } catch (err) {
      console.error("[Billing API] Update payment error:", err);
      setNotice(`❌ Failed to update payment: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 3500);
  };

  const handleDeleteInvoice = async (id) => {
    try {
      await BillingApi.delete(id);
      setInvoices((prev) => prev.filter((inv) => inv.id !== id));
      setNotice("Invoice deleted from Database.");
      loadAuditLogs();
    } catch (err) {
      console.error("[Billing API] Delete invoice error:", err);
      setNotice(`❌ Error deleting invoice: ${err.message}`);
    }
    setTimeout(() => setNotice(""), 3500);
  };

  if (!user) {
    return <Auth onLogin={handleLogin} apiBaseUrl={API_BASE_URL} />;
  }

  return (
    <div className={`admin-shell ${isSidebarCollapsed ? "sidebar-collapsed" : ""}`}>
      {/* Sidebar Navigation */}
      <Sidebar
        currentTab={currentTab}
        setTab={(tab) => {
          setCurrentTab(tab);
          setIsMobileMenuOpen(false);
        }}
        user={user}
        onSwitchRole={handleSwitchRole}
        onLogout={handleLogout}
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={handleToggleSidebarCollapse}
        navCounts={navCounts}
      />

      {/* Main Content Area */}
      <main className="main-panel">
        <Navbar
          currentTab={currentTab}
          user={user}
          onSwitchRole={handleSwitchRole}
          onLogout={handleLogout}
          onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          isMobileMenuOpen={isMobileMenuOpen}
          isBackendOnline={isBackendOnline}
        />

        {/* Global Backend Offline Banner */}
        {isBackendOnline === false && (
          <div className="backend-offline-banner">
            <div className="backend-offline-info">
              <span className="backend-offline-dot" />
              <span>
                <strong>Backend Server Offline:</strong> Cannot connect to API server at{" "}
                <code>{API_BASE_URL}</code>. Live database records cannot be fetched. Please run{" "}
                <code>npm run dev:backend</code> to start the backend service.
              </span>
            </div>
            <button type="button" className="backend-retry-btn" onClick={loadAllData}>
              <RefreshCw size={12} />
              Retry Connection
            </button>
          </div>
        )}

        <div className="main-content">
        {notice && (
          <div
            className={`notice ${
              notice.includes("⚠️") || notice.includes("Blocked")
                ? "warning"
                : notice.toLowerCase().includes("failed") ||
                  notice.toLowerCase().includes("error") ||
                  notice.includes("❌")
                ? "danger"
                : "success"
            }`}
          >
            <div className="notice-content">
              {notice.includes("⚠️") || notice.includes("Blocked") ? (
                <AlertTriangle size={18} />
              ) : notice.toLowerCase().includes("failed") ||
                notice.toLowerCase().includes("error") ||
                notice.includes("❌") ? (
                <AlertCircle size={18} />
              ) : (
                <CheckCircle2 size={18} />
              )}
              <span>{notice}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice("")}
              aria-label="Dismiss notice"
            >
              ×
            </button>
          </div>
        )}

        {/* Tab 1: Dashboard Overview */}
        {currentTab === "dashboard" && (
          <DashboardOverview
            productionList={productionList}
            materialInOutList={materialInOutList}
            stockList={stockList}
            jobWorkOrders={jobWorkOrders}
            invoices={invoices}
            user={user}
            onNavigate={setCurrentTab}
            onOpenNewProduction={() => {
              setCurrentTab("production");
              setIsProductionModalOpen(true);
            }}
            onOpenNewMaterial={() => {
              setCurrentTab("material-in-out");
              setIsMaterialModalOpen(true);
            }}
          />
        )}

        {/* Tab 2: Daily Production */}
        {currentTab === "production" && (
          <DailyProduction
            productionList={productionList}
            parties={parties}
            materials={materials}
            colours={colours}
            bagSizes={bagSizes}
            onAddProduction={handleAddProduction}
            onUpdateProduction={handleUpdateProduction}
            onDeleteProduction={handleDeleteProduction}
            onApproveProduction={handleApproveProduction}
            isAdmin={isAdmin}
            isModalOpen={isProductionModalOpen}
            setIsModalOpen={setIsProductionModalOpen}
            onBatchImported={loadProductionData}
            onRefreshProduction={loadProductionData}
            isRefreshing={isSyncingProduction}
          />
        )}

        {/* Tab 3: Material IN / OUT & Job-Work */}
        {currentTab === "material-in-out" && (
          <MaterialInOut
            records={materialInOutList}
            parties={parties}
            materials={materials}
            colours={colours}
            onAddRecord={handleAddMaterialInOut}
            onUpdateRecord={handleUpdateMaterialInOut}
            onDeleteRecord={handleDeleteMaterialInOut}
            isAdmin={isAdmin}
            isModalOpen={isMaterialModalOpen}
            setIsModalOpen={setIsMaterialModalOpen}
            jobWorkOrders={jobWorkOrders}
            onAddJobWork={handleAddJobWork}
            onUpdateJobWorkProgress={handleUpdateJobWorkProgress}
            onDeleteJobWork={handleDeleteJobWork}
            onRefreshMaterial={loadMaterialMovementsData}
            isRefreshing={isSyncingMaterial}
          />
        )}

        {/* Tab 4: Ready Stock & Stock Balance */}
        {currentTab === "stock-balance" && (
          <StockBalance
            stockList={stockList}
            materials={materials}
            colours={colours}
            parties={parties}
            onRefresh={loadStockBalances}
            isRefreshing={isSyncingStock}
          />
        )}

        {/* Tab 5: Master Data */}
        {currentTab === "master-data" && (
          <MasterData
            parties={parties}
            materials={materials}
            colours={colours}
            bagSizes={bagSizes}
            shifts={shifts}
            auditLogs={auditLogs}
            onAddParty={handleAddParty}
            onUpdateParty={handleUpdateParty}
            onDeleteParty={handleDeleteParty}
            onAddMaterial={handleAddMaterial}
            onUpdateMaterial={handleUpdateMaterial}
            onDeleteMaterial={handleDeleteMaterial}
            onAddColour={handleAddColour}
            onUpdateColour={handleUpdateColour}
            onDeleteColour={handleDeleteColour}
            onAddBagSize={handleAddBagSize}
            onUpdateBagSize={handleUpdateBagSize}
            onDeleteBagSize={handleDeleteBagSize}
            onAddShift={handleAddShift}
            onUpdateShift={handleUpdateShift}
            onDeleteShift={handleDeleteShift}
            onRefreshMasterData={loadMasterData}
            isRefreshing={isSyncingMasterData}
            isAdmin={isAdmin}
          />
        )}

        {/* Tab 6: Contact Inquiries */}
        {currentTab === "inquiries" && (
          <Inquiries
            contacts={contacts}
            loading={inquiriesLoading}
            onRefresh={loadContacts}
            onUpdateStatus={handleUpdateInquiryStatus}
            onDeleteInquiry={handleDeleteInquiry}
            onAddInquiry={handleAddInquiry}
            isAdmin={isAdmin}
          />
        )}

        {/* Tab 7: Invoicing & GST 18% Billing */}
        {currentTab === "billing" && (
          <Billing
            invoices={invoices}
            parties={parties}
            materials={materials}
            onAddInvoice={handleAddInvoice}
            onUpdatePaymentStatus={handleUpdatePaymentStatus}
            onDeleteInvoice={handleDeleteInvoice}
            isAdmin={isAdmin}
            onRefresh={loadInvoices}
            isRefreshing={isSyncingInvoices}
          />
        )}

        {/* Tab 8: Security & Audit Trail */}
        {currentTab === "audit" && (
          <AuditTrail
            logs={auditLogs}
            onRefresh={loadAuditLogs}
            isRefreshing={isSyncingAudit}
            isAdmin={isAdmin}
          />
        )}
        </div>
      </main>

      {/* Mobile Bottom Quick Navigation Bar */}
      <BottomNav
        currentTab={currentTab}
        setTab={(tab) => {
          setCurrentTab(tab);
          setIsMobileMenuOpen(false);
        }}
        onOpenMenu={() => setIsMobileMenuOpen(true)}
      />
    </div>
  );
}
export default App;
