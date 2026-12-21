const mongoose = require("mongoose");
const Incident = require("../models/Incident");
const {
  createIncidentSchema,
  updateIncidentSchema,
  addNoteSchema,
} = require("../validators/incident");

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/incidents/stats
// GET /api/incidents/stats
const getStats = async (req, res, next) => {
  try {
    const [summary] = await Incident.aggregate([
      {
        $facet: {
          byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
          byService: [
            { $group: { _id: "$service", count: { $sum: 1 } } },
            { $sort: { count: -1, _id: 1 } },
            { $limit: 6 },
          ],
          criticalActive: [
            { $match: { severity: "critical", status: { $ne: "resolved" } } },
            { $count: "count" },
          ],
          total: [{ $count: "count" }],
        },
      },
    ]);

    const stats = {
      total: summary.total[0]?.count || 0,
      open: 0,
      investigating: 0,
      resolved: 0,
      criticalActive: summary.criticalActive[0]?.count || 0,
      byService: summary.byService.map((item) => ({
        service: item._id,
        count: item.count,
      })),
    };

    for (const item of summary.byStatus) {
      if (item._id in stats) stats[item._id] = item.count;
    }

    res.json(stats);
  } catch (err) {
    next(err);
  }
};
// GET /api/incidents?q=&status=&severity=&service=&sort=
const listIncidents = async (req, res, next) => {
  try {
    const { q, status, severity, service, sort } = req.query;
    const filter = {};

    if (typeof status === "string" && status) filter.status = status;
    if (typeof severity === "string" && severity) filter.severity = severity;
    if (typeof service === "string" && service.trim()) {
      filter.service = new RegExp(`^${escapeRegex(service.trim())}$`, "i");
    }
    if (typeof q === "string" && q.trim()) {
      const regex = new RegExp(escapeRegex(q.trim()), "i");
      filter.$or = [
        { title: regex },
        { description: regex },
        { service: regex },
        { assignee: regex },
      ];
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      updated: { updatedAt: -1 },
    };
    const sortBy = sortOptions[sort] || { createdAt: -1 };

    const incidents = await Incident.find(filter).sort(sortBy).lean();
    res.json({ count: incidents.length, data: incidents });
  } catch (err) {
    next(err);
  }
};

// GET /api/incidents/:id
const getIncidentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid incident ID format" });
    }

    const incident = await Incident.findById(id).lean();
    if (!incident) {
      return res.status(404).json({ error: "Incident not found" });
    }

    res.json(incident);
  } catch (err) {
    next(err);
  }
};

// POST /api/incidents
const createIncident = async (req, res, next) => {
  try {
    const parsed = createIncidentSchema.parse(req.body);
    const payload = {
      ...parsed,
      resolvedAt: parsed.status === "resolved" ? new Date() : null,
    };

    const incident = await Incident.create(payload);
    res.status(201).json(incident);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/incidents/:id
const updateIncident = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid incident ID format" });
    }

    const parsed = updateIncidentSchema.parse(req.body);

    const existing = await Incident.findById(id);
    if (!existing) {
      return res.status(404).json({ error: "Incident not found" });
    }

    if (parsed.status === "resolved" && existing.status !== "resolved") {
      parsed.resolvedAt = new Date();
    } else if (
      parsed.status &&
      parsed.status !== "resolved" &&
      existing.status === "resolved"
    ) {
      parsed.resolvedAt = null;
    }

    const incident = await Incident.findByIdAndUpdate(id, parsed, {
      new: true,
      runValidators: true,
    });

    res.json(incident);
  } catch (err) {
    next(err);
  }
};

// POST /api/incidents/:id/notes
const addNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid incident ID format" });
    }

    const note = addNoteSchema.parse(req.body);
    const incident = await Incident.findByIdAndUpdate(
      id,
      { $push: { notes: note } },
      { new: true, runValidators: true }
    );

    if (!incident) {
      return res.status(404).json({ error: "Incident not found" });
    }

    res.status(201).json(incident);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/incidents/:id
const deleteIncident = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid incident ID format" });
    }

    const incident = await Incident.findByIdAndDelete(id);
    if (!incident) {
      return res.status(404).json({ error: "Incident not found" });
    }

    res.json({ message: "Incident deleted", id: incident._id });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getStats,
  listIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  addNote,
  deleteIncident,
};