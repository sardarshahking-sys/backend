// ===============================
// PYO Backend - middlewares/upload.middleware.js
// Multer File Upload + Cloudinary
// ===============================

const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const asyncHandler = require("express-async-handler");
const path = require("path");
const fs = require("fs");

// ===============================
// Cloudinary Config
// ===============================
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ===============================
// Multer Storage (Local Temp)
// ===============================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Temp folder
    const tempDir = "uploads/temp";

    // Folder exist nahi to banao
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    cb(null, tempDir);
  },

  filename: (req, file, cb) => {
    // Unique filename
    const uniqueName =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      path.extname(file.originalname);
    cb(null, uniqueName);
  },
});

// ===============================
// File Filter (Images Only)
// ===============================
const fileFilter = (req, file, cb) => {
  // Allowed types
  const allowedTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/gif",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true); // Accept
  } else {
    cb(
      new Error(
        "Invalid file type. Only JPEG, JPG, PNG, WEBP, GIF allowed."
      ),
      false
    ); // Reject
  }
};

// ===============================
// Multer Upload Instance
// ===============================
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max
  },
});

// ===============================
// Upload to Cloudinary Function
// ===============================
const uploadToCloudinary = async (filePath, folder) => {
  try {
    // Upload to cloudinary
    const result = await cloudinary.uploader.upload(filePath, {
      folder: `pyo/${folder}`,
      transformation: [
        {
          width: 800,
          height: 800,
          crop: "limit",
          quality: "auto",
        },
      ],
    });

    // Delete temp file after upload
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error) {
    // Delete temp file on error
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    throw new Error("Cloudinary upload failed: " + error.message);
  }
};

// ===============================
// Delete from Cloudinary Function
// ===============================
const deleteFromCloudinary = async (publicId) => {
  try {
    if (!publicId) return;
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error("Cloudinary delete failed:", error.message);
  }
};

// ===============================
// Upload Middlewares (Single File)
// ===============================

// Cabinet Photo Upload
const uploadCabinetPhoto = [
  upload.single("photo"),
  asyncHandler(async (req, res, next) => {
    if (!req.file) return next();

    const result = await uploadToCloudinary(
      req.file.path,
      "cabinet"
    );

    req.body.photo = result.url;
    req.body.photoPublicId = result.publicId;
    next();
  }),
];

// Member Photo Upload
const uploadMemberPhoto = [
  upload.single("photo"),
  asyncHandler(async (req, res, next) => {
    if (!req.file) return next();

    const result = await uploadToCloudinary(
      req.file.path,
      "members"
    );

    req.body.photo = result.url;
    req.body.photoPublicId = result.publicId;
    next();
  }),
];

// Event Image Upload
const uploadEventImage = [
  upload.single("image"),
  asyncHandler(async (req, res, next) => {
    if (!req.file) return next();

    const result = await uploadToCloudinary(
      req.file.path,
      "events"
    );

    req.body.image = result.url;
    req.body.imagePublicId = result.publicId;
    next();
  }),
];

// Awareness Image Upload
const uploadAwarenessImage = [
  upload.single("image"),
  asyncHandler(async (req, res, next) => {
    if (!req.file) return next();

    const result = await uploadToCloudinary(
      req.file.path,
      "awareness"
    );

    req.body.image = result.url;
    req.body.imagePublicId = result.publicId;
    next();
  }),
];

// Donation Proof Upload
const uploadDonationProof = [
  upload.single("proofImage"),
  asyncHandler(async (req, res, next) => {
    if (!req.file) return next();

    const result = await uploadToCloudinary(
      req.file.path,
      "donations"
    );

    req.body.proofImage = result.url;
    req.body.proofImagePublicId = result.publicId;
    next();
  }),
];

// Payment Account QR Upload
const uploadQRImage = [
  upload.single("qrImage"),
  asyncHandler(async (req, res, next) => {
    if (!req.file) return next();

    const result = await uploadToCloudinary(
      req.file.path,
      "payment-accounts"
    );

    req.body.qrImage = result.url;
    req.body.qrImagePublicId = result.publicId;
    next();
  }),
];

module.exports = {
  upload,
  uploadToCloudinary,
  deleteFromCloudinary,
  uploadCabinetPhoto,
  uploadMemberPhoto,
  uploadEventImage,
  uploadAwarenessImage,
  uploadDonationProof,
  uploadQRImage,
};