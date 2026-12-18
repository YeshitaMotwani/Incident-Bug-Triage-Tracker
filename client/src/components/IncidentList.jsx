import { Inbox, Pencil, Trash2 } from "lucide-react";

const formatDate = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function IncidentList({
  incidents,
  loading,
  onEdit,
  onDelete,
  onQuickStatusChange,
  hasActiveFilters,
}) {
  if (loading) {
    return (
      <div className="state-card">
        <p>Loading incidents...</p>
      </div>
    );
  }

  if (!incidents.length) {
    return (
      <div className="state-card">
        <Inbox size={32} />
        <h3>No incidents found</h3>
        <p>
          {hasActiveFilters
            ? "Try clearing or adjusting your active filters."
            : "Click 'Log Incident' to record your first issue."}
        </p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Incident</th>
            <th>Service</th>
            <th>Severity</th>
            <th>Status</th>
            <th>Assignee</th>
            <th>Updated</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {incidents.map((inc) => (
            <tr key={inc._id}>
              <td>
                <button
                  type="button"
                  className="incident-title-btn"
                  onClick={() => onEdit(inc)}
                >
                  {inc.title}
                </button>
                <span className="incident-meta">
                  {inc.notes?.length || 0} note{inc.notes?.length === 1 ? "" : "s"}
                </span>
              </td>
              <td>
                <span className="service-tag">{inc.service}</span>
              </td>
              <td>
                <span className={`badge sev-${inc.severity}`}>{inc.severity}</span>
              </td>
              <td>
                <select
                  className="status-select"
                  value={inc.status}
                  onChange={(e) => onQuickStatusChange(inc._id, e.target.value)}
                  aria-label={`Change status for ${inc.title}`}
                >
                  <option value="open">Open</option>
                  <option value="investigating">Investigating</option>
                  <option value="resolved">Resolved</option>
                </select>
              </td>
              <td>{inc.assignee || "Unassigned"}</td>
              <td>{formatDate(inc.updatedAt)}</td>
              <td>
                <div className="actions-cell">
                  <button
                    type="button"
                    className="btn btn-icon"
                    title="Edit & view notes"
                    onClick={() => onEdit(inc)}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-ghost"
                    title="Delete incident"
                    onClick={() => onDelete(inc)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}