import { Download, Search, X } from "lucide-react";

export default function FilterBar({
  filters,
  onChange,
  onReset,
  hasActiveFilters,
  onExport,
  canExport,
}) {
  return (
    <section className="filter-bar" aria-label="Filter incidents">
      <div className="search-box">
        <Search size={16} />
        <input
          type="text"
          className="input"
          placeholder="Search title, service, description, or assignee..."
          value={filters.q}
          onChange={(e) => onChange("q", e.target.value)}
        />
      </div>

      <select
        className="select filter-select"
        value={filters.status}
        onChange={(e) => onChange("status", e.target.value)}
        aria-label="Filter by status"
      >
        <option value="">All Statuses</option>
        <option value="open">Open</option>
        <option value="investigating">Investigating</option>
        <option value="resolved">Resolved</option>
      </select>

      <select
        className="select filter-select"
        value={filters.severity}
        onChange={(e) => onChange("severity", e.target.value)}
        aria-label="Filter by severity"
      >
        <option value="">All Severities</option>
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
        <option value="critical">Critical</option>
      </select>

      <select
        className="select filter-select"
        value={filters.sort}
        onChange={(e) => onChange("sort", e.target.value)}
        aria-label="Sort incidents"
      >
        <option value="newest">Newest First</option>
        <option value="updated">Recently Updated</option>
        <option value="oldest">Oldest First</option>
      </select>

      {hasActiveFilters && (
        <button type="button" className="btn btn-secondary" onClick={onReset}>
          <X size={15} />
          Clear
        </button>
      )}

      <button
        type="button"
        className="btn btn-secondary"
        onClick={onExport}
        disabled={!canExport}
        title="Export visible incidents to CSV"
      >
        <Download size={15} />
        Export CSV
      </button>
    </section>
  );
}