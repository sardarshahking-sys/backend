// ===============================
// PYO Backend - routes/donation.routes.js
// Donation Routes
// ===============================

const express = require("express");
const router = express.Router();

// Controllers
const {
  getAllDonations,
  getDonationById,
  createDonation,
  updateDonation,
  deleteDonation,
  getCabinetDonations,
} = require("../controllers/donation.controller");

// Middlewares
const { protect } = require("../middlewares/auth.middleware");
const {
  adminOnly,
  cabinetAndAdmin,
  cabinetOwnData,
} = require("../middlewares/role.middleware");
const {
  uploadDonationProof,
} = require("../middlewares/upload.middleware");

// ===============================
// Admin Only Routes
// ===============================

// GET /api/donations
// Get all donations (admin)
router.get("/", protect, adminOnly, getAllDonations);

// GET /api/donations/:id
// Get single donation (admin)
router.get("/:id", protect, adminOnly, getDonationById);

// POST /api/donations
// Create donation (admin only)
router.post(
  "/",
  protect,
  adminOnly,
  uploadDonationProof,
  createDonation
);

// PUT /api/donations/:id
// Update donation (admin)
router.put(
  "/:id",
  protect,
  adminOnly,
  uploadDonationProof,
  updateDonation
);

// DELETE /api/donations/:id
// Delete donation (admin)
router.delete("/:id", protect, adminOnly, deleteDonation);

// ===============================
// Cabinet + Admin Routes
// ===============================

// GET /api/donations/cabinet/:cabinetId
// Get cabinet donations (cabinet sees own, admin sees all)
router.get(
  "/cabinet/:cabinetId",
  protect,
  cabinetAndAdmin,
  cabinetOwnData,
  getCabinetDonations
);

module.exports = router;