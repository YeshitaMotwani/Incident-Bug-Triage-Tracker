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

const router = express.Router();

router.get("/stats", getStats);
router.get("/", listIncidents);
router.get("/:id", getIncidentById);
router.post("/", createIncident);
router.patch("/:id", updateIncident);
router.post("/:id/notes", addNote);
router.delete("/:id", deleteIncident);

module.exports = router;