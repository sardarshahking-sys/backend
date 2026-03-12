// ===============================
// PYO Backend - routes/awareness.routes.js
// Awareness Routes
// ===============================

const express = require("express");
const router = express.Router();

// Controllers
const {
  getAllAwareness,
  getAwarenessById,
  createAwareness,
  updateAwareness,
  deleteAwareness,
} = require("../controllers/awareness.controller");

// Middlewares
const { protect } = require("../middlewares/auth.middleware");
const { adminOnly } = require("../middlewares/role.middleware");
const {
  uploadAwarenessImage,
} = require("../middlewares/upload.middleware");

// ===============================
// Public Routes
// ===============================

// GET /api/awareness
// Get all published awareness posts (public)
router.get("/", getAllAwareness);

// GET /api/awareness/:id
// Get single awareness post (public)
router.get("/:id", getAwarenessById);

// ===============================
// Admin Only Routes
// ===============================

// POST /api/awareness
// Create awareness post (admin)
router.post(
  "/",
  protect,
  adminOnly,
  uploadAwarenessImage,
  createAwareness
);

// PUT /api/awareness/:id
// Update awareness post (admin)
router.put(
  "/:id",
  protect,
  adminOnly,
  uploadAwarenessImage,
  updateAwareness
);

// DELETE /api/awareness/:id
// Delete awareness post (admin)
router.delete(
  "/:id",
  protect,
  adminOnly,
  deleteAwareness
);

module.exports = router;