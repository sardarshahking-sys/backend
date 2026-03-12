// ===============================
// PYO Backend - seed.js
// Create Super Admin User
// ===============================

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

// Load env
dotenv.config();

// User Model
const User = require("./models/User.model");

// MongoDB Connect
const seedAdmin = async () => {
  try {
    // Connect MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Connected");

    // Check if admin already exists
    const existingAdmin = await User.findOne({ role: "super_admin" });

    if (existingAdmin) {
      console.log("⚠️ Super Admin already exists!");
      console.log("================================");
      console.log("Email:", existingAdmin.email);
      console.log("Name:", existingAdmin.name);
      console.log("Role:", existingAdmin.role);
      console.log("================================");
      console.log("");
      console.log("Agar password bhool gaye to naya admin banane ke liye:");
      console.log("Pehle purana delete karo, phir dobara seed.js chalao");
      process.exit(0);
    }

    // Create Super Admin
    const adminData = {
      name: "PYO Admin",
      email: "admin@pyo.com",
      password: "admin123456",
      role: "super_admin",
      isActive: true,
    };

    const admin = await User.create(adminData);

    console.log("");
    console.log("================================");
    console.log("✅ Super Admin Created Successfully!");
    console.log("================================");
    console.log("");
    console.log("📧 Email:    admin@pyo.com");
    console.log("🔑 Password: admin123456");
    console.log("👤 Name:     PYO Admin");
    console.log("🛡️  Role:     super_admin");
    console.log("");
    console.log("================================");
    console.log("⚠️  IMPORTANT: Login ke baad password change kar lena!");
    console.log("================================");
    console.log("");

    process.exit(0);
  } catch (error) {
    console.error("❌ Seed Failed:", error.message);
    process.exit(1);
  }
};

seedAdmin();