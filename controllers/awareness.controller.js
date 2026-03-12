// ===============================
// PYO Backend - controllers/awareness.controller.js
// Awareness Posts CRUD
// ===============================

const asyncHandler = require("express-async-handler");
const Awareness = require("../models/Awareness.model");
const { successResponse } = require("../utils/apiResponse");
const { badRequest, notFound } = require("../utils/errorHandler");

// ===============================
// @desc    Get All Awareness Posts (Public)
// @route   GET /api/awareness
// @access  Public
// ===============================
const getAllAwareness = asyncHandler(async (req, res, next) => {
  const { category, search } = req.query;

  const filter = { isPublished: true };
  if (category) filter.category = category;
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  const posts = await Awareness.find(filter)
    .populate("createdBy", "name")
    .sort({ createdAt: -1 });

  successResponse(
    res,
    200,
    "Awareness posts fetched successfully.",
    posts,
    { count: posts.length }
  );
});

// ===============================
// @desc    Get Single Awareness Post
// @route   GET /api/awareness/:id
// @access  Public
// ===============================
const getAwarenessById = asyncHandler(async (req, res, next) => {
  const post = await Awareness.findById(req.params.id).populate(
    "createdBy",
    "name"
  );

  if (!post) {
    return next(notFound("Awareness post not found."));
  }

  // Increment views
  post.views += 1;
  await post.save({ validateBeforeSave: false });

  successResponse(
    res,
    200,
    "Awareness post fetched successfully.",
    post
  );
});

// ===============================
// @desc    Create Awareness Post
// @route   POST /api/awareness
// @access  Private (Admin)
// ===============================
const createAwareness = asyncHandler(async (req, res, next) => {
  const {
    title,
    description,
    category,
    image,
    tags,
    isPublished,
  } = req.body;

  if (!title || !description || !category) {
    return next(
      badRequest("Title, description and category are required.")
    );
  }

  const post = await Awareness.create({
    title,
    description,
    category,
    image: image || null,
    tags: tags || [],
    isPublished: isPublished !== undefined ? isPublished : true,
    createdBy: req.user.id,
  });

  successResponse(
    res,
    201,
    "Awareness post created successfully.",
    post
  );
});

// ===============================
// @desc    Update Awareness Post
// @route   PUT /api/awareness/:id
// @access  Private (Admin)
// ===============================
const updateAwareness = asyncHandler(async (req, res, next) => {
  let post = await Awareness.findById(req.params.id);

  if (!post) {
    return next(notFound("Awareness post not found."));
  }

  post = await Awareness.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  ).populate("createdBy", "name");

  successResponse(
    res,
    200,
    "Awareness post updated successfully.",
    post
  );
});

// ===============================
// @desc    Delete Awareness Post
// @route   DELETE /api/awareness/:id
// @access  Private (Admin)
// ===============================
const deleteAwareness = asyncHandler(async (req, res, next) => {
  const post = await Awareness.findById(req.params.id);

  if (!post) {
    return next(notFound("Awareness post not found."));
  }

  await Awareness.findByIdAndDelete(req.params.id);

  successResponse(res, 200, "Awareness post deleted successfully.");
});

module.exports = {
  getAllAwareness,
  getAwarenessById,
  createAwareness,
  updateAwareness,
  deleteAwareness,
};