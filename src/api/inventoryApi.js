import { apiClient } from "./client.js";

export const InventoryApi = {
  // Get aggregated stock balances across materials, colours and parties
  async getBalances() {
    const res = await apiClient("/api/v1/inventory/balances");
    return res.data || [];
  },

  // Get factory-wide dashboard KPIs
  async getKPIs() {
    const res = await apiClient("/api/v1/inventory/kpis");
    return res.data;
  },

  // Get low-stock alerts (< 500 Kg or custom threshold)
  async getAlerts(threshold = 500) {
    const res = await apiClient(`/api/v1/inventory/alerts?threshold=${threshold}`);
    return res.data || [];
  },

  // Check if stock is available before dispatch
  async checkAvailability(payload) {
    const res = await apiClient("/api/v1/inventory/check-availability", {
      method: "POST",
      body: payload,
    });
    return res.data;
  },
};

