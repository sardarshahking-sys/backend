// ===============================
// PYO Backend - routes/payment.routes.js
// Payment Account Routes
// ===============================

const express = require("express");
const router = express.Router();

// Controllers
const {
  getAllPaymentAccounts,
  getAllPaymentAccountsAdmin,
  getPaymentAccountById,
  createPaymentAccount,
  updatePaymentAccount,
  deletePaymentAccount,
} = require("../controllers/payment.controller");

// Middlewares
const { protect } = require("../middlewares/auth.middleware");
const { adminOnly } = require("../middlewares/role.middleware");
const {
  uploadQRImage,
} = require("../middlewares/upload.middleware");

// ===============================
// Public Routes
// ===============================

// GET /api/payment-accounts
// Get all active payment accounts (public)
router.get("/", getAllPaymentAccounts);

// ===============================
// Admin Only Routes
// ===============================

// GET /api/payment-accounts/admin/all
// Get all payment accounts (admin)
router.get(
  "/admin/all",
  protect,
  adminOnly,
  getAllPaymentAccountsAdmin
);

// GET /api/payment-accounts/:id
// Get single payment account (admin)
router.get(
  "/:id",
  protect,
  adminOnly,
  getPaymentAccountById
);

// POST /api/payment-accounts
// Create payment account (admin)
router.post(
  "/",
  protect,
  adminOnly,
  uploadQRImage,
  createPaymentAccount
);

// PUT /api/payment-accounts/:id
// Update payment account (admin)
router.put(
  "/:id",
  protect,
  adminOnly,
  uploadQRImage,
  updatePaymentAccount
);

// DELETE /api/payment-accounts/:id
// Delete payment account (admin)
router.delete(
  "/:id",
  protect,
  adminOnly,
  deletePaymentAccount
);

module.exports = router;