import { apiClient } from "./client.js";

export const MaterialMovementsApi = {
  // Query all material movement records with filters
  async getAll(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    if (params.type && params.type !== "All") query.append("type", params.type);
    if (params.party && params.party !== "All") query.append("party", params.party);
    if (params.material && params.material !== "All") query.append("material", params.material);
    if (params.startDate) query.append("startDate", params.startDate);
    if (params.endDate) query.append("endDate", params.endDate);

    const queryString = query.toString() ? `?${query.toString()}` : "";
    const res = await apiClient(`/api/v1/materials${queryString}`);
    return res.data || [];
  },

  // Query single movement entry
  async getById(id) {
    const res = await apiClient(`/api/v1/materials/${id}`);
    return res.data;
  },

  // Create new material movement (IN, OUT, Job-work IN, Job-work OUT)
  async create(data) {
    const res = await apiClient("/api/v1/materials", {
      method: "POST",
      body: data,
    });
    return res.data;
  },

  // Update existing material movement record
  async update(id, data) {
    const res = await apiClient(`/api/v1/materials/${id}`, {
      method: "PUT",
      body: data,
    });
    return res.data;
  },

  // Delete movement entry (Admin only)
  async delete(id) {
    const res = await apiClient(`/api/v1/materials/${id}`, {
      method: "DELETE",
    });
    return res.data;
  },

  // Get aggregated KPI metrics for material movements
  async getSummary(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await apiClient(`/api/v1/materials/summary${query ? `?${query}` : ""}`);
    return res.data;
  },
};

export default MaterialMovementsApi;

