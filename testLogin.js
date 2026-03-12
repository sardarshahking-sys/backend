// testLogin.js
const axios = require("axios");

const testLogin = async () => {
  try {
    console.log("🔍 Testing login API...");
    
    const response = await axios.post(
      "http://localhost:5000/api/auth/login",
      {
        email: "admin@pyo.com",
        password: "admin123456"
      }
    );
    
    console.log("✅ Login Success!");
    console.log("Token:", response.data.token);
    console.log("User:", response.data.user);
    
  } catch (error) {
    console.log("❌ Login Failed!");
    console.log("Error:", error.response?.data || error.message);
  }
};

testLogin();