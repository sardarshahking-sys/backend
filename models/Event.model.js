// ===============================
// PYO Backend - models/Event.model.js
// Events Management
// ===============================

const mongoose = require("mongoose");

const EventSchema = new mongoose.Schema(
  {
    // Basic Info
    title: {
      type: String,
      required: [true, "Event title is required"],
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Event description is required"],
      trim: true,
    },

    // Date & Time
    date: {
      type: Date,
      required: [true, "Event date is required"],
    },

    time: {
      type: String,
      trim: true,
      default: null,
      // Example: "3:00 PM"
    },

    // Location
    location: {
      type: String,
      required: [true, "Event location is required"],
      trim: true,
    },

    // Image
    image: {
      type: String,
      default: null,
    },

    // Event Type
    image: {
    type: String,
    default: null,
  },
  imagePublicId: {
    type: String,
    default: null,
  },
    // Status
    status: {
      type: String,
      enum: ["UPCOMING", "ONGOING", "COMPLETED", "CANCELLED"],
      default: "UPCOMING",
    },

    // Is Published (Public visible or not)
    isPublished: {
      type: Boolean,
      default: true,
    },

    // Created by (Admin)
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Event", EventSchema);