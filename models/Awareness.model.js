// ===============================
// PYO Backend - models/Awareness.model.js
// Awareness Posts
// ===============================

const mongoose = require("mongoose");

const AwarenessSchema = new mongoose.Schema(
  {
    // Basic Info
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },

    // Category
    category: {
      type: String,
      enum: [
        "HEALTH",
        "EDUCATION",
        "ENVIRONMENT",
        "SOCIAL",
        "YOUTH",
        "OTHER",
      ],
      required: [true, "Category is required"],
    },

    // Image
    image: {
      type: String,
      default: null,
    },

    // Tags
    tags: {
      type: [String],
      default: [],
    },

    // Is Published
    isPublished: {
      type: Boolean,
      default: true,
    },

    // Views Count
    views: {
      type: Number,
      default: 0,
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

module.exports = mongoose.model("Awareness", AwarenessSchema);