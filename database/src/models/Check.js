const mongoose = require('mongoose');

const checkSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
      maxlength: 5000,
    },
    label: {
      type: String,
      enum: ['spam', 'ham'],
      required: true,
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      required: true,
    },
    feedback: {
      // null = user hasn't given feedback yet
      correct: { type: Boolean, default: null },
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

// Index so a user's history loads fast, newest first
checkSchema.index({ user: 1, createdAt: -1 });

checkSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Check', checkSchema);