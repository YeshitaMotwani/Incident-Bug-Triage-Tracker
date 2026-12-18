import { AlertCircle, CheckCircle2, Flame, Search } from "lucide-react";

const CARDS = [
  { key: "open", label: "Open", icon: AlertCircle, className: "open" },
  { key: "investigating", label: "Investigating", icon: Search, className: "investigating" },
  { key: "resolved", label: "Resolved", icon: CheckCircle2, className: "resolved" },
  { key: "criticalActive", label: "Critical Active", icon: Flame, className: "critical" },
];

export default function StatsBar({ stats }) {
  return (
    <section className="stats-grid" aria-label="Incident statistics">
      {CARDS.map(({ key, label, icon: Icon, className }) => (
        <div key={key} className="stat-card">
          <div>
            <div className="stat-label">{label}</div>
            <div className="stat-value">{stats?.[key] ?? 0}</div>
          </div>
          <div className={`stat-icon ${className}`}>
            <Icon size={20} />
          </div>
        </div>
      ))}
    </section>
  );
}