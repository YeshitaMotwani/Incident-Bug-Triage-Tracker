import { useCallback, useEffect, useState } from "react";
import { Activity, Plus, X } from "lucide-react";
import StatsBar from "./components/StatsBar";
import FilterBar from "./components/FilterBar";
import IncidentList from "./components/IncidentList";
import IncidentModal from "./components/IncidentModal";
import ServiceBreakdown from "./components/ServiceBreakdown";
import { exportIncidentsCsv } from "./utils/exportCsv";
import {
  addIncidentNote,
  createIncident,
  deleteIncident,
  extractErrorMessage,
  fetchIncidents,
  fetchStats,
  updateIncident,
} from "./api/incidents";
import AuthModal from "./components/AuthModal";
import { clearToken, fetchCurrentUser, getToken, setToken } from "./api/auth";

const DEFAULT_FILTERS = {
  q: "",
  status: "",
  severity: "",
  sort: "newest",
};

export default function App() {
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [activeIncident, setActiveIncident] = useState(null);
  const [user, setUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    fetchCurrentUser(token)
      .then(setUser)
      .catch(() => {
        clearToken();
        setUser(null);
      });
  }, []);

  const handleAuthSuccess = ({ token, user: loggedInUser }) => {
    setToken(token);
    setUser(loggedInUser);
    setAuthModalOpen(false);
  };

  const handleLogout = () => {
    clearToken();
    setUser(null);
  };
  const hasActiveFilters = Boolean(
    filters.q.trim() ||
    filters.status ||
    filters.severity ||
    filters.sort !== "newest",
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [list, summary] = await Promise.all([
        fetchIncidents(filters),
        fetchStats(),
      ]);
      setIncidents(list);
      setStats(summary);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadData]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleOpenCreate = () => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    setActiveIncident(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (inc) => {
    setActiveIncident(inc);
    setModalOpen(true);
  };

  const handleSave = async (payload, id) => {
    try {
      if (id) {
        await updateIncident(id, payload);
      } else {
        await createIncident(payload);
      }
      await loadData();
    } catch (err) {
      throw new Error(extractErrorMessage(err));
    }
  };

  const handleQuickStatusChange = async (id, status) => {
    setError("");
    try {
      await updateIncident(id, { status });
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleAddNote = async (id, notePayload) => {
    try {
      const updated = await addIncidentNote(id, notePayload);
      setActiveIncident(updated);
      await loadData();
    } catch (err) {
      throw new Error(extractErrorMessage(err));
    }
  };

  const handleDelete = async (inc) => {
    if (!window.confirm(`Delete incident "${inc.title}"?`)) return;
    setError("");
    try {
      await deleteIncident(inc._id);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <main className="app-container">
      <header className="app-header">
        <div className="brand">
          <div className="brand-icon">
            <Activity size={22} />
          </div>
          <div>
            <h1>PulseTriage</h1>
            <p>Incident & bug triage dashboard</p>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={handleOpenCreate}
        >
          <Plus size={17} />
          Log Incident
        </button>

        {user ? (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleLogout}
          >
            Sign Out ({user.name})
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setAuthModalOpen(true)}
          >
            Sign In
          </button>
        )}
      </header>

      {error && (
        <div className="banner-error" role="alert">
          <span>{error}</span>
          <button
            type="button"
            className="btn btn-icon"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <StatsBar stats={stats} />
      <ServiceBreakdown services={stats?.byService} />

      <FilterBar
        filters={filters}
        onChange={handleFilterChange}
        onReset={() => setFilters(DEFAULT_FILTERS)}
        hasActiveFilters={hasActiveFilters}
        onExport={() => exportIncidentsCsv(incidents)}
        canExport={!loading && incidents.length > 0}
      />

      <IncidentList
        incidents={incidents}
        loading={loading}
        onEdit={handleOpenEdit}
        onDelete={handleDelete}
        onQuickStatusChange={handleQuickStatusChange}
        hasActiveFilters={hasActiveFilters}
      />

      {modalOpen && (
        <IncidentModal
          key={activeIncident?._id || "new"}
          incident={activeIncident}
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
          onAddNote={handleAddNote}
        />
      )}

      {authModalOpen && (
        <AuthModal
          onClose={() => setAuthModalOpen(false)}
          onSuccess={handleAuthSuccess}
        />
      )}
      
    </main>
  );
}
