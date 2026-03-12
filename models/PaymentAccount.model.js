// ===============================
// PYO Backend - models/PaymentAccount.model.js
// Bank / EasyPaisa / JazzCash Accounts
// ===============================

const mongoose = require("mongoose");

const PaymentAccountSchema = new mongoose.Schema(
  {
    // Account Type
    type: {
      type: String,
      enum: ["BANK", "EASYPAISA", "JAZZCASH"],
      required: [true, "Account type is required"],
    },

    // Title
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      // Example: "PYO Main Donation Account"
    },

    // Account Holder Name
    accountName: {
      type: String,
      required: [true, "Account name is required"],
      trim: true,
    },

    // Account / Wallet Number
    accountNumber: {
      type: String,
      required: [true, "Account number is required"],
      trim: true,
    },

    // Bank Specific Fields
    bankName: {
      type: String,
      trim: true,
      default: null,
      // Only for BANK type
    },

    branchCode: {
      type: String,
      trim: true,
      default: null,
    },

    iban: {
      type: String,
      trim: true,
      default: null,
    },

    // QR Code Image
    qrImage: {
      type: String,
      default: null,
    },

    // Instructions for donor
    instructions: {
      type: String,
      trim: true,
      default: "Payment ke baad screenshot admin ko send karein",
    },

    // Status
    isActive: {
      type: Boolean,
      default: true,
    },

    // Display Order
    displayOrder: {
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

module.exports = mongoose.model("PaymentAccount", PaymentAccountSchema);