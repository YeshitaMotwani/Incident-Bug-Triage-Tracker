const { ZodError } = require("zod");

const errorHandler = (err, req, res, _next) => {
  // Zod v4 validation error
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "Validation failed",
      details: err.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  // Invalid MongoDB ObjectId
  if (err.name === "CastError" && err.kind === "ObjectId") {
    return res.status(400).json({ error: "Invalid incident ID format" });
  }

  // Mongoose schema validation error
  if (err.name === "ValidationError") {
    return res.status(400).json({
      error: "Database validation failed",
      details: Object.values(err.errors).map((e) => ({
        field: e.path,
        message: e.message,
      })),
    });
  }

  // Malformed JSON body
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON payload" });
  }

  console.error("Unhandled error:", err);
  return res.status(err.statusCode || 500).json({
    error: err.statusCode ? err.message : "Internal server error",
  });
};

module.exports = errorHandler;