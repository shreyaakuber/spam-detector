const mongoose = require("mongoose");

const checkSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    message: { type: String, required: [true, "Message is required"], trim: true, maxlength: 1000 },
    label: { type: String, enum: ["spam", "ham"], required: true },
    confidence: { type: Number, min: 0, max: 1, required: true },
    keywords: { type: [String], default: [] }, // words that pushed the result towards spam
    flags: { type: [String], default: [] }, // warning signs, e.g. "Contains a link"
    feedback: { type: Boolean, default: null }, // true = correct, false = wrong, null = not rated
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// History is always "this user's checks, newest first", so index exactly that.
checkSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Check", checkSchema);
