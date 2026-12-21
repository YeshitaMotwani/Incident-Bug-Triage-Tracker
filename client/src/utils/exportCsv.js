const escapeCsvCell = (value) => {
  const str = String(value ?? "");
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

export function exportIncidentsCsv(incidents) {
  if (!incidents?.length) return;

  const headers = [
    "Title",
    "Service",
    "Severity",
    "Status",
    "Assignee",
    "Description",
    "Notes Count",
    "Created At",
    "Updated At",
    "Resolved At",
  ];

  const rows = incidents.map((inc) => [
    inc.title,
    inc.service,
    inc.severity,
    inc.status,
    inc.assignee || "Unassigned",
    inc.description,
    inc.notes?.length || 0,
    inc.createdAt || "",
    inc.updatedAt || "",
    inc.resolvedAt || "",
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(","))
    .join("\r\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `pulsetriage-incidents-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}