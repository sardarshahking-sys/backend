// ===============================
// PYO Backend - models/Cabinet.model.js
// Cabinet Member Details
// ===============================

const mongoose = require("mongoose");

const CabinetSchema = new mongoose.Schema(
  {
    // Basic Info
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
    },

    fatherName: {
      type: String,
      required: [true, "Father name is required"],
      trim: true,
    },

    // Position in Organization
    position: {
      type: String,
      required: [true, "Position is required"],
      trim: true,
      // Example: President, Vice President, Secretary, etc.
    },

    // Contact Info
    phone: {
      type: String,
      required: [true, "Phone is required"],
      trim: true,
    },

    whatsapp: {
      type: String,
      trim: true,
      default: null,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: null,
    },

    // Location
    village: {
      type: String,
      required: [true, "Village is required"],
      trim: true,
    },

    address: {
      type: String,
      trim: true,
      default: null,
    },

    // Personal Info
    cnic: {
      type: String,
      trim: true,
      default: null,
      // Private - only admin can see
    },

    education: {
      type: String,
      trim: true,
      default: null,
    },

    skills: {
      type: [String],
      default: [],
    },

    bio: {
      type: String,
      trim: true,
      default: null,
    },

    // Photo
    photo: {
      type: String,
      default: "default-cabinet.png",
    },

    // Join Date
    joinDate: {
      type: Date,
      default: Date.now,
    },

    // Monthly Contribution
    monthlyContributionAmount: {
      type: Number,
      required: [true, "Monthly contribution amount is required"],
      default: 0,
    },

    // Status
    isActive: {
      type: Boolean,
      default: true,
    },

    // Display Order (for public page)
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Cabinet", CabinetSchema);