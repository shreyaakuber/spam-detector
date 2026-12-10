const mongoose = require("mongoose");

// Keep one connection and reuse it. On Vercel the same instance serves many requests.
let connecting = null;

module.exports = function connectDB() {
  if (mongoose.connection.readyState === 1) return Promise.resolve();

  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!uri) return Promise.reject(new Error("MONGODB_URI is not set"));

  if (!connecting) {
    connecting = mongoose
      .connect(uri, {
        dbName: process.env.DB_NAME || "spamdetector",
        serverSelectionTimeoutMS: 8000,
      })
      .finally(() => {
        connecting = null; // after a failure the next request tries again
      });
  }
  return connecting;
};
