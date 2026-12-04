import { apiClient } from "./client.js";

export const MasterDataApi = {
  // 1. PARTIES
  async getParties() {
    const res = await apiClient("/api/v1/master/parties");
    return res.data || [];
  },
  async createParty(data) {
    const res = await apiClient("/api/v1/master/parties", { method: "POST", body: data });
    return res.data;
  },
  async updateParty(id, data) {
    const res = await apiClient(`/api/v1/master/parties/${id}`, { method: "PUT", body: data });
    return res.data;
  },
  async deleteParty(id) {
    const res = await apiClient(`/api/v1/master/parties/${id}`, { method: "DELETE" });
    return res.data;
  },

  // 2. MATERIALS
  async getMaterials() {
    const res = await apiClient("/api/v1/master/materials");
    return res.data || [];
  },
  async createMaterial(data) {
    const res = await apiClient("/api/v1/master/materials", { method: "POST", body: data });
    return res.data;
  },
  async updateMaterial(id, data) {
    const res = await apiClient(`/api/v1/master/materials/${id}`, { method: "PUT", body: data });
    return res.data;
  },
  async deleteMaterial(id) {
    const res = await apiClient(`/api/v1/master/materials/${id}`, { method: "DELETE" });
    return res.data;
  },

  // 3. COLOURS
  async getColours() {
    const res = await apiClient("/api/v1/master/colours");
    return res.data || [];
  },
  async createColour(data) {
    const res = await apiClient("/api/v1/master/colours", { method: "POST", body: data });
    return res.data;
  },
  async updateColour(id, data) {
    const res = await apiClient(`/api/v1/master/colours/${id}`, { method: "PUT", body: data });
    return res.data;
  },
  async deleteColour(id) {
    const res = await apiClient(`/api/v1/master/colours/${id}`, { method: "DELETE" });
    return res.data;
  },

  // 4. BAG SIZES
  async getBagSizes() {
    const res = await apiClient("/api/v1/master/bag-sizes");
    return res.data || [];
  },
  async createBagSize(data) {
    const res = await apiClient("/api/v1/master/bag-sizes", { method: "POST", body: data });
    return res.data;
  },
  async updateBagSize(id, data) {
    const res = await apiClient(`/api/v1/master/bag-sizes/${id}`, { method: "PUT", body: data });
    return res.data;
  },
  async deleteBagSize(id) {
    const res = await apiClient(`/api/v1/master/bag-sizes/${id}`, { method: "DELETE" });
    return res.data;
  },

  // 5. SHIFTS
  async getShifts() {
    const res = await apiClient("/api/v1/master/shifts");
    return res.data || [];
  },
  async createShift(data) {
    const res = await apiClient("/api/v1/master/shifts", { method: "POST", body: data });
    return res.data;
  },
  async updateShift(id, data) {
    const res = await apiClient(`/api/v1/master/shifts/${id}`, { method: "PUT", body: data });
    return res.data;
  },
  async deleteShift(id) {
    const res = await apiClient(`/api/v1/master/shifts/${id}`, { method: "DELETE" });
    return res.data;
  },
};

export default MasterDataApi;

