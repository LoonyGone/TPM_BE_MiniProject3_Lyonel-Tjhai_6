const multer = require("multer");

function errorHandler(err, req, res, next) {
  console.error("Error:", err.message);

  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: `Upload error: ${err.message}` });
  }

  if (err.code === "P2002") {
    return res.status(409).json({ error: "Duplicate value: record already exists." });
  }

  if (err.code === "P2025") {
    return res.status(404).json({ error: "Record not found." });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    error: err.message || "Internal server error",
  });
}

module.exports = errorHandler;