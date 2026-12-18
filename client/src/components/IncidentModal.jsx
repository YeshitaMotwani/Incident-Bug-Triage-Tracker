import { useState } from "react";
import { X } from "lucide-react";

const EMPTY_FORM = {
  title: "",
  description: "",
  service: "",
  severity: "medium",
  status: "open",
  assignee: "Unassigned",
};

export default function IncidentModal({ incident, onClose, onSave, onAddNote }) {
  const isEditing = Boolean(incident);
  const [form, setForm] = useState(
    incident
      ? {
          title: incident.title,
          description: incident.description,
          service: incident.service,
          severity: incident.severity,
          status: incident.status,
          assignee: incident.assignee || "Unassigned",
        }
      : EMPTY_FORM
  );
  const [note, setNote] = useState({ author: "", body: "" });
  const [submitting, setSubmitting] = useState(false);
  const [noteSubmitting, setNoteSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.title.trim() || !form.description.trim() || !form.service.trim()) {
      setError("Title, service, and description are required.");
      return;
    }

    setSubmitting(true);
    try {
      await onSave(form, incident?._id);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleNoteSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!note.author.trim() || !note.body.trim()) {
      setError("Both author and note text are required.");
      return;
    }

    setNoteSubmitting(true);
    try {
      await onAddNote(incident._id, {
        author: note.author.trim(),
        body: note.body.trim(),
      });
      setNote({ author: "", body: "" });
    } catch (err) {
      setError(err.message);
    } finally {
      setNoteSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-header">
          <h2>{isEditing ? "Edit Incident" : "Log New Incident"}</h2>
          <button type="button" className="btn btn-icon" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="banner-error" role="alert">
            <span>{error}</span>
          </div>
        )}

        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="inc-title">Title *</label>
            <input
              id="inc-title"
              className="input"
              maxLength={120}
              placeholder="e.g., Auth token timeout on checkout"
              value={form.title}
              onChange={(e) => handleField("title", e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="field">
              <label htmlFor="inc-service">Service *</label>
              <input
                id="inc-service"
                className="input"
                maxLength={60}
                placeholder="e.g., auth-api"
                value={form.service}
                onChange={(e) => handleField("service", e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="inc-assignee">Assignee</label>
              <input
                id="inc-assignee"
                className="input"
                maxLength={60}
                placeholder="Unassigned"
                value={form.assignee}
                onChange={(e) => handleField("assignee", e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="field">
              <label htmlFor="inc-severity">Severity</label>
              <select
                id="inc-severity"
                className="select"
                value={form.severity}
                onChange={(e) => handleField("severity", e.target.value)}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="inc-status">Status</label>
              <select
                id="inc-status"
                className="select"
                value={form.status}
                onChange={(e) => handleField("status", e.target.value)}
              >
                <option value="open">Open</option>
                <option value="investigating">Investigating</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="inc-description">Description *</label>
            <textarea
              id="inc-description"
              className="textarea"
              maxLength={1000}
              placeholder="Summarize impact, symptoms, and reproduction steps..."
              value={form.description}
              onChange={(e) => handleField("description", e.target.value)}
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Saving..." : isEditing ? "Save Changes" : "Create Incident"}
            </button>
          </div>
        </form>

        {isEditing && (
          <div className="notes-section">
            <h3>Triage Notes ({incident.notes?.length || 0})</h3>

            {incident.notes?.length > 0 && (
              <div className="note-list">
                {incident.notes.map((item, idx) => (
                  <div key={`${item.createdAt}-${idx}`} className="note-item">
                    <div className="note-meta">
                      <strong>{item.author}</strong>
                      <span>
                        {new Date(item.createdAt).toLocaleString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p>{item.body}</p>
                  </div>
                ))}
              </div>
            )}

            <form className="form-grid" onSubmit={handleNoteSubmit}>
              <div className="form-row">
                <input
                  className="input"
                  maxLength={60}
                  placeholder="Your name"
                  value={note.author}
                  onChange={(e) => setNote((p) => ({ ...p, author: e.target.value }))}
                />
                <input
                  className="input"
                  maxLength={500}
                  placeholder="Add an update or root-cause note..."
                  value={note.body}
                  onChange={(e) => setNote((p) => ({ ...p, body: e.target.value }))}
                />
              </div>
              <div>
                <button type="submit" className="btn btn-secondary" disabled={noteSubmitting}>
                  {noteSubmitting ? "Adding..." : "Add Note"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}