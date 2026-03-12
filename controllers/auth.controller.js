// ===============================
// PYO Backend - controllers/auth.controller.js
// Login, Logout, Profile, Password
// ===============================

const asyncHandler = require("express-async-handler");
const User = require("../models/User.model");
const { sendTokenResponse } = require("../utils/generateToken");
const { successResponse, errorResponse } = require("../utils/apiResponse");
const { badRequest, notFound, unauthorized } = require("../utils/errorHandler");

// ===============================
// @desc    Login User
// @route   POST /api/auth/login
// @access  Public
// ===============================
const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // Step 1: Validation
  if (!email || !password) {
    return next(badRequest("Email and password are required."));
  }

  // Step 2: User Find (password bhi lo)
  const user = await User.findOne({ email }).select("+password");

  // Step 3: User exist check
  if (!user) {
    return next(unauthorized("Invalid email or password."));
  }

  // Step 4: Active check
  if (!user.isActive) {
    return next(
      unauthorized("Your account is deactivated. Contact admin.")
    );
  }

  // Step 5: Password check
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return next(unauthorized("Invalid email or password."));
  }

  // Step 6: Last login update
  user.lastLogin = Date.now();
  await user.save({ validateBeforeSave: false });

  // Step 7: Send token
  sendTokenResponse(user, 200, res, "Login successful.");
});

// ===============================
// @desc    Logout User
// @route   POST /api/auth/logout
// @access  Private
// ===============================
const logout = asyncHandler(async (req, res, next) => {
  // Clear cookie
  res.cookie("token", "none", {
    expires: new Date(Date.now() + 5 * 1000),
    httpOnly: true,
  });

  successResponse(res, 200, "Logout successful.");
});

// ===============================
// @desc    Get Current User Profile
// @route   GET /api/auth/me
// @access  Private
// ===============================
const getMe = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id).populate(
    "cabinetId",
    "fullName position village phone photo"
  );

  if (!user) {
    return next(notFound("User not found."));
  }

  successResponse(res, 200, "Profile fetched successfully.", user);
});

// ===============================
// @desc    Update Profile
// @route   PUT /api/auth/update-profile
// @access  Private
// ===============================
const updateProfile = asyncHandler(async (req, res, next) => {
  // Only these fields update ho sakte hain
  const { name, photo } = req.body;

  const updateData = {};
  if (name) updateData.name = name;
  if (photo) updateData.photo = photo;

  const user = await User.findByIdAndUpdate(
    req.user.id,
    updateData,
    {
      new: true,
      runValidators: true,
    }
  );

  successResponse(
    res,
    200,
    "Profile updated successfully.",
    user
  );
});

// ===============================
// @desc    Change Password
// @route   PUT /api/auth/change-password
// @access  Private
// ===============================
const changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;

  // Validation
  if (!currentPassword || !newPassword || !confirmPassword) {
    return next(
      badRequest(
        "Current password, new password and confirm password are required."
      )
    );
  }

  if (newPassword !== confirmPassword) {
    return next(
      badRequest("New password and confirm password do not match.")
    );
  }

  if (newPassword.length < 6) {
    return next(
      badRequest("New password must be at least 6 characters.")
    );
  }

  // Get user with password
  const user = await User.findById(req.user.id).select("+password");

  // Check current password
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    return next(unauthorized("Current password is incorrect."));
  }

  // Update password
  user.password = newPassword;
  await user.save();

  successResponse(res, 200, "Password changed successfully.");
});

// ===============================
// @desc    Create New User (Admin Only)
// @route   POST /api/auth/create-user
// @access  Private (Super Admin)
// ===============================
const createUser = asyncHandler(async (req, res, next) => {
  const { name, email, password, role, cabinetId } = req.body;

  // Validation
  if (!name || !email || !password || !role) {
    return next(
      badRequest("Name, email, password and role are required.")
    );
  }

  // Check email already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(badRequest("Email already exists."));
  }

  // Create user
  const user = await User.create({
    name,
    email,
    password,
    role,
    cabinetId: cabinetId || null,
  });

  successResponse(res, 201, "User created successfully.", {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    cabinetId: user.cabinetId,
  });
});

// ===============================
// @desc    Get All Users (Admin Only)
// @route   GET /api/auth/users
// @access  Private (Super Admin)
// ===============================
const getAllUsers = asyncHandler(async (req, res, next) => {
  const users = await User.find()
    .populate("cabinetId", "fullName position village")
    .sort({ createdAt: -1 });

  successResponse(
    res,
    200,
    "Users fetched successfully.",
    users,
    { count: users.length }
  );
});

// ===============================
// @desc    Update User (Admin Only)
// @route   PUT /api/auth/users/:id
// @access  Private (Super Admin)
// ===============================
const updateUser = asyncHandler(async (req, res, next) => {
  const { name, email, role, cabinetId, isActive } = req.body;

  const user = await User.findById(req.params.id);
  if (!user) {
    return next(notFound("User not found."));
  }

  // Update fields
  const updateData = {};
  if (name) updateData.name = name;
  if (email) updateData.email = email;
  if (role) updateData.role = role;
  if (cabinetId !== undefined) updateData.cabinetId = cabinetId;
  if (isActive !== undefined) updateData.isActive = isActive;

  const updatedUser = await User.findByIdAndUpdate(
    req.params.id,
    updateData,
    { new: true, runValidators: true }
  ).populate("cabinetId", "fullName position");

  successResponse(
    res,
    200,
    "User updated successfully.",
    updatedUser
  );
});

// ===============================
// @desc    Delete User (Admin Only)
// @route   DELETE /api/auth/users/:id
// @access  Private (Super Admin)
// ===============================
const deleteUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(notFound("User not found."));
  }

  // Prevent self delete
  if (user._id.toString() === req.user.id.toString()) {
    return next(badRequest("You cannot delete your own account."));
  }

  await User.findByIdAndDelete(req.params.id);

  successResponse(res, 200, "User deleted successfully.");
});

module.exports = {
  login,
  logout,
  getMe,
  updateProfile,
  changePassword,
  createUser,
  getAllUsers,
  updateUser,
  deleteUser,
};