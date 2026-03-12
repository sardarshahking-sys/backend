// ===============================
// PYO Backend - routes/cabinet.routes.js
// Cabinet Routes
// ===============================

const express = require("express");
const router = express.Router();

// Controllers
const {
  getAllCabinets,
  getAllCabinetsAdmin,
  getCabinetById,
  getCabinetByIdAdmin,
  createCabinet,
  updateCabinet,
  deleteCabinet,
  toggleCabinetStatus,
} = require("../controllers/cabinet.controller");

// Middlewares
const { protect } = require("../middlewares/auth.middleware");
const { adminOnly } = require("../middlewares/role.middleware");
const {
  uploadCabinetPhoto,
} = require("../middlewares/upload.middleware");

// ===============================
// Public Routes
// ===============================

// GET /api/cabinet
// Get all active cabinets (public - limited fields)
router.get("/", getAllCabinets);

// GET /api/cabinet/:id
// Get single cabinet (public - limited fields)
router.get("/:id", getCabinetById);

// ===============================
// Admin Only Routes
// ===============================

// GET /api/cabinet/admin/all
// Get all cabinets (admin - full details)
router.get(
  "/admin/all",
  protect,
  adminOnly,
  getAllCabinetsAdmin
);

// GET /api/cabinet/admin/:id
// Get single cabinet full details (admin)
router.get(
  "/admin/:id",
  protect,
  adminOnly,
  getCabinetByIdAdmin
);

// POST /api/cabinet
// Create cabinet member (admin)
router.post(
  "/",
  protect,
  adminOnly,
  uploadCabinetPhoto,
  createCabinet
);

// PUT /api/cabinet/:id
// Update cabinet member (admin)
router.put(
  "/:id",
  protect,
  adminOnly,
  uploadCabinetPhoto,
  updateCabinet
);

// DELETE /api/cabinet/:id
// Delete cabinet member (admin)
router.delete("/:id", protect, adminOnly, deleteCabinet);

// PUT /api/cabinet/:id/toggle-status
// Toggle active status (admin)
router.put(
  "/:id/toggle-status",
  protect,
  adminOnly,
  toggleCabinetStatus
);

module.exports = router;