// ===============================
// PYO Backend - controllers/donation.controller.js
// Donation CRUD (Admin Only)
// ===============================

const asyncHandler = require("express-async-handler");
const Donation = require("../models/Donation.model");
const Cabinet = require("../models/Cabinet.model");
const { successResponse } = require("../utils/apiResponse");
const { badRequest, notFound } = require("../utils/errorHandler");

// ===============================
// @desc    Get All Donations
// @route   GET /api/donations
// @access  Private (Admin)
// ===============================
const getAllDonations = asyncHandler(async (req, res, next) => {
  const {
    donorType,
    paymentMethod,
    status,
    month,
    year,
    cabinetId,
    page = 1,
    limit = 10,
  } = req.query;

  // Filter
  const filter = {};
  if (donorType) filter.donorType = donorType;
  if (paymentMethod) filter.paymentMethod = paymentMethod;
  if (status) filter.status = status;
  if (month) filter.month = parseInt(month);
  if (year) filter.year = parseInt(year);
  if (cabinetId) filter.cabinetId = cabinetId;

  // Pagination
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  // Total count
  const total = await Donation.countDocuments(filter);

  // Donations
  const donations = await Donation.find(filter)
    .populate("cabinetId", "fullName position village")
    .populate("createdBy", "name email")
    .populate("paymentAccountId", "type title accountNumber")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum);

  successResponse(
    res,
    200,
    "Donations fetched successfully.",
    donations,
    {
      count: donations.length,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    }
  );
});

// ===============================
// @desc    Get Single Donation
// @route   GET /api/donations/:id
// @access  Private (Admin)
// ===============================
const getDonationById = asyncHandler(async (req, res, next) => {
  const donation = await Donation.findById(req.params.id)
    .populate("cabinetId", "fullName position village phone")
    .populate("createdBy", "name email")
    .populate("paymentAccountId", "type title accountNumber bankName");

  if (!donation) {
    return next(notFound("Donation not found."));
  }

  successResponse(
    res,
    200,
    "Donation fetched successfully.",
    donation
  );
});

// ===============================
// @desc    Create Donation (Admin Only)
// @route   POST /api/donations
// @access  Private (Admin)
// ===============================
const createDonation = asyncHandler(async (req, res, next) => {
  const {
    donorType,
    cabinetId,
    donorName,
    donorPhone,
    amount,
    month,
    year,
    paymentMethod,
    paymentAccountId,
    referenceNo,
    proofImage,
    purpose,
    date,
    notes,
  } = req.body;

  // Required fields
  if (!donorType || !amount || !paymentMethod) {
    return next(
      badRequest("Donor type, amount and payment method are required.")
    );
  }

  // Cabinet donation validation
  if (donorType === "CABINET") {
    if (!cabinetId) {
      return next(
        badRequest("Cabinet member is required for cabinet donation.")
      );
    }
    if (!month || !year) {
      return next(
        badRequest("Month and year are required for cabinet donation.")
      );
    }

    // Cabinet exist check
    const cabinet = await Cabinet.findById(cabinetId);
    if (!cabinet) {
      return next(notFound("Cabinet member not found."));
    }
  }

  // External donation validation
  if (donorType === "EXTERNAL" && !donorName) {
    return next(
      badRequest("Donor name is required for external donation.")
    );
  }

  // Create donation
  const donation = await Donation.create({
    donorType,
    cabinetId: donorType === "CABINET" ? cabinetId : null,
    donorName: donorType === "EXTERNAL" ? donorName : null,
    donorPhone: donorPhone || null,
    amount: parseFloat(amount),
    month: month ? parseInt(month) : null,
    year: year ? parseInt(year) : null,
    paymentMethod,
    paymentAccountId: paymentAccountId || null,
    referenceNo: referenceNo || null,
    proofImage: proofImage || null,
    purpose: purpose || "Monthly Contribution",
    date: date || Date.now(),
    status: "VERIFIED",
    notes: notes || null,
    createdBy: req.user.id,
  });

  // Populate before response
  const populatedDonation = await Donation.findById(donation._id)
    .populate("cabinetId", "fullName position village")
    .populate("createdBy", "name email")
    .populate("paymentAccountId", "type title accountNumber");

  successResponse(
    res,
    201,
    "Donation created successfully.",
    populatedDonation
  );
});

// ===============================
// @desc    Update Donation
// @route   PUT /api/donations/:id
// @access  Private (Admin)
// ===============================
const updateDonation = asyncHandler(async (req, res, next) => {
  let donation = await Donation.findById(req.params.id);

  if (!donation) {
    return next(notFound("Donation not found."));
  }

  donation = await Donation.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  )
    .populate("cabinetId", "fullName position village")
    .populate("createdBy", "name email");

  successResponse(
    res,
    200,
    "Donation updated successfully.",
    donation
  );
});

// ===============================
// @desc    Delete Donation
// @route   DELETE /api/donations/:id
// @access  Private (Admin)
// ===============================
const deleteDonation = asyncHandler(async (req, res, next) => {
  const donation = await Donation.findById(req.params.id);

  if (!donation) {
    return next(notFound("Donation not found."));
  }

  await Donation.findByIdAndDelete(req.params.id);

  successResponse(res, 200, "Donation deleted successfully.");
});

// ===============================
// @desc    Get Cabinet Donations
// @route   GET /api/donations/cabinet/:cabinetId
// @access  Private (Admin + Cabinet)
// ===============================
const getCabinetDonations = asyncHandler(async (req, res, next) => {
  const { year } = req.query;
  const { cabinetId } = req.params;

  const filter = {
    cabinetId,
    donorType: "CABINET",
    status: "VERIFIED",
  };

  if (year) filter.year = parseInt(year);

  const donations = await Donation.find(filter)
    .populate("cabinetId", "fullName position")
    .populate("paymentAccountId", "type title accountNumber")
    .sort({ year: -1, month: -1 });

  successResponse(
    res,
    200,
    "Cabinet donations fetched successfully.",
    donations,
    { count: donations.length }
  );
});

module.exports = {
  getAllDonations,
  getDonationById,
  createDonation,
  updateDonation,
  deleteDonation,
  getCabinetDonations,
};