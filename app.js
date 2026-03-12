// ===============================
// PYO Backend - app.js
// Express App Setup (Updated)
// ===============================

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const compression = require("compression");
const cookieParser = require("cookie-parser");
const dotenv = require("dotenv");
const path = require("path");

// Load Environment Variables
dotenv.config();

// Create Express App
const app = express();

// ===============================
// Security Middlewares
// ===============================
app.use(helmet());

// ===============================
// CORS Setup
// ===============================
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ===============================
// Body Parser Middlewares
// ===============================
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ===============================
// Cookie Parser
// ===============================
app.use(cookieParser());

// ===============================
// Compression
// ===============================
app.use(compression());

// ===============================
// Logger
// ===============================
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// ===============================
// Static Files
// ===============================
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ===============================
// Test Route
// ===============================
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "✅ PYO API is Running",
    version: "1.0.0",
    organization: "Peachu Youth Organization",
    endpoints: {
      auth: "/api/auth",
      cabinet: "/api/cabinet",
      donations: "/api/donations",
      events: "/api/events",
      awareness: "/api/awareness",
      members: "/api/members",
      paymentAccounts: "/api/payment-accounts",
      reports: "/api/reports",
    },
  });
});

// ===============================
// API Routes (All Uncommented)
// ===============================

// Auth Routes
app.use("/api/auth", require("./routes/auth.routes"));

// Cabinet Routes
app.use("/api/cabinet", require("./routes/cabinet.routes"));

// Donation Routes
app.use("/api/donations", require("./routes/donation.routes"));

// Event Routes
app.use("/api/events", require("./routes/event.routes"));

// Awareness Routes
app.use("/api/awareness", require("./routes/awareness.routes"));

// Member Routes
app.use("/api/members", require("./routes/member.routes"));

// Payment Account Routes
app.use(
  "/api/payment-accounts",
  require("./routes/payment.routes")
);

// Report Routes
app.use("/api/reports", require("./routes/report.routes"));

// ===============================
// 404 Handler
// ===============================
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `❌ Route Not Found: ${req.originalUrl}`,
  });
});

// ===============================
// Global Error Handler
// ===============================
app.use((err, req, res, next) => {
  console.error("❌ Error:", err.message);

  if (err.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Validation Error",
      errors: Object.values(err.errors).map((e) => e.message),
    });
  }

  if (err.code === 11000) {
    return res.status(400).json({
      success: false,
      message: `Duplicate value: ${Object.keys(err.keyValue)} already exists`,
    });
  }

  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      success: false,
      message: "Invalid Token. Please login again.",
    });
  }

  if (err.name === "TokenExpiredError") {
    return res.status(401).json({
      success: false,
      message: "Token Expired. Please login again.",
    });
  }

  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      success: false,
      message: "File size too large. Maximum 5MB allowed.",
    });
  }

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
    ...(process.env.NODE_ENV === "development" && {
      stack: err.stack,
    }),
  });
});

module.exports = app;