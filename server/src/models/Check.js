const mongoose = require("mongoose");

const checkSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    message: { type: String, required: true },
    label: { type: String, enum: ["spam", "ham"], required: true },
    confidence: { type: Number, required: true },
    feedback: { type: Boolean, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Check", checkSchema);