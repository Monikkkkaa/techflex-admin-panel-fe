import { apiClient } from "./client.js";

export const BillingApi = {
  // Query all GST invoices with filters
  async getAll(params = {}) {
    const query = new URLSearchParams();
    if (params.party && params.party !== "All") query.append("party", params.party);
    if (params.paymentStatus && params.paymentStatus !== "All") query.append("paymentStatus", params.paymentStatus);
    if (params.startDate) query.append("startDate", params.startDate);
    if (params.endDate) query.append("endDate", params.endDate);

    const queryString = query.toString() ? `?${query.toString()}` : "";
    const res = await apiClient(`/api/v1/billing/invoices${queryString}`);
    return res.data || [];
  },

  // Get Billing & GST KPIs summary
  async getKPIs() {
    const res = await apiClient("/api/v1/billing/kpis");
    return res.data;
  },

  // Get single invoice
  async getById(id) {
    const res = await apiClient(`/api/v1/billing/invoices/${id}`);
    return res.data;
  },

  // Create new GST invoice
  async create(data) {
    const res = await apiClient("/api/v1/billing/invoices", {
      method: "POST",
      body: data,
    });
    return res.data;
  },

  // Update payment status (UNPAID -> PARTIAL -> PAID)
  async updatePaymentStatus(id, paymentStatus) {
    const res = await apiClient(`/api/v1/billing/invoices/${id}/payment`, {
      method: "PATCH",
      body: { paymentStatus },
    });
    return res.data;
  },

  // Delete invoice (Admin only)
  async delete(id) {
    const res = await apiClient(`/api/v1/billing/invoices/${id}`, {
      method: "DELETE",
    });
    return res.data;
  },
};

