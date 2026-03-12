// ===============================
// PYO Backend - models/Donation.model.js
// Donation Records
// ===============================

const mongoose = require("mongoose");

const DonationSchema = new mongoose.Schema(
  {
    // Donor Type
    donorType: {
      type: String,
      enum: ["CABINET", "EXTERNAL"],
      required: [true, "Donor type is required"],
    },

    // If Cabinet Member
    cabinetId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Cabinet",
      default: null,
    },

    // If External Donor
    donorName: {
      type: String,
      trim: true,
      default: null,
    },

    donorPhone: {
      type: String,
      trim: true,
      default: null,
    },

    // Amount
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [1, "Amount must be greater than 0"],
    },

    // Month & Year (for cabinet monthly tracking)
    month: {
      type: Number,
      min: 1,
      max: 12,
      default: null,
    },

    year: {
      type: Number,
      default: null,
    },

    // Payment Details
    paymentMethod: {
      type: String,
      enum: ["CASH", "BANK", "EASYPAISA", "JAZZCASH"],
      required: [true, "Payment method is required"],
    },

    paymentAccountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PaymentAccount",
      default: null,
    },

    referenceNo: {
      type: String,
      trim: true,
      default: null,
    },

    proofImage: {
      type: String,
      default: null,
    },

    // Purpose of Donation
    purpose: {
      type: String,
      trim: true,
      default: "Monthly Contribution",
    },

    // Date of Donation
    date: {
      type: Date,
      default: Date.now,
    },

    // Status
    status: {
      type: String,
      enum: ["VERIFIED", "PENDING", "REJECTED"],
      default: "VERIFIED",
      // Admin entry = directly VERIFIED
    },

    // Notes
    notes: {
      type: String,
      trim: true,
      default: null,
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

module.exports = mongoose.model("Donation", DonationSchema);