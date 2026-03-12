// ===============================
// PYO Backend - routes/member.routes.js
// Member Routes
// ===============================

const express = require("express");
const router = express.Router();

// Controllers
const {
  registerMember,
  getAllMembers,
  getMemberById,
  approveMember,
  rejectMember,
  deleteMember,
  getMemberStats,
} = require("../controllers/member.controller");

// Middlewares
const { protect } = require("../middlewares/auth.middleware");
const { adminOnly } = require("../middlewares/role.middleware");
const {
  uploadMemberPhoto,
} = require("../middlewares/upload.middleware");

// ===============================
// Public Routes
// ===============================

// POST /api/members/register
// Register new member (public)
router.post(
  "/register",
  uploadMemberPhoto,
  registerMember
);

// ===============================
// Admin Only Routes
// ===============================

// GET /api/members
// Get all members (admin)
router.get("/", protect, adminOnly, getAllMembers);

// GET /api/members/stats
// Get member stats (admin)
router.get("/stats", protect, adminOnly, getMemberStats);

// GET /api/members/:id
// Get single member (admin)
router.get("/:id", protect, adminOnly, getMemberById);

// PUT /api/members/:id/approve
// Approve member (admin)
router.put(
  "/:id/approve",
  protect,
  adminOnly,
  approveMember
);

// PUT /api/members/:id/reject
// Reject member (admin)
router.put(
  "/:id/reject",
  protect,
  adminOnly,
  rejectMember
);

// DELETE /api/members/:id
// Delete member (admin)
router.delete(
  "/:id",
  protect,
  adminOnly,
  deleteMember
);

module.exports = router;