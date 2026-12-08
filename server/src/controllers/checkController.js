const axios = require("axios");
const mongoose = require("mongoose");
const Check = require("../models/Check");

exports.checkMessage = async (req, res) => {
  const { message } = req.body;
  if (typeof message !== "string" || !message.trim() || message.length > 1000)
    return res.status(400).json({ error: "Message is required (max 1000 characters)" });

  try {
    let data;
    if (process.env.USE_AI_STUB === "true") {
      data = { label: "spam", confidence: 0.9 }; // fake answer until Yadav's service is ready
    } else {
      const response = await axios.post(
        `${process.env.AI_SERVICE_URL}/predict`,
        { message },
        { timeout: 5000 }
      );
      data = response.data;
    }

    if (!["spam", "ham"].includes(data.label) || typeof data.confidence !== "number")
      return res.status(500).json({ error: "AI service returned an invalid response" });

    const check = await Check.create({
      user: req.user.id,
      message,
      label: data.label,
      confidence: data.confidence,
    });

    res.json({ checkId: check._id, label: check.label, confidence: check.confidence });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "AI service unavailable" });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const checks = await Check.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(
      checks.map((c) => ({
        checkId: c._id,
        message: c.message,
        label: c.label,
        confidence: c.confidence,
        createdAt: c.createdAt,
        feedback: c.feedback ?? null,
      }))
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.submitFeedback = async (req, res) => {
  try {
    const { checkId, correct } = req.body;
    if (!mongoose.isValidObjectId(checkId) || typeof correct !== "boolean")
      return res.status(400).json({ error: "checkId and correct (true/false) are required" });

    const check = await Check.findOne({ _id: checkId, user: req.user.id });
    if (!check) return res.status(404).json({ error: "Check not found" });

    check.feedback = correct;
    await check.save();
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};