// ===============================
// PYO Backend - models/Member.model.js
// New Member Registration
// ===============================

const mongoose = require("mongoose");

const MemberSchema = new mongoose.Schema(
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

    // Contact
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
    age: {
      type: Number,
      default: null,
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

    // Why do you want to join?
    reason: {
      type: String,
      trim: true,
      default: null,
    },

    // Photo
    photo: {
      type: String,
      default: null,
    },

    // Status
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING",
    },

    // Rejection Reason (if rejected)
    rejectionReason: {
      type: String,
      trim: true,
      default: null,
    },

    // Approved/Rejected by (Admin)
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Reviewed Date
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Member", MemberSchema);