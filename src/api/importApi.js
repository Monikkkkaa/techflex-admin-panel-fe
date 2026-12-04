import { apiClient } from "./client.js";

export const ImportApi = {
  // Step 1 & 2: Upload rows to staging and run validation worker
  async stageAndValidate(targetType = "production", rows = []) {
    const res = await apiClient("/api/v1/import/stage", {
      method: "POST",
      body: { targetType, rows },
    });
    return res.data;
  },

  // Step 3: Commit valid rows from staging into production tables
  async commitBatch(batchId) {
    const res = await apiClient(`/api/v1/import/commit/${batchId}`, {
      method: "POST",
    });
    return res.data;
  },

  // Backward compatibility validate rows
  async validateRows(rows) {
    const res = await apiClient("/api/v1/import/validate-rows", {
      method: "POST",
      body: { rows },
    });
    return res.data;
  },
};

