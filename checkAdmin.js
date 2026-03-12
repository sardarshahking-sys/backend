// checkAdmin.js
const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();

const User = require("./models/User.model");

const checkAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Connected");
    
    const admins = await User.find({ role: "super_admin" });
    
    if (admins.length === 0) {
      console.log("❌ No admin user found!");
      console.log("Run: node seed.js");
    } else {
      console.log("✅ Admin users found:");
      admins.forEach(admin => {
        console.log(`   Email: ${admin.email}`);
        console.log(`   Name: ${admin.name}`);
        console.log(`   Role: ${admin.role}`);
        console.log(`   Active: ${admin.isActive}`);
        console.log("---");
      });
    }
    process.exit(0);
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
};

checkAdmin();