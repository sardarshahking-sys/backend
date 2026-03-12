// ===============================
// PYO Backend - utils/generateToken.js
// JWT Token Generator
// ===============================

const jwt = require("jsonwebtoken");

// ===============================
// Generate JWT Token
// ===============================
const generateToken = (userId, role) => {
  const token = jwt.sign(
    {
      id: userId,
      role: role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRE || "7d",
    }
  );

  return token;
};

// ===============================
// Send Token in Cookie + Response
// ===============================
const sendTokenResponse = (user, statusCode, res, message = "Success") => {
  // Generate Token
  const token = generateToken(user._id, user.role);

  // Cookie Options
  const cookieOptions = {
    expires: new Date(
      Date.now() +
        (process.env.JWT_COOKIE_EXPIRE || 7) * 24 * 60 * 60 * 1000
    ),
    httpOnly: true, // Browser se access nahi hoga
    secure: process.env.NODE_ENV === "production", // HTTPS only in production
    sameSite: "strict",
  };

  // Send Response with Cookie
  res
    .status(statusCode)
    .cookie("token", token, cookieOptions)
    .json({
      success: true,
      message: message,
      token: token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        photo: user.photo,
        cabinetId: user.cabinetId,
        isActive: user.isActive,
      },
    });
};

module.exports = {
  generateToken,
  sendTokenResponse,
};