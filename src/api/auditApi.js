import { apiClient } from "./client.js";

export const AuditApi = {
  // Query audit logs with entity, action, and user filters
  async getLogs(params = {}) {
    const query = new URLSearchParams();
    if (params.entityName && params.entityName !== "All") query.append("entityName", params.entityName);
    if (params.action && params.action !== "All") query.append("action", params.action);
    if (params.userEmail && params.userEmail !== "All") query.append("userEmail", params.userEmail);
    if (params.limit) query.append("limit", params.limit);

    const queryString = query.toString() ? `?${query.toString()}` : "";
    const res = await apiClient(`/api/v1/audit/logs${queryString}`);
    return res.data || [];
  },

  // Get audit activity summary
  async getSummary() {
    const res = await apiClient("/api/v1/audit/summary");
    return res.data;
  },

  // Record manual/system audit event
  async logAction(data) {
    const res = await apiClient("/api/v1/audit/logs", {
      method: "POST",
      body: data,
    });
    return res.data;
  },
};

