import { apiClient } from "./client.js";

export const InquiriesApi = {
  // Query all customer inquiries & leads
  async getAll(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    if (params.status && params.status !== "All") query.append("status", params.status);

    const queryString = query.toString() ? `?${query.toString()}` : "";
    const res = await apiClient(`/api/v1/inquiries${queryString}`);
    return res.data || [];
  },

  // Get CRM funnel stats
  async getStats() {
    const res = await apiClient("/api/v1/inquiries/stats");
    return res.data;
  },

  // Get single inquiry details
  async getById(id) {
    const res = await apiClient(`/api/v1/inquiries/${id}`);
    return res.data;
  },

  // Create new customer inquiry or walk-in/phone lead
  async create(data) {
    const res = await apiClient("/api/v1/inquiries", {
      method: "POST",
      body: data,
    });
    return res.data;
  },

  // Update lead status (New -> Contacted -> Closed)
  async updateStatus(id, status) {
    const res = await apiClient(`/api/v1/inquiries/${id}/status`, {
      method: "PATCH",
      body: { status },
    });
    return res.data;
  },

  // Delete inquiry
  async delete(id) {
    const res = await apiClient(`/api/v1/inquiries/${id}`, {
      method: "DELETE",
    });
    return res.data;
  },
};

