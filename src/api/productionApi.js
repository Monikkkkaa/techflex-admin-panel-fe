import { apiClient } from "./client.js";

export const ProductionApi = {
  // Query all production records with optional filters
  async getAll(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    if (params.party && params.party !== "All") query.append("party", params.party);
    if (params.material && params.material !== "All") query.append("material", params.material);
    if (params.colour && params.colour !== "All") query.append("colour", params.colour);
    if (params.shift && params.shift !== "All") query.append("shift", params.shift);
    if (params.startDate) query.append("startDate", params.startDate);
    if (params.endDate) query.append("endDate", params.endDate);

    const queryString = query.toString() ? `?${query.toString()}` : "";
    const res = await apiClient(`/api/v1/production${queryString}`);
    return res.data || [];
  },

  // Query single entry by ID
  async getById(id) {
    const res = await apiClient(`/api/v1/production/${id}`);
    return res.data;
  },

  // Create new daily production entry
  async create(data) {
    const res = await apiClient("/api/v1/production", {
      method: "POST",
      body: data,
    });
    return res.data;
  },

  // Update existing production entry
  async update(id, data) {
    const res = await apiClient(`/api/v1/production/${id}`, {
      method: "PUT",
      body: data,
    });
    return res.data;
  },

  // Update batch approval status: DRAFT -> SUBMITTED -> APPROVED
  async updateStatus(id, status) {
    const res = await apiClient(`/api/v1/production/${id}/status`, {
      method: "PATCH",
      body: { status },
    });
    return res.data;
  },

  // Delete production entry (Admin only)
  async delete(id) {
    const res = await apiClient(`/api/v1/production/${id}`, {
      method: "DELETE",
    });
    return res.data;
  },

  // Get aggregated KPI metrics for filtered period
  async getSummary(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await apiClient(`/api/v1/production/summary${query ? `?${query}` : ""}`);
    return res.data;
  },
};

export default ProductionApi;

