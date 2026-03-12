// ===============================
// PYO Backend - controllers/event.controller.js
// Event CRUD
// ===============================

const asyncHandler = require("express-async-handler");
const Event = require("../models/Event.model");
const { successResponse } = require("../utils/apiResponse");
const { badRequest, notFound } = require("../utils/errorHandler");

// ===============================
// @desc    Get All Events (Public)
// @route   GET /api/events
// @access  Public
// ===============================
const getAllEvents = asyncHandler(async (req, res) => {
  const { type, status, search } = req.query;

  const filter = { isPublished: true };

  if (type) filter.type = type;
  if (status) filter.status = status;

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      { location: { $regex: search, $options: "i" } },
    ];
  }

  const events = await Event.find(filter)
    .populate("createdBy", "name")
    .sort({ date: -1 });

  return successResponse(res, 200, "Events fetched successfully.", events, {
    count: events.length,
  });
});

// ===============================
// @desc    Get All Events Admin
// @route   GET /api/events/admin/all
// @access  Private (Admin)
// ===============================
const getAllEventsAdmin = asyncHandler(async (req, res) => {
  const { type, status, isPublished } = req.query;

  const filter = {};
  if (type) filter.type = type;
  if (status) filter.status = status;
  if (isPublished !== undefined) filter.isPublished = isPublished === "true";

  const events = await Event.find(filter)
    .populate("createdBy", "name email")
    .sort({ createdAt: -1 });

  return successResponse(res, 200, "All events fetched successfully.", events, {
    count: events.length,
  });
});

// ===============================
// @desc    Get Single Event
// @route   GET /api/events/:id
// @access  Public
// ===============================
const getEventById = asyncHandler(async (req, res, next) => {
  const event = await Event.findById(req.params.id).populate("createdBy", "name");

  if (!event) return next(notFound("Event not found."));

  return successResponse(res, 200, "Event fetched successfully.", event);
});

// ===============================
// @desc    Create Event
// @route   POST /api/events
// @access  Private (Admin)
// NOTE: uploadEventImage middleware sets req.body.image if image uploaded
// ===============================
const createEvent = asyncHandler(async (req, res, next) => {
  const {
    title,
    description,
    date,
    time,
    location,
    type,
    status,
    isPublished,
    image, // <-- middleware sets this
  } = req.body;

  if (!title || !description || !date || !location || !type) {
    return next(badRequest("Title, description, date, location and type are required."));
  }

  const event = await Event.create({
    title,
    description,
    date,
    time: time || null,
    location,
    image: image || null,
    type,
    status: status || "UPCOMING",
    isPublished: isPublished !== undefined ? isPublished : true,
    createdBy: req.user.id,
  });

  return successResponse(res, 201, "Event created successfully.", event);
});

// ===============================
// @desc    Update Event
// @route   PUT /api/events/:id
// @access  Private (Admin)
// NOTE: uploadEventImage middleware sets req.body.image if image uploaded
// ===============================
const updateEvent = asyncHandler(async (req, res, next) => {
  let event = await Event.findById(req.params.id);
  if (!event) return next(notFound("Event not found."));

  event = await Event.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate("createdBy", "name");

  return successResponse(res, 200, "Event updated successfully.", event);
});

// ===============================
// @desc    Delete Event
// @route   DELETE /api/events/:id
// @access  Private (Admin)
// ===============================
const deleteEvent = asyncHandler(async (req, res, next) => {
  const event = await Event.findById(req.params.id);
  if (!event) return next(notFound("Event not found."));

  await Event.findByIdAndDelete(req.params.id);

  return successResponse(res, 200, "Event deleted successfully.");
});

module.exports = {
  getAllEvents,
  getAllEventsAdmin,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
};