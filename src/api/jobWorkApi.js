import { apiClient } from "./client.js";

export const JobWorkApi = {
  // Get all job-work orders with calculated reconciliation
  async getAll(params = {}) {
    const query = new URLSearchParams();
    if (params.party && params.party !== "All") query.append("party", params.party);
    if (params.material && params.material !== "All") query.append("material", params.material);
    if (params.status && params.status !== "All") query.append("status", params.status);

    const queryString = query.toString() ? `?${query.toString()}` : "";
    const res = await apiClient(`/api/v1/job-work/orders${queryString}`);
    return res.data || [];
  },

  // Get single order detail
  async getById(id) {
    const res = await apiClient(`/api/v1/job-work/orders/${id}`);
    return res.data;
  },

  // Create new Job-Work order
  async create(data) {
    const res = await apiClient("/api/v1/job-work/orders", {
      method: "POST",
      body: data,
    });
    return res.data;
  },

  // Record dispatch or update production progress against order
  async updateProgress(id, data) {
    const res = await apiClient(`/api/v1/job-work/orders/${id}/progress`, {
      method: "PATCH",
      body: data,
    });
    return res.data;
  },

  // Delete Job-Work order
  async delete(id) {
    const res = await apiClient(`/api/v1/job-work/orders/${id}`, {
      method: "DELETE",
    });
    return res.data;
  },

  // Get full party-wise material reconciliation (Raw received vs returned vs 1% tolerance)
  async getPartyReconciliation(partyName) {
    const encoded = encodeURIComponent(partyName);
    const res = await apiClient(`/api/v1/job-work/reconciliation/${encoded}`);
    return res.data;
  },
};

