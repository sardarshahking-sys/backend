// ===============================
// PYO Backend - server.js
// ===============================

const app = require("./app");
const connectDB = require("./config/db");
const dotenv = require("dotenv");

// Load env
dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Connect Database
    await connectDB();

    // Start Server
    const server = app.listen(PORT, () => {
      console.log("================================");
      console.log(`✅ PYO Server Running`);
      console.log(`🌐 Port     : ${PORT}`);
      console.log(`📦 Database : Connected`);
      console.log(`🔧 Mode     : ${process.env.NODE_ENV}`);
      console.log("================================");
    });

    // Handle server errors
    server.on("error", (err) => {
      if (err.code === "EADDRINUSE") {
        console.error(`❌ Port ${PORT} is already in use!`);
        console.log(`💡 Solution: Run this command:`);
        console.log(`   taskkill /F /IM node.exe`);
        console.log(`   Then run: npm run dev`);
        process.exit(1);
      }
    });

  } catch (error) {
    console.error("❌ Server Start Failed:", error.message);
    process.exit(1);
  }
};

startServer();

// Unhandled Rejection
process.on("unhandledRejection", (err) => {
  console.error("❌ Unhandled Rejection:", err.message);
  process.exit(1);
});

// Uncaught Exception
process.on("uncaughtException", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`❌ Port already in use!`);
    console.log(`💡 Fix: Run "taskkill /F /IM node.exe" then retry`);
    process.exit(1);
  }
  console.error("❌ Uncaught Exception:", err.message);
  process.exit(1);
});