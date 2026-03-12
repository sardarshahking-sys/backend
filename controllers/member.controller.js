// ===============================
// PYO Backend - controllers/member.controller.js
// Member Registration & Approval
// ===============================

const asyncHandler = require("express-async-handler");
const Member = require("../models/Member.model");
const { successResponse } = require("../utils/apiResponse");
const { badRequest, notFound } = require("../utils/errorHandler");

// ===============================
// @desc    Register New Member (Public)
// @route   POST /api/members/register
// @access  Public
// ===============================
const registerMember = asyncHandler(async (req, res, next) => {
  const {
    fullName,
    fatherName,
    phone,
    whatsapp,
    email,
    village,
    address,
    age,
    education,
    skills,
    reason,
    photo,
  } = req.body;

  // Required fields
  if (!fullName || !fatherName || !phone || !village) {
    return next(
      badRequest(
        "Full name, father name, phone and village are required."
      )
    );
  }

  // Create member
  const member = await Member.create({
    fullName,
    fatherName,
    phone,
    whatsapp: whatsapp || null,
    email: email || null,
    village,
    address: address || null,
    age: age || null,
    education: education || null,
    skills: skills || [],
    reason: reason || null,
    photo: photo || null,
    status: "PENDING",
  });

  successResponse(
    res,
    201,
    "Registration submitted successfully. We will contact you soon.",
    {
      id: member._id,
      fullName: member.fullName,
      status: member.status,
      createdAt: member.createdAt,
    }
  );
});

// ===============================
// @desc    Get All Members (Admin)
// @route   GET /api/members
// @access  Private (Admin)
// ===============================
const getAllMembers = asyncHandler(async (req, res, next) => {
  const { status, search, village } = req.query;

  const filter = {};
  if (status) filter.status = status;
  if (village) filter.village = { $regex: village, $options: "i" };
  if (search) {
    filter.$or = [
      { fullName: { $regex: search, $options: "i" } },
      { fatherName: { $regex: search, $options: "i" } },
      { phone: { $regex: search, $options: "i" } },
      { village: { $regex: search, $options: "i" } },
    ];
  }

  const members = await Member.find(filter)
    .populate("reviewedBy", "name email")
    .sort({ createdAt: -1 });

  successResponse(
    res,
    200,
    "Members fetched successfully.",
    members,
    { count: members.length }
  );
});

// ===============================
// @desc    Get Single Member (Admin)
// @route   GET /api/members/:id
// @access  Private (Admin)
// ===============================
const getMemberById = asyncHandler(async (req, res, next) => {
  const member = await Member.findById(req.params.id).populate(
    "reviewedBy",
    "name email"
  );

  if (!member) {
    return next(notFound("Member not found."));
  }

  successResponse(
    res,
    200,
    "Member fetched successfully.",
    member
  );
});

// ===============================
// @desc    Approve Member
// @route   PUT /api/members/:id/approve
// @access  Private (Admin)
// ===============================
const approveMember = asyncHandler(async (req, res, next) => {
  const member = await Member.findById(req.params.id);

  if (!member) {
    return next(notFound("Member not found."));
  }

  if (member.status === "APPROVED") {
    return next(badRequest("Member is already approved."));
  }

  member.status = "APPROVED";
  member.reviewedBy = req.user.id;
  member.reviewedAt = Date.now();
  member.rejectionReason = null;
  await member.save();

  successResponse(
    res,
    200,
    "Member approved successfully.",
    member
  );
});

// ===============================
// @desc    Reject Member
// @route   PUT /api/members/:id/reject
// @access  Private (Admin)
// ===============================
const rejectMember = asyncHandler(async (req, res, next) => {
  const { rejectionReason } = req.body;

  const member = await Member.findById(req.params.id);

  if (!member) {
    return next(notFound("Member not found."));
  }

  if (member.status === "REJECTED") {
    return next(badRequest("Member is already rejected."));
  }

  member.status = "REJECTED";
  member.reviewedBy = req.user.id;
  member.reviewedAt = Date.now();
  member.rejectionReason = rejectionReason || null;
  await member.save();

  successResponse(
    res,
    200,
    "Member rejected successfully.",
    member
  );
});

// ===============================
// @desc    Delete Member
// @route   DELETE /api/members/:id
// @access  Private (Admin)
// ===============================
const deleteMember = asyncHandler(async (req, res, next) => {
  const member = await Member.findById(req.params.id);

  if (!member) {
    return next(notFound("Member not found."));
  }

  await Member.findByIdAndDelete(req.params.id);

  successResponse(res, 200, "Member deleted successfully.");
});

// ===============================
// @desc    Get Members Stats (Admin)
// @route   GET /api/members/stats
// @access  Private (Admin)
// ===============================
const getMemberStats = asyncHandler(async (req, res, next) => {
  const total = await Member.countDocuments();
  const pending = await Member.countDocuments({ status: "PENDING" });
  const approved = await Member.countDocuments({ status: "APPROVED" });
  const rejected = await Member.countDocuments({ status: "REJECTED" });

  successResponse(res, 200, "Member stats fetched successfully.", {
    total,
    pending,
    approved,
    rejected,
  });
});

module.exports = {
  registerMember,
  getAllMembers,
  getMemberById,
  approveMember,
  rejectMember,
  deleteMember,
  getMemberStats,
};