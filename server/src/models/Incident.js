const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
  {
    author: { type: String, required: true, trim: true, maxlength: 60 },
    body: { type: String, required: true, trim: true, maxlength: 500 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const incidentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    service: { type: String, required: true, trim: true, maxlength: 60 },
    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
      required: true,
    },
    status: {
      type: String,
      enum: ["open", "investigating", "resolved"],
      default: "open",
      required: true,
    },
    assignee: { type: String, trim: true, maxlength: 60, default: "Unassigned" },
    notes: [noteSchema],
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

incidentSchema.index({ status: 1 });
incidentSchema.index({ severity: 1 });
incidentSchema.index({ service: 1 });

module.exports = mongoose.model("Incident", incidentSchema);
