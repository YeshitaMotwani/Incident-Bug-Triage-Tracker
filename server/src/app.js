const incidentRoutes = require("./routes/incident");
const errorHandler = require("./middleware/errorHandler");
const authRoutes = require("./routes/auth");
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});
app.use("/api/auth", authRoutes);
app.use("/api/incidents", incidentRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});
app.use(errorHandler);
module.exports = app;
