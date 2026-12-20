const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/authMiddleware");
const upload = require("../middlewares/upload");
const {
  getVehicleTypes,
  getLogs,
  createLog,
  updateLog,
  deleteLog,
} = require("../controllers/parkingController");

router.get("/vehicle-types", getVehicleTypes);
router.get("/logs", getLogs);

router.post("/logs", authMiddleware, upload.single("image"), createLog);
router.put("/logs/:id", authMiddleware, upload.single("image"), updateLog);
router.delete("/logs/:id", authMiddleware, deleteLog);

module.exports = router;