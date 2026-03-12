// ===============================
// PYO Backend - utils/apiResponse.js
// Standard API Response Format
// ===============================

// ===============================
// Success Response
// ===============================
const successResponse = (
  res,
  statusCode = 200,
  message = "Success",
  data = null,
  extra = {}
) => {
  const response = {
    success: true,
    message,
    ...extra,
  };

  // Data add karo agar ho
  if (data !== null) {
    response.data = data;
  }

  return res.status(statusCode).json(response);
};

// ===============================
// Error Response
// ===============================
const errorResponse = (
  res,
  statusCode = 500,
  message = "Internal Server Error",
  errors = null
) => {
  const response = {
    success: false,
    message,
  };

  // Errors add karo agar hon
  if (errors !== null) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};

// ===============================
// Pagination Response
// ===============================
const paginationResponse = (
  res,
  statusCode = 200,
  message = "Success",
  data = [],
  pagination = {}
) => {
  return res.status(statusCode).json({
    success: true,
    message,
    count: data.length,
    pagination: {
      total: pagination.total || 0,
      page: pagination.page || 1,
      limit: pagination.limit || 10,
      totalPages: pagination.totalPages || 1,
    },
    data,
  });
};

module.exports = {
  successResponse,
  errorResponse,
  paginationResponse,
};