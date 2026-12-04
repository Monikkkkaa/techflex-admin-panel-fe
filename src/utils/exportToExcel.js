// Helper to export tabular data to CSV (compatible with Excel)
export function exportToCSV(filename, columns, data) {
  if (!data || !data.length) {
    alert("No data available to export.");
    return;
  }

  // Format headers
  const headers = columns.map((col) => `"${(col.header || col.key).replace(/"/g, '""')}"`).join(",");

  // Format rows
  const rows = data.map((item) => {
    return columns
      .map((col) => {
        let val = "";
        if (typeof col.accessor === "function") {
          val = col.accessor(item);
        } else if (item[col.key] !== undefined && item[col.key] !== null) {
          val = item[col.key];
        }
        val = String(val).replace(/"/g, '""');
        return `"${val}"`;
      })
      .join(",");
  });

  const csvContent = "\uFEFF" + [headers, ...rows].join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
