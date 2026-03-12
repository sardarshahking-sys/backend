// ===============================
// PYO Backend - controllers/payment.controller.js
// Payment Accounts CRUD
// ===============================

const asyncHandler = require("express-async-handler");
const PaymentAccount = require("../models/PaymentAccount.model");
const { successResponse } = require("../utils/apiResponse");
const { badRequest, notFound } = require("../utils/errorHandler");

// ===============================
// @desc    Get All Payment Accounts (Public)
// @route   GET /api/payment-accounts
// @access  Public
// ===============================
const getAllPaymentAccounts = asyncHandler(async (req, res, next) => {
  const accounts = await PaymentAccount.find({ isActive: true })
    .select("-createdBy -createdAt -updatedAt")
    .sort({ displayOrder: 1 });

  successResponse(
    res,
    200,
    "Payment accounts fetched successfully.",
    accounts,
    { count: accounts.length }
  );
});

// ===============================
// @desc    Get All Payment Accounts Admin
// @route   GET /api/payment-accounts/admin/all
// @access  Private (Admin)
// ===============================
const getAllPaymentAccountsAdmin = asyncHandler(
  async (req, res, next) => {
    const accounts = await PaymentAccount.find()
      .populate("createdBy", "name email")
      .sort({ displayOrder: 1 });

    successResponse(
      res,
      200,
      "All payment accounts fetched successfully.",
      accounts,
      { count: accounts.length }
    );
  }
);

// ===============================
// @desc    Get Single Payment Account
// @route   GET /api/payment-accounts/:id
// @access  Private (Admin)
// ===============================
const getPaymentAccountById = asyncHandler(async (req, res, next) => {
  const account = await PaymentAccount.findById(
    req.params.id
  ).populate("createdBy", "name email");

  if (!account) {
    return next(notFound("Payment account not found."));
  }

  successResponse(
    res,
    200,
    "Payment account fetched successfully.",
    account
  );
});

// ===============================
// @desc    Create Payment Account
// @route   POST /api/payment-accounts
// @access  Private (Admin)
// ===============================
const createPaymentAccount = asyncHandler(async (req, res, next) => {
  const {
    type,
    title,
    accountName,
    accountNumber,
    bankName,
    branchCode,
    iban,
    qrImage,
    instructions,
    isActive,
    displayOrder,
  } = req.body;

  if (!type || !title || !accountName || !accountNumber) {
    return next(
      badRequest(
        "Type, title, account name and account number are required."
      )
    );
  }

  // Bank specific validation
  if (type === "BANK" && !bankName) {
    return next(
      badRequest("Bank name is required for bank account.")
    );
  }

  const account = await PaymentAccount.create({
    type,
    title,
    accountName,
    accountNumber,
    bankName: bankName || null,
    branchCode: branchCode || null,
    iban: iban || null,
    qrImage: qrImage || null,
    instructions:
      instructions ||
      "Payment ke baad screenshot admin ko send karein",
    isActive: isActive !== undefined ? isActive : true,
    displayOrder: displayOrder || 0,
    createdBy: req.user.id,
  });

  successResponse(
    res,
    201,
    "Payment account created successfully.",
    account
  );
});

// ===============================
// @desc    Update Payment Account
// @route   PUT /api/payment-accounts/:id
// @access  Private (Admin)
// ===============================
const updatePaymentAccount = asyncHandler(async (req, res, next) => {
  let account = await PaymentAccount.findById(req.params.id);

  if (!account) {
    return next(notFound("Payment account not found."));
  }

  account = await PaymentAccount.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  successResponse(
    res,
    200,
    "Payment account updated successfully.",
    account
  );
});

// ===============================
// @desc    Delete Payment Account
// @route   DELETE /api/payment-accounts/:id
// @access  Private (Admin)
// ===============================
const deletePaymentAccount = asyncHandler(async (req, res, next) => {
  const account = await PaymentAccount.findById(req.params.id);

  if (!account) {
    return next(notFound("Payment account not found."));
  }

  await PaymentAccount.findByIdAndDelete(req.params.id);

  successResponse(
    res,
    200,
    "Payment account deleted successfully."
  );
});

module.exports = {
  getAllPaymentAccounts,
  getAllPaymentAccountsAdmin,
  getPaymentAccountById,
  createPaymentAccount,
  updatePaymentAccount,
  deletePaymentAccount,
};