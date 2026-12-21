const express = require("express");
const {
  getStats,
  listIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  addNote,
  deleteIncident,
} = require("../controllers/incident");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// Public read routes
router.get("/stats", getStats);
router.get("/", listIncidents);
router.get("/:id", getIncidentById);

// Protected write routes
router.post("/", requireAuth, createIncident);
router.patch("/:id", requireAuth, updateIncident);
router.post("/:id/notes", requireAuth, addNote);
router.delete("/:id", requireAuth, deleteIncident);

module.exports = router;