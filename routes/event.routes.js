// ===============================
// PYO Backend - routes/event.routes.js
// Event Routes
// ===============================

const express = require("express");
const router = express.Router();

// Controllers
const {
  getAllEvents,
  getAllEventsAdmin,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
} = require("../controllers/event.controller");

// Middlewares
const { protect } = require("../middlewares/auth.middleware");
const { adminOnly } = require("../middlewares/role.middleware");
const {
  uploadEventImage,
} = require("../middlewares/upload.middleware");

// ===============================
// Public Routes
// ===============================

// GET /api/events
// Get all published events (public)
router.get("/", getAllEvents);

// GET /api/events/:id
// Get single event (public)
router.get("/:id", getEventById);

// ===============================
// Admin Only Routes
// ===============================

// GET /api/events/admin/all
// Get all events including unpublished (admin)
router.get(
  "/admin/all",
  protect,
  adminOnly,
  getAllEventsAdmin
);

// POST /api/events
// Create event (admin)
router.post(
  "/",
  protect,
  adminOnly,
  uploadEventImage,
  createEvent
);

// PUT /api/events/:id
// Update event (admin)
router.put(
  "/:id",
  protect,
  adminOnly,
  uploadEventImage,
  updateEvent
);

// DELETE /api/events/:id
// Delete event (admin)
router.delete("/:id", protect, adminOnly, deleteEvent);

// Public routes
router.get("/", getAllEvents);
router.get("/:id", getEventById);


module.exports = router;