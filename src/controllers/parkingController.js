const fs = require("fs");
const path = require("path");
const prisma = require("../utils/prismaClient");

// Helper to safely delete an uploaded image from disk
function deleteUploadedFile(filePathOrName) {
  if (!filePathOrName) return;
  const fullPath = path.isAbsolute(filePathOrName)
    ? filePathOrName
    : path.join(__dirname, "../../uploads", path.basename(filePathOrName));

  fs.unlink(fullPath, (err) => {
    if (err && err.code !== "ENOENT") {
      console.warn(`Could not delete file ${fullPath}: ${err.message}`);
    }
  });
}

// Same 3-tier fee calculation using DB rates
function calculateFee(vehicleType, hours) {
  let finalPrice = 0;
  for (let i = 1; i <= hours; i++) {
    if (i <= 2) {
      finalPrice = vehicleType.baseRate;
    } else if (i <= 12) {
      finalPrice += vehicleType.baseRate;
    } else {
      finalPrice += vehicleType.overtimeRate;
    }
  }
  return finalPrice;
}

// GET /api/vehicle-types
async function getVehicleTypes(req, res, next) {
  try {
    const types = await prisma.vehicleType.findMany({
      orderBy: { id: "asc" },
    });
    res.json(types);
  } catch (err) {
    next(err);
  }
}

// GET /api/logs
async function getLogs(req, res, next) {
  try {
    const logs = await prisma.parkingLog.findMany({
      include: {
        vehicleType: true,
        user: { select: { id: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json(logs);
  } catch (err) {
    next(err);
  }
}

// POST /api/logs
async function createLog(req, res, next) {
  try {
    const { plate, vehicleType, hours } = req.body;
    const numericHours = Number(hours);

    if (!plate || !vehicleType || !numericHours || numericHours <= 0) {
      if (req.file) deleteUploadedFile(req.file.path);
      return res.status(400).json({ error: "plate, vehicleType, and positive hours are required." });
    }

    const typeRecord = await prisma.vehicleType.findUnique({
      where: { name: vehicleType.trim().toLowerCase() },
    });

    if (!typeRecord) {
      if (req.file) deleteUploadedFile(req.file.path);
      return res.status(404).json({ error: `Vehicle type '${vehicleType}' not found.` });
    }

    const fee = calculateFee(typeRecord, numericHours);
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const newLog = await prisma.parkingLog.create({
      data: {
        plate: plate.trim().toUpperCase(),
        hours: numericHours,
        fee,
        imageUrl,
        vehicleTypeId: typeRecord.id,
        userId: req.user.id,
      },
      include: {
        vehicleType: true,
        user: { select: { id: true, email: true } },
      },
    });

    res.status(201).json(newLog);
  } catch (err) {
    // Cleanup newly uploaded file if DB save fails
    if (req.file) deleteUploadedFile(req.file.path);
    next(err);
  }
}

// PUT /api/logs/:id
async function updateLog(req, res, next) {
  try {
    const logId = Number(req.params.id);
    if (isNaN(logId)) {
      if (req.file) deleteUploadedFile(req.file.path);
      return res.status(400).json({ error: "Invalid log ID." });
    }

    const existingLog = await prisma.parkingLog.findUnique({
      where: { id: logId },
      include: { vehicleType: true },
    });

    if (!existingLog) {
      if (req.file) deleteUploadedFile(req.file.path);
      return res.status(404).json({ error: "Parking log not found." });
    }

    // Ownership check (403 Forbidden)
    if (existingLog.userId !== req.user.id) {
      if (req.file) deleteUploadedFile(req.file.path);
      return res.status(403).json({ error: "Forbidden: you can only update your own parking logs." });
    }

    const updatedPlate = req.body.plate ? req.body.plate.trim().toUpperCase() : existingLog.plate;
    const updatedHours = req.body.hours !== undefined ? Number(req.body.hours) : existingLog.hours;

    if (!updatedHours || updatedHours <= 0) {
      if (req.file) deleteUploadedFile(req.file.path);
      return res.status(400).json({ error: "Hours must be a positive number." });
    }

    let typeRecord = existingLog.vehicleType;
    if (req.body.vehicleType) {
      typeRecord = await prisma.vehicleType.findUnique({
        where: { name: req.body.vehicleType.trim().toLowerCase() },
      });
      if (!typeRecord) {
        if (req.file) deleteUploadedFile(req.file.path);
        return res.status(404).json({ error: `Vehicle type '${req.body.vehicleType}' not found.` });
      }
    }

    const updatedFee = calculateFee(typeRecord, updatedHours);
    const newImageUrl = req.file ? `/uploads/${req.file.filename}` : existingLog.imageUrl;

    const updatedLog = await prisma.parkingLog.update({
      where: { id: logId },
      data: {
        plate: updatedPlate,
        hours: updatedHours,
        fee: updatedFee,
        vehicleTypeId: typeRecord.id,
        imageUrl: newImageUrl,
      },
      include: {
        vehicleType: true,
        user: { select: { id: true, email: true } },
      },
    });

    // Cleanup old image if a new one was uploaded
    if (req.file && existingLog.imageUrl) {
      deleteUploadedFile(existingLog.imageUrl);
    }

    res.json(updatedLog);
  } catch (err) {
    if (req.file) deleteUploadedFile(req.file.path);
    next(err);
  }
}

// DELETE /api/logs/:id
async function deleteLog(req, res, next) {
  try {
    const logId = Number(req.params.id);
    if (isNaN(logId)) {
      return res.status(400).json({ error: "Invalid log ID." });
    }

    const existingLog = await prisma.parkingLog.findUnique({
      where: { id: logId },
    });

    if (!existingLog) {
      return res.status(404).json({ error: "Parking log not found." });
    }

    // Ownership check (403 Forbidden)
    if (existingLog.userId !== req.user.id) {
      return res.status(403).json({ error: "Forbidden: you can only delete your own parking logs." });
    }

    await prisma.parkingLog.delete({
      where: { id: logId },
    });

    if (existingLog.imageUrl) {
      deleteUploadedFile(existingLog.imageUrl);
    }

    res.json({ message: "Parking log deleted successfully." });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getVehicleTypes,
  getLogs,
  createLog,
  updateLog,
  deleteLog,
};