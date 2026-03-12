// ===============================
// PYO Backend - models/User.model.js
// Auth User (Admin + Cabinet Login)
// ===============================

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const UserSchema = new mongoose.Schema(
  {
    // Basic Info
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Please enter valid email",
      ],
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false, // password query me nahi aayega
    },

    // Role
    role: {
      type: String,
      enum: ["super_admin", "cabinet"],
      default: "cabinet",
    },

    // Link to Cabinet (if role is cabinet)
    cabinetId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Cabinet",
      default: null,
    },

    // Profile Photo
    photo: {
      type: String,
      default: "default-avatar.png",
    },

    // Status
    isActive: {
      type: Boolean,
      default: true,
    },

    // Password Reset
    resetPasswordToken: String,
    resetPasswordExpire: Date,

    // Last Login
    lastLogin: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true, // createdAt, updatedAt auto
  }
);

// ===============================
// Password Hash (Before Save)
// ===============================
UserSchema.pre("save", async function (next) {
  // Agar password change nahi hua to skip
  if (!this.isModified("password")) {
    return next();
  }

  // Hash password
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ===============================
// Password Compare Method
// ===============================
UserSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", UserSchema);