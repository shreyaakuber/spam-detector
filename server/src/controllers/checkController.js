const axios = require("axios");
const mongoose = require("mongoose");
const Check = require("../models/Check");

const shape = (c) => ({
  checkId: c._id,
  message: c.message,
  label: c.label,
  confidence: c.confidence,
  keywords: c.keywords,
  flags: c.flags,
  createdAt: c.createdAt,
  feedback: c.feedback ?? null,
});

// Asks the Flask service. Returns null if it is down or sends something unexpected.
async function askAI(message) {
  const base = (process.env.AI_SERVICE_URL || "http://localhost:5001").replace(/\/$/, "");
  try {
    const { data } = await axios.post(`${base}/predict`, { message }, { timeout: 25000 });
    const valid = ["spam", "ham"].includes(data.label) && typeof data.confidence === "number";
    return valid ? data : null;
  } catch (err) {
    console.error("AI service:", err.message);
    return null;
  }
}

// Finds a check only if it belongs to the logged-in user.
function findOwn(req, checkId) {
  if (!mongoose.isValidObjectId(checkId)) return null;
  return Check.findOne({ _id: checkId, user: req.user._id });
}

// POST /api/check
exports.checkMessage = async (req, res) => {
  const { message } = req.body || {};
  if (typeof message !== "string" || !message.trim() || message.length > 1000)
    return res.status(400).json({ error: "Message is required (max 1000 characters)" });

  const result = await askAI(message);
  if (!result) return res.status(503).json({ error: "The AI service is not responding. Try again in a moment." });

  const check = await Check.create({
    user: req.user._id,
    message,
    label: result.label,
    confidence: result.confidence,
    keywords: result.keywords,
    flags: result.flags,
  });
  res.json(shape(check));
};

// GET /api/history
exports.getHistory = async (req, res) => {
  const checks = await Check.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(200);
  res.json(checks.map(shape));
};

// POST /api/feedback   and   PUT /api/history/:checkId
exports.saveFeedback = async (req, res) => {
  const { correct } = req.body || {};
  const checkId = req.params.checkId || req.body?.checkId;
  if (typeof checkId !== "string" || typeof correct !== "boolean")
    return res.status(400).json({ error: "checkId and correct (true/false) are required" });

  const check = await findOwn(req, checkId);
  if (!check) return res.status(404).json({ error: "Check not found" });

  check.feedback = correct;
  await check.save();
  res.json({ ok: true });
};

// DELETE /api/history/:checkId
exports.deleteCheck = async (req, res) => {
  const check = await findOwn(req, req.params.checkId);
  if (!check) return res.status(404).json({ error: "Check not found" });
  await check.deleteOne();
  res.json({ ok: true });
};

// GET /api/stats
exports.getStats = async (req, res) => {
  const checks = await Check.find({ user: req.user._id }).select("label feedback flags createdAt");
  const day = (d) => new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }); // 2026-12-10

  const days = [];
  for (let i = 6; i >= 0; i--) days.push({ date: day(Date.now() - i * 86400000), spam: 0, ham: 0 });

  const flags = {};
  for (const c of checks) {
    const today = days.find((d) => d.date === day(c.createdAt));
    if (today) today[c.label] += 1;
    if (c.label === "spam") for (const f of c.flags) flags[f] = (flags[f] || 0) + 1;
  }

  res.json({
    total: checks.length,
    spam: checks.filter((c) => c.label === "spam").length,
    ham: checks.filter((c) => c.label === "ham").length,
    rated: checks.filter((c) => c.feedback !== null).length,
    correct: checks.filter((c) => c.feedback === true).length,
    days,
    topFlags: Object.entries(flags)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
  });
};
