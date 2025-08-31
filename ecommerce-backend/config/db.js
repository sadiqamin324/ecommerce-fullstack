const mongoose = require("mongoose");

module.exports = async function connectDB(uri) {
  try {
    mongoose.set("strictQuery", true);
    await mongoose.connect(uri);
    console.log("✅ MongoDB connected");
  } catch (e) {
    console.error("❌ MongoDB error:", e.message);
    process.exit(1);
  }
};
