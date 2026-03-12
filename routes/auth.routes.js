// ===============================
// PYO Backend - routes/auth.routes.js
// Auth Routes
// ===============================

const express = require("express");
const router = express.Router();

// Controllers
const {
  login,
  logout,
  getMe,
  updateProfile,
  changePassword,
  createUser,
  getAllUsers,
  updateUser,
  deleteUser,
} = require("../controllers/auth.controller");

// Middlewares
const { protect } = require("../middlewares/auth.middleware");
const { adminOnly } = require("../middlewares/role.middleware");

// ===============================
// Public Routes
// ===============================

// POST /api/auth/login
router.post("/login", login);

// ===============================
// Private Routes (Login Required)
// ===============================

// POST /api/auth/logout
router.post("/logout", protect, logout);

// GET /api/auth/me
router.get("/me", protect, getMe);

// PUT /api/auth/update-profile
router.put("/update-profile", protect, updateProfile);

// PUT /api/auth/change-password
router.put("/change-password", protect, changePassword);

// ===============================
// Admin Only Routes
// ===============================

// POST /api/auth/create-user
router.post("/create-user", protect, adminOnly, createUser);

// GET /api/auth/users
router.get("/users", protect, adminOnly, getAllUsers);

// PUT /api/auth/users/:id
router.put("/users/:id", protect, adminOnly, updateUser);

// DELETE /api/auth/users/:id
router.delete("/users/:id", protect, adminOnly, deleteUser);

module.exports = router;