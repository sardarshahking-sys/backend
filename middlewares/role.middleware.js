// ===============================
// PYO Backend - middlewares/role.middleware.js
// Role Based Access Control (RBAC)
// ===============================

const { forbidden } = require("../utils/errorHandler");

// ===============================
// Authorize Roles
// Usage: authorize("super_admin")
//        authorize("super_admin", "cabinet")
// ===============================
const authorize = (...roles) => {
  return (req, res, next) => {
    // Check karo user logged in hai
    if (!req.user) {
      return next(
        forbidden("Access denied. Please login first.")
      );
    }

    // Check karo role allowed hai
    if (!roles.includes(req.user.role)) {
      return next(
        forbidden(
          `Access denied. Role '${req.user.role}' is not allowed. Required: ${roles.join(" or ")}`
        )
      );
    }

    next();
  };
};

// ===============================
// Super Admin Only
// ===============================
const adminOnly = (req, res, next) => {
  if (!req.user) {
    return next(forbidden("Access denied. Please login."));
  }

  if (req.user.role !== "super_admin") {
    return next(
      forbidden("Access denied. Super Admin only.")
    );
  }

  next();
};

// ===============================
// Cabinet + Admin Both
// ===============================
const cabinetAndAdmin = (req, res, next) => {
  if (!req.user) {
    return next(forbidden("Access denied. Please login."));
  }

  if (
    req.user.role !== "super_admin" &&
    req.user.role !== "cabinet"
  ) {
    return next(
      forbidden("Access denied. Cabinet or Admin only.")
    );
  }

  next();
};

// ===============================
// Cabinet Own Data Only
// (Cabinet sirf apna data dekhe)
// ===============================
const cabinetOwnData = (req, res, next) => {
  if (!req.user) {
    return next(forbidden("Access denied. Please login."));
  }

  // Admin sab dekh sakta hai
  if (req.user.role === "super_admin") {
    return next();
  }

  // Cabinet member sirf apna data
  if (req.user.role === "cabinet") {
    // Check karo request ka cabinetId
    // apne user ke cabinetId se match karta hai
    const requestedCabinetId =
      req.params.cabinetId ||
      req.params.id ||
      req.body.cabinetId;

    if (
      requestedCabinetId &&
      req.user.cabinetId &&
      requestedCabinetId.toString() !==
        req.user.cabinetId.toString()
    ) {
      return next(
        forbidden(
          "Access denied. You can only access your own data."
        )
      );
    }

    return next();
  }

  return next(forbidden("Access denied."));
};

module.exports = {
  authorize,
  adminOnly,
  cabinetAndAdmin,
  cabinetOwnData,
};