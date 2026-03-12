// ===============================
// PYO Backend - middlewares/validate.middleware.js
// Request Validation Middleware
// ===============================

const { validationResult } = require("express-validator");
const { errorResponse } = require("../utils/apiResponse");

// ===============================
// Validate Request
// (Use after express-validator checks)
// ===============================
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Get all error messages
    const errorMessages = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    return errorResponse(
      res,
      400,
      "Validation Error. Please check your input.",
      errorMessages
    );
  }

  next();
};

module.exports = { validate };