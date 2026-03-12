// ===============================
// PYO Backend - routes/report.routes.js
// Report Routes
// ===============================

const express = require("express");
const router = express.Router();

// Controllers
const {
  getTotalSummaryReport,
  getPublicMonthlyReport,
  getFullMonthlyReport,
  getYearlyReport,
  getPaymentMethodReport,
  getCabinetReport,
  getDashboardStats,
} = require("../controllers/report.controller");

// Middlewares
const { protect } = require("../middlewares/auth.middleware");
const {
  adminOnly,
  cabinetAndAdmin,
} = require("../middlewares/role.middleware");

// ===============================
// Public Routes
// ===============================

// GET /api/reports/summary
// Total summary (public safe)
router.get("/summary", getTotalSummaryReport);

// GET /api/reports/monthly-public?month=&year=
// Monthly summary (public safe - no names)
router.get("/monthly-public", getPublicMonthlyReport);

// ===============================
// Cabinet + Admin Routes
// ===============================

// GET /api/reports/cabinet/my-report?year=&cabinetId=
// Cabinet own report
router.get(
  "/cabinet/my-report",
  protect,
  cabinetAndAdmin,
  getCabinetReport
);

// ===============================
// Admin Only Routes
// ===============================

// GET /api/reports/monthly?month=&year=
// Full monthly report with paid/unpaid (admin)
router.get(
  "/monthly",
  protect,
  adminOnly,
  getFullMonthlyReport
);

// GET /api/reports/yearly?year=
// Yearly graph data (admin)
router.get(
  "/yearly",
  protect,
  adminOnly,
  getYearlyReport
);

// GET /api/reports/payment-methods
// Payment method summary (admin)
router.get(
  "/payment-methods",
  protect,
  adminOnly,
  getPaymentMethodReport
);

// GET /api/reports/dashboard
// Dashboard stats (admin)
router.get(
  "/dashboard",
  protect,
  adminOnly,
  getDashboardStats
);

module.exports = router;