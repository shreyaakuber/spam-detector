const User = require("../models/User");
const Check = require("../models/Check");

// GET /api/admin/overview
exports.overview = async (req, res) => {
  const [users, total, spam, correct, wrong, reported] = await Promise.all([
    User.countDocuments(),
    Check.countDocuments(),
    Check.countDocuments({ label: "spam" }),
    Check.countDocuments({ feedback: true }),
    Check.countDocuments({ feedback: false }),
    Check.find({ feedback: false }).sort({ createdAt: -1 }).limit(50),
  ]);

  res.json({
    users, total, spam, correct, wrong,
    // Messages users marked as wrong. No names: the admin needs the text to improve the model, not who sent it.
    reported: reported.map((c) => ({
      checkId: c._id, message: c.message, label: c.label, confidence: c.confidence, createdAt: c.createdAt,
    })),
  });
};
