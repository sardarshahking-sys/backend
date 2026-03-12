// ===============================
// PYO Backend - controllers/report.controller.js
// Reports & Statistics
// ===============================

const asyncHandler = require("express-async-handler");
const {
  getTotalSummary,
  getMonthlyReport,
  getPublicMonthlySummary,
  getPaymentMethodSummary,
  getYearlyGraphData,
  getCabinetOwnReport,
} = require("../utils/calculateReport");
const { successResponse } = require("../utils/apiResponse");
const { badRequest } = require("../utils/errorHandler");

// ===============================
// @desc    Get Total Summary (Public Safe)
// @route   GET /api/reports/summary
// @access  Public
// ===============================
const getTotalSummaryReport = asyncHandler(async (req, res, next) => {
  const summary = await getTotalSummary();

  successResponse(
    res,
    200,
    "Summary fetched successfully.",
    summary
  );
});

// ===============================
// @desc    Get Public Monthly Summary
// @route   GET /api/reports/monthly-public?month=&year=
// @access  Public
// ===============================
const getPublicMonthlyReport = asyncHandler(async (req, res, next) => {
  const { month, year } = req.query;

  if (!month || !year) {
    return next(badRequest("Month and year are required."));
  }

  const summary = await getPublicMonthlySummary(month, year);

  successResponse(
    res,
    200,
    "Monthly summary fetched successfully.",
    summary
  );
});

// ===============================
// @desc    Get Full Monthly Report (Admin)
// @route   GET /api/reports/monthly?month=&year=
// @access  Private (Admin)
// ===============================
const getFullMonthlyReport = asyncHandler(async (req, res, next) => {
  const { month, year } = req.query;

  if (!month || !year) {
    return next(badRequest("Month and year are required."));
  }

  const report = await getMonthlyReport(month, year);

  successResponse(
    res,
    200,
    "Monthly report fetched successfully.",
    report
  );
});

// ===============================
// @desc    Get Yearly Graph Data (Admin)
// @route   GET /api/reports/yearly?year=
// @access  Private (Admin)
// ===============================
const getYearlyReport = asyncHandler(async (req, res, next) => {
  const { year } = req.query;

  if (!year) {
    return next(badRequest("Year is required."));
  }

  const graphData = await getYearlyGraphData(year);

  successResponse(
    res,
    200,
    "Yearly graph data fetched successfully.",
    graphData
  );
});

// ===============================
// @desc    Get Payment Method Summary (Admin)
// @route   GET /api/reports/payment-methods
// @access  Private (Admin)
// ===============================
const getPaymentMethodReport = asyncHandler(async (req, res, next) => {
  const summary = await getPaymentMethodSummary();

  successResponse(
    res,
    200,
    "Payment method summary fetched successfully.",
    summary
  );
});

// ===============================
// @desc    Get Cabinet Own Report
// @route   GET /api/reports/cabinet/my-report?year=
// @access  Private (Cabinet + Admin)
// ===============================
const getCabinetReport = asyncHandler(async (req, res, next) => {
  const { year } = req.query;

  if (!year) {
    return next(badRequest("Year is required."));
  }

  // Cabinet ID
  let cabinetId;

  // Admin kisi bhi cabinet ka report dekh sakta hai
  if (req.user.role === "super_admin") {
    cabinetId = req.query.cabinetId;
    if (!cabinetId) {
      return next(badRequest("Cabinet ID is required for admin."));
    }
  } else {
    // Cabinet member sirf apna
    cabinetId = req.user.cabinetId;
    if (!cabinetId) {
      return next(
        badRequest("Cabinet profile not linked to your account.")
      );
    }
  }

  const report = await getCabinetOwnReport(cabinetId, year);

  successResponse(
    res,
    200,
    "Cabinet report fetched successfully.",
    report
  );
});

// ===============================
// @desc    Get Dashboard Stats (Admin)
// @route   GET /api/reports/dashboard
// @access  Private (Admin)
// ===============================
const getDashboardStats = asyncHandler(async (req, res, next) => {
  const Donation = require("../models/Donation.model");
  const Cabinet = require("../models/Cabinet.model");
  const Member = require("../models/Member.model");
  const Event = require("../models/Event.model");

  // Current month & year
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  // Parallel queries
  const [
    totalDonations,
    totalCabinets,
    totalMembers,
    pendingMembers,
    totalEvents,
    currentMonthSummary,
    totalSummary,
  ] = await Promise.all([
    Donation.countDocuments({ status: "VERIFIED" }),
    Cabinet.countDocuments({ isActive: true }),
    Member.countDocuments(),
    Member.countDocuments({ status: "PENDING" }),
    Event.countDocuments({ isPublished: true }),
    getPublicMonthlySummary(currentMonth, currentYear),
    getTotalSummary(),
  ]);

  successResponse(res, 200, "Dashboard stats fetched successfully.", {
    totalDonations,
    totalCabinets,
    totalMembers,
    pendingMembers,
    totalEvents,
    currentMonth: {
      month: currentMonth,
      year: currentYear,
      ...currentMonthSummary,
    },
    overall: totalSummary,
  });
});

module.exports = {
  getTotalSummaryReport,
  getPublicMonthlyReport,
  getFullMonthlyReport,
  getYearlyReport,
  getPaymentMethodReport,
  getCabinetReport,
  getDashboardStats,
};