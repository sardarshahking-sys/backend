// ===============================
// PYO Backend - utils/errorHandler.js
// Custom Error Class & Handler
// ===============================

// ===============================
// Custom Error Class
// ===============================
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// ===============================
// Error Types (Helper Functions)
// ===============================

// 400 - Bad Request
const badRequest = (message = "Bad Request") => {
  return new AppError(message, 400);
};

// 401 - Unauthorized
const unauthorized = (message = "Unauthorized. Please login.") => {
  return new AppError(message, 401);
};

// 403 - Forbidden
const forbidden = (
  message = "Forbidden. You do not have permission."
) => {
  return new AppError(message, 403);
};

// 404 - Not Found
const notFound = (message = "Resource not found") => {
  return new AppError(message, 404);
};

// 409 - Conflict
const conflict = (message = "Resource already exists") => {
  return new AppError(message, 409);
};

// 500 - Internal Server Error
const serverError = (message = "Internal Server Error") => {
  return new AppError(message, 500);
};

// ===============================
// Global Error Handler Middleware
// ===============================
const globalErrorHandler = (err, req, res, next) => {
  // Default values
  err.statusCode = err.statusCode || 500;
  err.message = err.message || "Internal Server Error";

  // ===============================
  // Development Error (Detailed)
  // ===============================
  if (process.env.NODE_ENV === "development") {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      error: err,
      stack: err.stack,
    });
  }

  // ===============================
  // Production Errors (Clean)
  // ===============================

  // Mongoose Cast Error (Invalid ID)
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path}: ${err.value}`,
    });
  }

  // Mongoose Validation Error
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: "Validation Error",
      errors,
    });
  }

  // Mongoose Duplicate Key Error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({
      success: false,
      message: `${field} already exists. Please use different value.`,
    });
  }

  // JWT Invalid Token
  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      success: false,
      message: "Invalid token. Please login again.",
    });
  }

  // JWT Expired Token
  if (err.name === "TokenExpiredError") {
    return res.status(401).json({
      success: false,
      message: "Token expired. Please login again.",
    });
  }

  // Multer File Size Error
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      success: false,
      message: "File too large. Maximum 5MB allowed.",
    });
  }

  // Multer File Type Error
  if (err.code === "LIMIT_UNEXPECTED_FILE") {
    return res.status(400).json({
      success: false,
      message: "Unexpected file field.",
    });
  }

  // Operational Error (Known)
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  }

  // Unknown Error (Programming Error)
  console.error("❌ UNKNOWN ERROR:", err);
  return res.status(500).json({
    success: false,
    message: "Something went wrong. Please try again.",
  });
};

module.exports = {
  AppError,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
  conflict,
  serverError,
  globalErrorHandler,
};