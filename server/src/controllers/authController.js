const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Check = require("../models/Check");

const EMAIL = /^\S+@\S+\.\S+$/;
const makeToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const userShape = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });
const filled = (v) => typeof v === "string" && v.trim() !== "";

// POST /api/auth/register
exports.register = async (req, res) => {
  const { name, email, password } = req.body || {};
  if (![name, email, password].every(filled))
    return res.status(400).json({ error: "Name, email and password are required" });
  if (name.trim().length > 100) return res.status(400).json({ error: "Name is too long" });
  if (!EMAIL.test(email.trim())) return res.status(400).json({ error: "Enter a valid email address" });
  if (password.length < 8 || Buffer.byteLength(password) > 72)
    return res.status(400).json({ error: "Password must be 8 to 72 characters" });

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash });
    res.status(201).json({ token: makeToken(user._id), user: userShape(user) });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ error: "This email is already registered" });
    throw err;
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  if (![email, password].every(filled))
    return res.status(400).json({ error: "Email and password are required" });

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  // Same message for both cases, so nobody can find out which emails exist.
  if (!user || !user.passwordHash || !(await bcrypt.compare(password, user.passwordHash)))
    return res.status(401).json({ error: "Wrong email or password" });

  res.json({ token: makeToken(user._id), user: userShape(user) });
};

// GET /api/auth/me
exports.getMe = (req, res) => res.json({ user: userShape(req.user) });

// PUT /api/auth/me
exports.updateMe = async (req, res) => {
  const { name } = req.body || {};
  if (!filled(name) || name.trim().length > 100)
    return res.status(400).json({ error: "Name must be 1 to 100 characters" });
  req.user.name = name;
  await req.user.save();
  res.json({ user: userShape(req.user) });
};

// DELETE /api/auth/me  (removes the account and everything it saved)
exports.deleteMe = async (req, res) => {
  await Check.deleteMany({ user: req.user._id });
  await req.user.deleteOne();
  res.json({ ok: true });
};
