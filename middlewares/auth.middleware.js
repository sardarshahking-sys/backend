// ===============================
// PYO Backend - middlewares/auth.middleware.js
// JWT Token Verify Middleware
// ===============================

const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");
const User = require("../models/User.model");
const { unauthorized } = require("../utils/errorHandler");

// ===============================
// Protect Route (JWT Verify)
// ===============================
const protect = asyncHandler(async (req, res, next) => {
  let token;

  // ===============================
  // Step 1: Token Kahan Se Lo
  // ===============================

  // Option 1: Authorization Header se
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  // Option 2: Cookie se
  else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  // ===============================
  // Step 2: Token Check Karo
  // ===============================
  if (!token) {
    return next(
      unauthorized("Access denied. No token provided. Please login.")
    );
  }

  // ===============================
  // Step 3: Token Verify Karo
  // ===============================
  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // User find karo database se
    const user = await User.findById(decoded.id).select("-password");

    // User exist check
    if (!user) {
      return next(
        unauthorized("User not found. Token is invalid.")
      );
    }

    // User active check
    if (!user.isActive) {
      return next(
        unauthorized("Your account has been deactivated. Contact admin.")
      );
    }

    // User ko request me attach karo
    req.user = user;

    next();
  } catch (error) {
    // Token expired or invalid
    if (error.name === "TokenExpiredError") {
      return next(
        unauthorized("Token expired. Please login again.")
      );
    }
    if (error.name === "JsonWebTokenError") {
      return next(
        unauthorized("Invalid token. Please login again.")
      );
    }
    return next(unauthorized("Authentication failed."));
  }
});

// ===============================
// Optional Auth
// (Public routes but user info bhi chahiye agar logged in ho)
// ===============================
const optionalAuth = asyncHandler(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    req.user = user || null;
    next();
  } catch (error) {
    req.user = null;
    next();
  }
});

module.exports = {
  protect,
  optionalAuth,
};