// ===============================
// PYO Backend - controllers/cabinet.controller.js
// Cabinet CRUD
// ===============================

const asyncHandler = require("express-async-handler");
const Cabinet = require("../models/Cabinet.model");
const { successResponse, errorResponse } = require("../utils/apiResponse");
const { badRequest, notFound } = require("../utils/errorHandler");
const { deleteFromCloudinary } = require("../middlewares/upload.middleware");

// ===============================
// @desc    Get All Cabinets (Public)
// @route   GET /api/cabinet
// @access  Public
// ===============================
const getAllCabinets = asyncHandler(async (req, res, next) => {
  const { isActive, search } = req.query;
  const filter = {};

  if (isActive !== undefined) {
    filter.isActive = isActive === "true";
  } else {
    filter.isActive = true;
  }

  if (search) {
    filter.$or = [
      { fullName: { $regex: search, $options: "i" } },
      { position: { $regex: search, $options: "i" } },
      { village: { $regex: search, $options: "i" } },
    ];
  }

  const cabinets = await Cabinet.find(filter)
    .select("fullName position village photo bio isActive displayOrder joinDate")
    .sort({ displayOrder: 1, createdAt: 1 });

  successResponse(res, 200, "Cabinets fetched successfully.", cabinets, { count: cabinets.length });
});

// ===============================
// @desc    Get All Cabinets (Admin - Full Details)
// @route   GET /api/cabinet/admin/all
// @access  Private (Admin)
// ===============================
const getAllCabinetsAdmin = asyncHandler(async (req, res, next) => {
  const { isActive, search } = req.query;
  const filter = {};

  if (isActive !== undefined) {
    filter.isActive = isActive === "true";
  }

  if (search) {
    filter.$or = [
      { fullName: { $regex: search, $options: "i" } },
      { position: { $regex: search, $options: "i" } },
      { village: { $regex: search, $options: "i" } },
      { phone: { $regex: search, $options: "i" } },
    ];
  }

  const cabinets = await Cabinet.find(filter).sort({ displayOrder: 1, createdAt: 1 });
  successResponse(res, 200, "All cabinets fetched successfully.", cabinets, { count: cabinets.length });
});

// ===============================
// @desc    Get Single Cabinet
// @route   GET /api/cabinet/:id
// @access  Public
// ===============================
const getCabinetById = asyncHandler(async (req, res, next) => {
  const cabinet = await Cabinet.findById(req.params.id).select(
    "fullName position village photo bio education skills joinDate isActive displayOrder"
  );

  if (!cabinet) return next(notFound("Cabinet member not found."));
  successResponse(res, 200, "Cabinet member fetched successfully.", cabinet);
});

// ===============================
// @desc    Get Single Cabinet Full (Admin)
// @route   GET /api/cabinet/admin/:id
// @access  Private (Admin)
// ===============================
const getCabinetByIdAdmin = asyncHandler(async (req, res, next) => {
  const cabinet = await Cabinet.findById(req.params.id);
  if (!cabinet) return next(notFound("Cabinet member not found."));
  successResponse(res, 200, "Cabinet member fetched successfully.", cabinet);
});

// ===============================
// @desc    Create Cabinet Member
// @route   POST /api/cabinet
// @access  Private (Admin)
// ===============================
const createCabinet = asyncHandler(async (req, res, next) => {
  const {
    fullName, fatherName, position, phone, whatsapp, email,
    village, address, cnic, education, skills, bio,
    joinDate, monthlyContributionAmount, isActive, displayOrder,
  } = req.body;

  // IMPORTANT: Middleware se aanay wali photo set karna
  const photo = req.body.photo || "default-cabinet.png";

  if (!fullName || !fatherName || !position || !phone || !village) {
    return next(badRequest("Full name, father name, position, phone and village are required."));
  }

  const cabinet = await Cabinet.create({
    fullName, fatherName, position, phone, whatsapp: whatsapp || null,
    email: email || null, village, address: address || null,
    cnic: cnic || null, education: education || null,
    skills: skills || [], bio: bio || null,
    photo, // Photo explicitly save ki
    joinDate: joinDate || Date.now(),
    monthlyContributionAmount: monthlyContributionAmount || 0,
    isActive: isActive !== undefined ? isActive : true,
    displayOrder: displayOrder || 0,
  });

  successResponse(res, 201, "Cabinet member created successfully.", cabinet);
});

// ===============================
// @desc    Update Cabinet Member
// @route   PUT /api/cabinet/:id
// @access  Private (Admin)
// ===============================
const updateCabinet = asyncHandler(async (req, res, next) => {
  let cabinet = await Cabinet.findById(req.params.id);

  if (!cabinet) {
    return next(notFound("Cabinet member not found."));
  }

  // Purana data copy karein
  const updateData = { ...req.body };

  // Agar naya photo upload hua hai middleware ke zariye, to usay explicitly assign karein
  if (req.body.photo) {
    updateData.photo = req.body.photo;
  }

  cabinet = await Cabinet.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  });

  successResponse(res, 200, "Cabinet member updated successfully.", cabinet);
});

// ===============================
// @desc    Delete Cabinet Member
// @route   DELETE /api/cabinet/:id
// @access  Private (Admin)
// ===============================
const deleteCabinet = asyncHandler(async (req, res, next) => {
  const cabinet = await Cabinet.findById(req.params.id);

  if (!cabinet) {
    return next(notFound("Cabinet member not found."));
  }

  // Delete photo from cloudinary
  if (cabinet.photo && cabinet.photo !== "default-cabinet.png") {
    // Note: Agar aap public_id DB me store nahi kar rahe, tou delete function error de sakta hai.
    // Hum assuming function safe tareeqay se likha hua hai ya URL se publicId nikal raha hai.
    await deleteFromCloudinary(cabinet.photo);
  }

  await Cabinet.findByIdAndDelete(req.params.id);

  successResponse(res, 200, "Cabinet member deleted successfully.");
});

// ===============================
// @desc    Toggle Cabinet Active Status
// @route   PUT /api/cabinet/:id/toggle-status
// @access  Private (Admin)
// ===============================
const toggleCabinetStatus = asyncHandler(async (req, res, next) => {
  const cabinet = await Cabinet.findById(req.params.id);

  if (!cabinet) {
    return next(notFound("Cabinet member not found."));
  }

  cabinet.isActive = !cabinet.isActive;
  await cabinet.save();

  successResponse(res, 200, `Cabinet member ${cabinet.isActive ? "activated" : "deactivated"} successfully.`, cabinet);
});

module.exports = {
  getAllCabinets,
  getAllCabinetsAdmin,
  getCabinetById,
  getCabinetByIdAdmin,
  createCabinet,
  updateCabinet,
  deleteCabinet,
  toggleCabinetStatus,
};